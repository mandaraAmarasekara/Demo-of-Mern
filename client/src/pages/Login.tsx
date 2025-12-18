// src/pages/Login.tsx
import { FormEvent, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import RecentAccounts from "../components/RecentAccounts";

export default function Login() {
  const { login } = useAuth();
  const nav = useNavigate();
  const location: any = useLocation();
  const from = location.state?.from?.pathname || null;

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const containerStyle = {
    maxWidth: 420,
    margin: "40px auto",
    padding: "32px",
    background: "#ffffff",
    borderRadius: 12,
    border: "1px solid #e5e7eb",
    boxShadow: "0px 4px 12px rgba(0,0,0,0.06)",
  };

  const inputStyle = {
    padding: "12px",
    borderRadius: 8,
    border: "1px solid #d1d5db",
    fontSize: 14,
  };

  const buttonStyle = {
    padding: "12px",
    borderRadius: 8,
    border: "none",
    background: "#2563eb",
    color: "white",
    fontSize: 15,
    cursor: "pointer",
    fontWeight: 600,
  };

  const linkStyle = {
    cursor: "pointer",
    color: "#2563eb",
    textDecoration: "underline",
    background: "none",
    border: "none",
    fontSize: 14,
    padding: 0,
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const user = await login(email.trim(), password);
    setLoading(false);

    if (!user) {
      setError("Login failed. Check your email/password or verify your email first.");
      return;
    }

    if (user.role === "admin") {
      nav("/admin", { replace: true });
      return;
    }

    if (from) {
      nav(from, { replace: true });
      return;
    }

    nav("/home", { replace: true });
  };

  return (
    <div style={containerStyle}>
      <h2 style={{ marginBottom: 16 }}>Login</h2>

      <RecentAccounts />
      <hr style={{ margin: "16px 0" }} />

      <form onSubmit={submit} style={{ display: "grid", gap: 12 }}>
        <input
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Email"
          type="email"
          required
          style={inputStyle}
        />
        <input
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          type="password"
          placeholder="Password"
          required
          style={inputStyle}
        />

        <button type="submit" disabled={loading} style={buttonStyle}>
          {loading ? "Logging in..." : "Login"}
        </button>

        {error && <div style={{ color: "crimson" }}>{error}</div>}
      </form>

      <div style={{ marginTop: 16 }}>
        <button onClick={() => nav("/forgot-password")} style={linkStyle}>
          Forgot password?
        </button>
      </div>

      <div style={{ marginTop: 16 }}>
        <span>Don’t have an account? </span>
        <button onClick={() => nav("/signup")} style={linkStyle}>
          Create a new account
        </button>
      </div>
    </div>
  );
}
