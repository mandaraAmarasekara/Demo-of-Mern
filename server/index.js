// server/index.js
require("dotenv").config();
const express = require("express");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const mongoose = require("mongoose");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const nodemailer = require("nodemailer");
const axios = require("axios");
const qs = require("querystring");

const User = require("./models/User");
const { authMiddleware, requireRole } = require("./middleware/auth");

const app = express();
const PORT = process.env.PORT || 4000;
const FRONTEND = process.env.FRONTEND_ORIGIN || "http://localhost:5173";
const API_BASE = process.env.API_BASE || `http://localhost:${PORT}`;

app.use(helmet());
app.use(express.json());
app.use(cookieParser());
app.use(cors({ origin: FRONTEND, credentials: true }));

// basic rate limiting
app.use(
  rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 200,
    standardHeaders: true,
    legacyHeaders: false,
  })
);

/* -------------------- Mongo -------------------- */
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("Mongo connected"))
  .catch((err) => console.error("Mongo error:", err));

/* -------------------- Helpers -------------------- */
function signToken(payload) {
  return jwt.sign(payload, process.env.JWT_SECRET || "secret", {
    expiresIn: "8h",
  });
}

/* -------------------- Nodemailer (Brevo SMTP) -------------------- */
const transporter = nodemailer.createTransport({
  host: "smtp-relay.brevo.com",
  port: 587,
  secure: false, // TLS over 587
  auth: {
    user: process.env.BREVO_USER,
    pass: process.env.BREVO_SMTP_KEY,
  },
});

// verify transporter at startup (helps debugging)
transporter.verify((err, success) => {
  if (err) {
    console.error("Brevo SMTP verify ERROR:", err);
  } else {
    console.log("Brevo SMTP ready:", success);
  }
});

// helper: send verification emails
async function sendVerificationEmail(toEmail, token) {
  const verifyLink = `${FRONTEND}/verify-email?token=${encodeURIComponent(
    token
  )}`;
  const html = `
    <div style="font-family:Arial,sans-serif;line-height:1.4">
      <h2>Verify your email</h2>
      <p>Click the link below to activate your account:</p>
      <p><a href="${verifyLink}">${verifyLink}</a></p>
      <p>If you didn't request this, ignore this email.</p>
    </div>
  `;

  const fromAddress =
    process.env.BREVO_FROM || `"My App" <${process.env.BREVO_USER}>`;

  return transporter.sendMail({
    from: fromAddress,
    to: toEmail,
    subject: "Verify your email",
    html,
  });
}

// helper: send password reset emails
async function sendPasswordResetEmail(toEmail, token) {
  const resetLink = `${FRONTEND}/reset-password/${encodeURIComponent(token)}`;
  const html = `
    <div style="font-family:Arial,sans-serif;line-height:1.4">
      <h2>Reset your password</h2>
      <p>Click the link below to set a new password:</p>
      <p><a href="${resetLink}">${resetLink}</a></p>
      <p>If you didn't request this, you can safely ignore this email.</p>
    </div>
  `;

  const fromAddress =
    process.env.BREVO_FROM || `"My App" <${process.env.BREVO_USER}>`;

  return transporter.sendMail({
    from: fromAddress,
    to: toEmail,
    subject: "Reset your password",
    html,
  });
}

/* -------------------- Dev/test route for email -------------------- */
app.get("/test-email", async (req, res) => {
  try {
    const fromAddress =
      process.env.BREVO_FROM || `"My App" <${process.env.BREVO_USER}>`;

    const info = await transporter.sendMail({
      from: fromAddress,
      to: process.env.BREVO_USER, // send to yourself to test
      subject: "Test email from my MERN app (Brevo)",
      text: "If you see this, Nodemailer + Brevo SMTP works!",
    });
    console.log("sendMail info:", info);
    res.send(
      "Test email sent via Brevo, check inbox/spam. Info logged on server."
    );
  } catch (err) {
    console.error("sendMail error:", err);
    res.status(500).send("Email error (see server logs)");
  }
});

/* -------------------- Auth routes -------------------- */

// Signup — create user + verification token + send email
app.post("/api/signup", async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!email || !password)
      return res.status(400).json({ error: "Missing fields" });

    const existing = await User.findOne({ email });
    if (existing)
      return res.status(409).json({ error: "Email already exists" });

    const hashed = await bcrypt.hash(password, 10);
    const token = crypto.randomBytes(32).toString("hex");

    const user = await User.create({
      name,
      email,
      passwordHash: hashed,
      role: "user",
      provider: "local",
      providerId: null,
      emailVerified: false,
      verificationToken: token,
    });

    try {
      await sendVerificationEmail(email, token);
      console.log("Verification email sent to", email);
    } catch (mailErr) {
      console.error("Failed to send verification email:", mailErr);
    }

    return res.status(201).json({
      message:
        "Signup successful. Please check your email to verify your account.",
    });
  } catch (err) {
    console.error("Signup error:", err);
    return res.status(500).json({ error: "Server error" });
  }
});

