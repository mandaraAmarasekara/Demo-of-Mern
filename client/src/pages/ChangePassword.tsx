// src/pages/ChangePassword.tsx
import { FormEvent, useState } from "react";

export default function ChangePassword() {
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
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

    if (next !== confirm) {
      setError("New passwords do not match.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(API + "/api/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          currentPassword: current,
          newPassword: next,
        }),
      });

      const json = await res.json().catch(() => null);

      if (!res.ok) {
        setError(json?.error || "Change failed. Check your current password.");
      } else {
        setInfo("Password changed successfully!");
        setCurrent("");
        setNext("");
        setConfirm("");
      }
    } catch {
      setError("Network error. Try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={card}>
      <h2 style={{ marginBottom: 16 }}>Change your password</h2>

      <form onSubmit={submit} style={{ display: "grid", gap: 12 }}>
        <input
          type="password"
          placeholder="Current password"
          value={current}
          onChange={(e) => setCurrent(e.target.value)}
          required
          style={input}
        />
        <input
          type="password"
          placeholder="New password"
          value={next}
          onChange={(e) => setNext(e.target.value)}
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
          {loading ? "Saving…" : "Save new password"}
        </button>
      </form>

      {error && <div style={{ color: "crimson", marginTop: 10 }}>{error}</div>}
      {info && <div style={{ color: "green", marginTop: 10 }}>{info}</div>}
    </div>
  );
}
