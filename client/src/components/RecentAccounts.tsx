import React from "react";
import {
  loadRecentAccounts,
  removeRecentAccount,
} from "../utils/recentAccounts";
import type { RecentAccount } from "../utils/recentAccounts";
import { useNavigate } from "react-router-dom";

function formatDateSafe(iso?: string) {
  try {
    if (!iso) return "";
    const d = new Date(iso);
    if (isNaN(d.getTime())) return "";
    return d.toLocaleDateString();
  } catch {
    return "";
  }
}

export default function RecentAccounts() {
  const [accounts, setAccounts] = React.useState<RecentAccount[]>(() => {
    try {
      return loadRecentAccounts();
    } catch (e) {
      console.error("Failed to load recent accounts", e);
      return [];
    }
  });

  const nav = useNavigate();

  function refresh() {
    setAccounts(loadRecentAccounts());
  }

  function onRemove(e: React.MouseEvent, acc: RecentAccount) {
    e.stopPropagation();
    try {
      removeRecentAccount(acc.email, acc.provider);
    } catch (err) {
      console.error("removeRecentAccount error", err);
    }
    refresh();
  }

  async function onSelect(acc: RecentAccount) {
    try {
      if (acc.provider === "google") {
        window.location.href = `${window.location.origin.replace(
          /:5173$/,
          ":4000"
        )}/auth/google?login_hint=${encodeURIComponent(
          acc.email
        )}&returnTo=/home`;
        return;
      }

      if (acc.provider === "local") {
        try {
          const base =
            import.meta.env.VITE_API_BASE ?? "http://localhost:4000";
          const res = await fetch(`${base}/api/refresh`, {
            credentials: "include",
          });
          if (res.ok) {
            nav("/home");
            return;
          }
        } catch (err) {
          console.warn("silent refresh failed", err);
        }
        nav(`/login?email=${encodeURIComponent(acc.email)}`);
      }
    } catch (err) {
      console.error("onSelect error", err);
    }
  }

  if (!accounts || accounts.length === 0) return null;

  return (
    <div style={{ display: "grid", gap: 12, marginBottom: 16 }}>
      <h3
        style={{
          margin: "8px 0 4px",
          fontSize: 16,
          fontWeight: 600,
          color: "#111827",
        }}
      >
        Recently used accounts
      </h3>

      <div style={{ display: "flex", gap: 12, flexDirection: "column" }}>
        {accounts.map((acc) => {
          const initials =
            (acc.name || acc.email || "?").trim().charAt(0).toUpperCase() ||
            "?";

          return (
            <div
              key={acc.email + "|" + acc.provider}
              role="button"
              onClick={() => onSelect(acc)}
              style={{
                cursor: "pointer",
                borderRadius: 16,
                padding: 14,
                background: "#ffffff",
                border: "1px solid #e5e7eb",
                boxShadow: "0 4px 12px rgba(0,0,0,0.06)",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                transition: "transform 0.15s ease, box-shadow 0.15s ease",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = "translateY(-1px)";
                e.currentTarget.style.boxShadow =
                  "0 6px 18px rgba(0,0,0,0.10)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = "translateY(0)";
                e.currentTarget.style.boxShadow =
                  "0 4px 12px rgba(0,0,0,0.06)";
              }}
            >
              {/* Left: Avatar block */}
              <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
                <div
                  style={{
                    width: 48,
                    height: 48,
                    borderRadius: "50%",
                    overflow: "hidden",
                    background:
                      "linear-gradient(135deg, #dbeafe, #f9fafb, #fee2e2)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                    position: "relative",
                  }}
                >
                  {/* Show avatar ONLY if it exists */}
                  {acc.avatar ? (
                    <img
                      src={acc.avatar}
                      alt=""
                      style={{
                        width: "100%",
                        height: "100%",
                        objectFit: "cover",
                        borderRadius: "50%",
                      }}
                      onError={(e) => {
                        // hide image on error → initials appear
                        (e.target as HTMLImageElement).style.display = "none";
                      }}
                    />
                  ) : null}

                  {/* Show initials ONLY if no avatar */}
                  {!acc.avatar && (
                    <span
                      style={{
                        fontSize: 18,
                        fontWeight: 600,
                        color: "#111827",
                      }}
                    >
                      {initials}
                    </span>
                  )}
                </div>

                <div style={{ textAlign: "left" }}>
                  <div style={{ fontWeight: 600, fontSize: 15 }}>
                    {acc.name ?? acc.email}
                  </div>
                  <div style={{ color: "#6b7280", fontSize: 13 }}>
                    {acc.email}
                  </div>
                  <div
                    style={{
                      fontSize: 12,
                      color: "#9ca3af",
                      marginTop: 4,
                    }}
                  >
                    {acc.provider === "local"
                      ? "Continue with password"
                      : "Signed in with Google"}
                  </div>
                </div>
              </div>

              {/* Right side: Remove + Last used */}
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "flex-end",
                  gap: 4,
                }}
              >
                <button
                  type="button"
                  onClick={(e) => onRemove(e, acc)}
                  style={{
                    background: "none",
                    border: "none",
                    color: "#ef4444",
                    cursor: "pointer",
                    fontSize: 13,
                    padding: 0,
                  }}
                >
                  Remove
                </button>
                <div style={{ fontSize: 11, color: "#9ca3af" }}>
                  {formatDateSafe(acc.lastUsed)}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
