import { FormEvent, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Signup() {
  const { signup } = useAuth();
  const nav = useNavigate();

  const [name,setName] = useState("");
  const [email,setEmail] = useState("");
  const [password,setPassword] = useState("");
  const [error,setError] = useState<string|null>(null);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    const u = await signup(email, password, name || undefined);
    if (!u) { setError("Signup failed or email exists."); return; }
    nav("/home", { replace: true });
  };

  return (
    <div style={{ maxWidth: 520, margin: "24px auto" }}>
      <h2>Sign up</h2>
      <form onSubmit={submit} style={{ display: "grid", gap: 8 }}>
        <input value={name} onChange={e=>setName(e.target.value)} placeholder="Name (optional)" />
        <input value={email} onChange={e=>setEmail(e.target.value)} placeholder="Email" required />
        <input value={password} onChange={e=>setPassword(e.target.value)} type="password" placeholder="Password" required />
        <button type="submit">Create account</button>
        {error && <div style={{ color: 'crimson' }}>{error}</div>}
      </form>
    </div>
  );
}
