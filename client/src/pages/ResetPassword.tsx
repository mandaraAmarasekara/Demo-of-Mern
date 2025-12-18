// src/pages/ResetPassword.tsx
import { FormEvent, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

export default function ResetPassword() {
  const { token } = useParams<{ token: string }>();
  const nav = useNavigate();

  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  const API = import.meta.env.VITE_API_BASE ?? "http://localhost:4000";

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

    if (password !== confirm) {
      setError("Passwords do not match.");
      return;
    }
    if (!token) {
      setError("Missing reset token.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(API + "/api/reset-password/" + encodeURIComponent(token), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ password }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => null);
        setError(err?.error || "Reset failed. Link may be invalid or expired.");
      } else {
        setInfo("Password updated! Redirecting…");
        setTimeout(() => nav("/login", { replace: true }), 2000);
      }
    } catch {
      setError("Network error. Try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={card}>
      <h2 style={{ marginBottom: 16 }}>Set a new password</h2>

      <form onSubmit={submit} style={{ display: "grid", gap: 12 }}>
        <input
          type="password"
          placeholder="New password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          style={input}
        />
        <input
          type="password"
          placeholder="Confirm new password"
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          required
          style={input}
        />

        <button type="submit" disabled={loading} style={btn}>
          {loading ? "Updating…" : "Update password"}
        </button>
      </form>

      {error && <div style={{ color: "crimson", marginTop: 10 }}>{error}</div>}
      {info && <div style={{ color: "green", marginTop: 10 }}>{info}</div>}
    </div>
  );
}