// Verify-email endpoint (GET used by front-end link)
app.get("/api/verify-email", async (req, res) => {
  try {
    const { token } = req.query;
    if (!token) return res.status(400).json({ error: "Missing token" });

    const user = await User.findOne({ verificationToken: token });
    if (!user)
      return res.status(400).json({ error: "Invalid or expired token" });

    user.emailVerified = true;
    user.verificationToken = null;
    await user.save();

    return res.json({ message: "Email verified successfully!" });
  } catch (err) {
    console.error("Verify-email error:", err);
    return res.status(500).json({ error: "Server error" });
  }
});

// Login
app.post("/api/login", async (req, res) => {
  try {
    console.log("LOGIN ATTEMPT", req.body);
    const { email, password } = req.body;
    if (!email || !password)
      return res.status(400).json({ error: "Missing fields" });

    const user = await User.findOne({ email });
    if (!user) {
      console.log("LOGIN: user not found for", email);
      return res.status(401).json({ error: "Invalid credentials" });
    }

    // block login until email is verified
    if (user.emailVerified === false) {
      return res.status(403).json({ error: "Please verify your email first." });
    }

    if (!user.passwordHash) {
      console.log(
        "LOGIN: user has no passwordHash (provider:",
        user.provider,
        ")"
      );
      return res
        .status(400)
        .json({ error: "Account does not support password login" });
    }

    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) {
      console.log("LOGIN: bad password for", email);
      return res.status(401).json({ error: "Invalid credentials" });
    }

    const token = signToken({ id: user._id, role: user.role });
    res.cookie("token", token, { httpOnly: true, sameSite: "lax" }); // secure:true in prod

    // ✅ send actual avatar URL, not schema object
    return res.json({
      id: user._id,
      email: user.email,
      name: user.name,
      role: user.role,
      provider: user.provider,
      avatar: user.avatar,
    });
  } catch (err) {
    console.error("LOGIN ERROR:", err && err.stack ? err.stack : err);
    return res
      .status(500)
      .json({ error: "Server error (check server logs)" });
  }
});

/* --------- Forgot password / Reset / Change password --------- */

// Forgot password – send reset link
app.post("/api/forgot-password", async (req, res) => {
  try {
    const { email } = req.body;
    if (!email)
      return res.status(400).json({ error: "Email is required" });

    const user = await User.findOne({ email });

    // Always respond generic, to not expose if email exists
    if (!user) {
      return res.json({
        message: "If this email exists, a reset link has been sent.",
      });
    }

    const token = crypto.randomBytes(32).toString("hex");
    user.resetPasswordToken = token;
    user.resetPasswordExpires = Date.now() + 30 * 60 * 1000; // 30 minutes
    await user.save();

    try {
      await sendPasswordResetEmail(email, token);
      console.log("Password reset email sent to", email);
    } catch (err) {
      console.error("Failed to send password reset email:", err);
    }

    return res.json({
      message: "If this email exists, a reset link has been sent.",
    });
  } catch (err) {
    console.error("Forgot-password error:", err);
    return res.status(500).json({ error: "Server error" });
  }
});

// Reset password – user comes from email link /reset-password/:token
app.post("/api/reset-password/:token", async (req, res) => {
  try {
    const { token } = req.params;
    const { password } = req.body;

    if (!password)
      return res.status(400).json({ error: "Password is required" });

    const user = await User.findOne({
      resetPasswordToken: token,
      resetPasswordExpires: { $gt: Date.now() }, // not expired
    });

    if (!user) {
      return res
        .status(400)
        .json({ error: "Invalid or expired reset link" });
    }

    const hashed = await bcrypt.hash(password, 10);
    user.passwordHash = hashed;

    user.resetPasswordToken = null;
    user.resetPasswordExpires = null;

    if (!user.emailVerified) {
      user.emailVerified = true;
      user.verificationToken = null;
    }

    await user.save();

    return res.json({ message: "Password updated. You can now log in." });
  } catch (err) {
    console.error("Reset-password error:", err);
    return res.status(500).json({ error: "Server error" });
  }
});

// Change password – user must be logged in
app.post("/api/change-password", authMiddleware, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ error: "Missing fields" });
    }

    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ error: "User not found" });

    if (!user.passwordHash) {
      return res.status(400).json({
        error: "This account uses Google login only and has no password.",
      });
    }

    const ok = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!ok) {
      return res
        .status(401)
        .json({ error: "Current password is incorrect" });
    }

    const hashed = await bcrypt.hash(newPassword, 10);
    user.passwordHash = hashed;
    await user.save();

    return res.json({ message: "Password changed successfully." });
  } catch (err) {
    console.error("Change-password error:", err);
    return res.status(500).json({ error: "Server error" });
  }
});

