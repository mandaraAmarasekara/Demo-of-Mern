// src/pages/Signup.tsx
import { FormEvent, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Signup() {
  const { signup } = useAuth();
  const nav = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const card = {
    maxWidth: 420,
    margin: "40px auto",
    padding: "32px",
    background: "#ffffff",
    borderRadius: 12,
    border: "1px solid #e5e7eb",
    boxShadow: "0 4px 12px rgba(0,0,0,0.06)",
  };

  const input = {
    padding: "12px",
    borderRadius: 8,
    border: "1px solid #d1d5db",
    fontSize: 14,
  };

  const btn = {
    padding: "12px",
    borderRadius: 8,
    border: "none",
    background: "#2563eb",
    color: "white",
    fontSize: 15,
    cursor: "pointer",
    fontWeight: 600,
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfo(null);
    setLoading(true);

    const ok = await signup(email.trim(), password, name.trim() || undefined);
    setLoading(false);

    if (!ok) {
      setError("Signup failed. Email may already be in use or server error.");
      return;
    }

    setInfo(
      "Account created! Please check your inbox and verify your email before logging in."
    );

    setTimeout(() => nav("/login", { replace: true }), 2500);
  };

  return (
    <div style={card}>
      <h2 style={{ marginBottom: 16 }}>Create your account</h2>

      <form onSubmit={submit} style={{ display: "grid", gap: 12 }}>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Full name (optional)"
          style={input}
        />
        <input
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Email"
          type="email"
          required
          style={input}
        />
        <input
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          type="password"
          placeholder="Password"
          required
          style={input}
        />

        <button type="submit" disabled={loading} style={btn}>
          {loading ? "Creating account..." : "Create account"}
        </button>

        {error && <div style={{ color: "crimson" }}>{error}</div>}
        {info && <div style={{ color: "green" }}>{info}</div>}
      </form>

      <div style={{ marginTop: 16 }}>
        <a
          href="http://localhost:4000/auth/google"
          style={{
            display: "inline-block",
            padding: "10px 16px",
            border: "1px solid #d1d5db",
            borderRadius: 8,
            textDecoration: "none",
            color: "#111",
            fontSize: 14,
            fontWeight: 500,
            background: "#f9fafb",
          }}
        >
          Continue with Google
        </a>
      </div>
    </div>
  );
}
