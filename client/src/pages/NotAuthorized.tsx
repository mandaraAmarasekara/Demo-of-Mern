import { useNavigate } from "react-router-dom";
export default function NotAuthorized() {
  const nav = useNavigate();
  return (
    <div style={{ padding: 40, textAlign: "center" }}>
      <h1>403 — Not authorized</h1>
      <p>You don't have permission to view this page.</p>
      <button onClick={() => nav("/home")} style={{ padding: 8 }}>Go Home</button>
    </div>
  );
}
