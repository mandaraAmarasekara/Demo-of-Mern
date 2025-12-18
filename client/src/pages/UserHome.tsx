import { useAuth } from "../context/AuthContext";
export default function UserHome() {
  const { user } = useAuth();
  return (
    <div>
      <h1>User Home</h1>
      <p>Welcome {user?.name ?? user?.email} — role: {user?.role}</p>
    </div>
  );
}
