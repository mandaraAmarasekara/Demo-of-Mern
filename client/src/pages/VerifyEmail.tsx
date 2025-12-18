// src/pages/VerifyEmail.tsx
import { useEffect, useState } from "react";

export default function VerifyEmail() {
  const [status, setStatus] = useState("Verifying your email...");
  const [done, setDone] = useState(false);

  const API = import.meta.env.VITE_API_BASE ?? "http://localhost:4000";

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const token = params.get("token");

    if (!token) {
      setStatus("Missing verification token.");
      setDone(true);
      return;
    }

    (async () => {
      try {
        const res = await fetch(`${API}/api/verify-email?token=${encodeURIComponent(token)}`);
        const data = await res.json().catch(() => ({}));

        if (!res.ok) {
          setStatus(data.error || "Invalid or expired verification link.");
        } else {
          setStatus(data.message || "Email verified successfully! You can now log in.");
        }
      } catch (err) {
        console.error("Verify-email error:", err);
        setStatus("Unable to verify email. Please try again later.");
      } finally {
        setDone(true);
      }
    })();
  }, [API]);

  return (
    <div style={{ padding: 24, maxWidth: 520, margin: "24px auto" }}>
      <h2>Email verification</h2>
      <p>{status}</p>
      {done && (
        <p style={{ marginTop: 12 }}>
          Go back to the app and log in with your email and password.
        </p>
      )}
    </div>
  );
}
