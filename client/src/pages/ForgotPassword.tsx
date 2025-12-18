// src/pages/ForgotPassword.tsx
import { FormEvent, useState } from "react";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  const API = import.meta.env.VITE_API_BASE ?? "http://localhost:4000";

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfo(null);
    setLoading(true);

    try {
      const res = await fetch(API + "/api/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ email: email.trim() }),
      });

      if (!res.ok) {
        try {
          const err = await res.json();
          setError(
            err.error || "Could not send reset email. Please try again."
          );
        } catch {
          setError("Could not send reset email. Please try again.");
        }
      } else {
        setInfo("If this email exists, we sent a password reset link.");
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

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
    cursor: "pointer" as const,
    fontWeight: 600,
  };

  const textMuted = {
    fontSize: 14,
    color: "#6b7280",
    marginTop: 4,
  };

  return (
    <div style={card}>
      <h2 style={{ marginBottom: 8 }}>Forgot password</h2>
      <p style={textMuted}>
        Enter your email and we&apos;ll send you a secure password reset link.
      </p>

      <form
        onSubmit={submit}
        style={{ display: "grid", gap: 12, marginTop: 12 }}
      >
        <input
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          type="email"
          placeholder="Your email"
          required
          style={input}
        />
        <button type="submit" disabled={loading} style={btn}>
          {loading ? "Sending..." : "Send reset link"}
        </button>
      </form>

      {error && (
        <div style={{ color: "crimson", marginTop: 10, fontSize: 14 }}>
          {error}
        </div>
      )}
      {info && (
        <div style={{ color: "green", marginTop: 10, fontSize: 14 }}>
          {info}
        </div>
      )}
    </div>
  );
}
