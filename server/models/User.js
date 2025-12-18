const mongoose = require("mongoose");

const UserSchema = new mongoose.Schema({
  name: String,
  email: { type: String, required: true, unique: true },
  passwordHash: String,
  role: { type: String, default: "user" },

  provider: { type: String, default: "local" },
  providerId: String,

  emailVerified: { type: Boolean, default: false },
  verificationToken: { type: String, default: null },

  avatar: { type: String, default: null },

  // 🔹 NEW: password reset fields
  resetPasswordToken: { type: String, default: null },
  resetPasswordExpires: { type: Date, default: null },

});

module.exports = mongoose.model("User", UserSchema);

