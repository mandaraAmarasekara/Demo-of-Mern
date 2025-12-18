import { useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function AuthSuccess() {
  const nav = useNavigate();
  const { refresh } = useAuth();
  const loc = useLocation();

  useEffect(() => {
    (async () => {
      await refresh(); // reads /api/me and populates AuthContext.user
      const params = new URLSearchParams(loc.search);
      const from = params.get('from') || '/home';
      nav(from, { replace: true });
    })();
  }, []);

  return <div style={{ padding: 24 }}>Signing you in…</div>;
}