/* -------------------- Current user / admin / logout -------------------- */

// Get current user
app.get("/api/me", authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-passwordHash");
    if (!user) return res.status(404).json({ error: "Not found" });
    return res.json({
      id: user._id,
      email: user.email,
      name: user.name,
      role: user.role,
      provider: user.provider,
      avatar: user.avatar,
    });
  } catch (err) {
    console.error("GET /api/me error:", err);
    return res.status(500).json({ error: "Server error" });
  }
});

// Logout
app.post("/api/logout", (req, res) => {
  res.clearCookie("token");
  res.status(204).end();
});

// Admin-only example
app.get(
  "/api/admin/users",
  authMiddleware,
  requireRole("admin"),
  async (req, res) => {
    try {
      const users = await User.find().select(
        "email name role provider createdAt emailVerified"
      );
      return res.json(users);
    } catch (err) {
      console.error("GET /api/admin/users error:", err);
      return res.status(500).json({ error: "Server error" });
    }
  }
);

/* -------------------- Google OAuth routes -------------------- */

// start Google OAuth (redirect user to Google)
app.get("/auth/google", (req, res) => {
  const returnTo = req.query.returnTo || "/home";
  const state = Buffer.from(JSON.stringify({ returnTo })).toString("base64");
  const params = {
    client_id: process.env.GOOGLE_CLIENT_ID,
    redirect_uri: process.env.GOOGLE_REDIRECT_URI,
    response_type: "code",
    scope: "openid email profile",
    prompt: "select_account",
    access_type: "offline",
    state,
    login_hint: req.query.login_hint || undefined,
  };
  const url = `https://accounts.google.com/o/oauth2/v2/auth?${qs.stringify(
    params
  )}`;
  res.redirect(url);
});

// Google callback
app.get("/auth/google/callback", async (req, res) => {
  try {
    const { code, state } = req.query;
    if (!code) return res.status(400).send("Missing code");

    const tokenRes = await axios.post(
      "https://oauth2.googleapis.com/token",
      qs.stringify({
        code,
        client_id: process.env.GOOGLE_CLIENT_ID,
        client_secret: process.env.GOOGLE_CLIENT_SECRET,
        redirect_uri: process.env.GOOGLE_REDIRECT_URI,
        grant_type: "authorization_code",
      }),
      { headers: { "Content-Type": "application/x-www-form-urlencoded" } }
    );

    const { access_token } = tokenRes.data;
    const userinfoRes = await axios.get(
      "https://www.googleapis.com/oauth2/v3/userinfo",
      {
        headers: { Authorization: `Bearer ${access_token}` },
      }
    );
    const profile = userinfoRes.data; // { sub, email, name, picture, email_verified }

    // find or create user
    let user = await User.findOne({
      provider: "google",
      providerId: profile.sub,
    });
    if (!user) {
      user = await User.findOne({ email: profile.email });
      if (user) {
        if (profile.email_verified) {
          user.provider = "google";
          user.providerId = profile.sub;
          user.emailVerified = true;
          user.avatar = profile.picture ?? user.avatar;
          await user.save();
        }
      } else {
        user = await User.create({
          name: profile.name,
          email: profile.email,
          role: "user",
          provider: "google",
          providerId: profile.sub,
          emailVerified: !!profile.email_verified,
          avatar: profile.picture ?? null,
        });
      }
    }

    // Ensure avatar is always up to date for Google users
    if (profile.picture && user.avatar !== profile.picture) {
      user.avatar = profile.picture;
      await user.save();
    }

    const token = signToken({ id: user._id, role: user.role });
    res.cookie("token", token, { httpOnly: true, sameSite: "lax" });

    let returnTo = "/home";
    try {
      const decoded = JSON.parse(
        Buffer.from(state, "base64").toString("utf8")
      );
      if (decoded?.returnTo) returnTo = decoded.returnTo;
    } catch (e) {}

    return res.redirect(
      `${FRONTEND}/auth/success?from=${encodeURIComponent(returnTo)}`
    );
  } catch (err) {
    console.error(
      "Google OAuth callback error",
      err.response?.data || err.message || err
    );
    return res.redirect(`${FRONTEND}/auth/error`);
  }
});

/* -------------------- Seed admin -------------------- */
async function ensureAdmin() {
  try {
    const adminEmail = "admin@admin.com";
    const existing = await User.findOne({ email: adminEmail });
    if (!existing) {
      const hashed = await bcrypt.hash("pass-admin", 10);
      await User.create({
        name: "Admin",
        email: adminEmail,
        passwordHash: hashed,
        role: "admin",
        provider: "local",
        providerId: null,
        emailVerified: true,
      });
      console.log("Admin created:", adminEmail, "pass-admin");
    }
  } catch (err) {
    console.error("Seed admin error:", err);
  }
}
ensureAdmin();

app.listen(PORT, () => console.log("Server running on", PORT));
