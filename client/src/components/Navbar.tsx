import React, {
  useState,
  useEffect,
  CSSProperties,
} from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

/* ---------- Small SVG icon components ---------- */

const iconBase: CSSProperties = { width: 18, height: 18, flexShrink: 0 };

const IconDashboard: React.FC<{ color: string }> = ({ color }) => (
  <svg viewBox="0 0 24 24" style={iconBase}>
    <rect x="3" y="11" width="4" height="8" rx="1" fill={color} />
    <rect x="10" y="7" width="4" height="12" rx="1" fill={color} />
    <rect x="17" y="4" width="4" height="15" rx="1" fill={color} />
  </svg>
);

const IconSettings: React.FC<{ color: string }> = ({ color }) => (
  <svg viewBox="0 0 24 24" style={iconBase}>
    <path
      d="M12 9.2a2.8 2.8 0 1 0 0 5.6 2.8 2.8 0 0 0 0-5.6Zm8.1 2.1-1.7-.3a6.6 6.6 0 0 0-.6-1.4l1-1.4a.9.9 0 0 0-.1-1.1l-1.2-1.2a.9.9 0 0 0-1.1-.1l-1.4 1a6.6 6.6 0 0 0-1.4-.6l-.3-1.7A.9.9 0 0 0 12 3h-1.7a.9.9 0 0 0-.9.7l-.3 1.7a6.6 6.6 0 0 0-1.4.6l-1.4-1a.9.9 0 0 0-1.1.1L4 6.1a.9.9 0 0 0-.1 1.1l1 1.4a6.6 6.6 0 0 0-.6 1.4l-1.7.3A.9.9 0 0 0 2 12v1.7c0 .4.3.8.7.9l1.7.3a6.6 6.6 0 0 0 .6 1.4l-1 1.4a.9.9 0 0 0 .1 1.1l1.2 1.2a.9.9 0 0 0 1.1.1l1.4-1a6.6 6.6 0 0 0 1.4.6l.3 1.7c.1.4.5.7.9.7H12a.9.9 0 0 0 .9-.7l.3-1.7a6.6 6.6 0 0 0 1.4-.6l1.4 1a.9.9 0 0 0 1.1-.1l1.2-1.2a.9.9 0 0 0 .1-1.1l-1-1.4a6.6 6.6 0 0 0 .6-1.4l1.7-.3a.9.9 0 0 0 .7-.9V12a.9.9 0 0 0-.7-.7Z"
      fill={color}
    />
  </svg>
);

const IconLogout: React.FC<{ color: string }> = ({ color }) => (
  <svg viewBox="0 0 24 24" style={iconBase}>
    <path
      d="M10 4a1 1 0 0 0-1 1v4h2V6h8v12h-8v-3H9v4a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1V5a1 1 0 0 0-1-1H10Z"
      fill={color}
    />
    <path
      d="M5.7 8.3a1 1 0 0 0-1.4 1.4L6.6 12l-2.3 2.3a1 1 0 0 0 1.4 1.4l3.3-3.3a1 1 0 0 0 0-1.4L5.7 8.3Z"
      fill={color}
    />
  </svg>
);

export default function Navbar() {
  const { user, logout, loading } = useAuth();
  const nav = useNavigate();

  const [menuOpen, setMenuOpen] = useState(false);       // profile dropdown
  const [mobileOpen, setMobileOpen] = useState(false);   // hamburger menu
  const [bouncing, setBouncing] = useState(false);
  const [dark, setDark] = useState(false);
  const [isMobile, setIsMobile] = useState(
    typeof window !== "undefined" ? window.innerWidth < 768 : false
  );

  // Handle resize for responsiveness
  useEffect(() => {
    function onResize() {
      setIsMobile(window.innerWidth < 768);
    }
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  // Apply simple dark mode to body background + text
  useEffect(() => {
    if (dark) {
      document.body.style.backgroundColor = "#020617";
      document.body.style.color = "#e5e7eb";
    } else {
      document.body.style.backgroundColor = "#f3f4f6";
      document.body.style.color = "#111827";
    }
  }, [dark]);

  /* -------------------------- Styles -------------------------- */

  const headerStyle: CSSProperties = {
    background: dark
      ? "rgba(15,23,42,0.92)"
      : "rgba(255,255,255,0.9)", // glassy
    color: dark ? "#e5e7eb" : "#111827",
    paddingTop: 14,
    paddingBottom: 10,
    borderBottom: dark
      ? "1px solid rgba(30,64,175,0.5)"
      : "1px solid rgba(229,231,235,0.8)",
    boxShadow: dark
      ? "0 6px 20px rgba(0,0,0,0.7)"
      : "0 6px 20px rgba(15,23,42,0.08)",
    position: "sticky",
    top: 0,
    zIndex: 30,
    backdropFilter: "blur(14px)",
    WebkitBackdropFilter: "blur(14px)",
  };

  const containerStyle: CSSProperties = {
    width: "100%",
    maxWidth: 1750,
    margin: "0 auto",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between", // brand left, right area right
    padding: "0 24px",
    fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, sans-serif",
  };

  const brandStyle: CSSProperties = {
    color: dark ? "#60a5fa" : "#1d4ed8",
    textDecoration: "none",
    fontWeight: 700,
    fontSize: 20,
    whiteSpace: "nowrap",
  };

  const centerNavStyle: CSSProperties = {
    flex: 1,
    display: isMobile ? "none" : "flex",
    justifyContent: "center",
    gap: 35,
  };

  const linkStyle: CSSProperties = {
    color: dark ? "#cbd5f5" : "#4b5563",
    textDecoration: "none",
    fontSize: 14,
  };

  const outlineButton: CSSProperties = {
    padding: "6px 14px",
    borderRadius: 9999,
    border: dark ? "1px solid #4b5563" : "1px solid #d1d5db",
    background: dark ? "rgba(15,23,42,0.9)" : "rgba(255,255,255,0.9)",
    color: dark ? "#e5e7eb" : "#374151",
    fontSize: 14,
    cursor: "pointer",
    fontWeight: 500,
    boxShadow: dark
      ? "0 2px 6px rgba(0,0,0,0.7)"
      : "0 2px 6px rgba(15,23,42,0.08)",
  };

  const pillButton: CSSProperties = {
    padding: "8px 14px",
    borderRadius: 9999,
    border: "none",
    background: "#ef4444",
    color: "#ffffff",
    fontSize: 14,
    cursor: "pointer",
    fontWeight: 500,
    width: "100%",
    textAlign: "left",
  };

  const rightAreaStyle: CSSProperties = {
    display: "flex",
    alignItems: "center",
    gap: 12,
    position: "relative",
  };

  const avatarButtonBase: CSSProperties = {
    display: "flex",
    alignItems: "center",
    gap: 8,
    cursor: "pointer",
    padding: "4px 8px",
    borderRadius: 9999,
    transition: "box-shadow 0.18s ease, transform 0.18s ease, background 0.18s",
  };

  const avatarCircleStyle: CSSProperties = {
    width: 32,
    height: 32,
    borderRadius: "50%",
    overflow: "hidden",
    background: dark
      ? "linear-gradient(135deg, #1e293b, #020617)"
      : "linear-gradient(135deg, #dbeafe, #f9fafb, #fee2e2)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: 14,
    fontWeight: 600,
    color: "#f9fafb",
    flexShrink: 0,
  };

  const dropdownStyle: CSSProperties = {
    position: "absolute",
    top: "155%",
    right: 0,
    background: dark ? "rgba(15,23,42,0.98)" : "rgba(255,255,255,0.96)",
    borderRadius: 16,
    border: dark
      ? "1px solid rgba(55,65,81,0.9)"
      : "1px solid rgba(229,231,235,0.9)",
    boxShadow: dark
      ? "0 16px 45px rgba(0,0,0,0.9)"
      : "0 14px 40px rgba(15,23,42,0.18)",
    padding: 20,
    minWidth: 250,
    backdropFilter: "blur(18px)",
    WebkitBackdropFilter: "blur(18px)",
  };

  const dropdownItemStyle: CSSProperties = {
    padding: "8px 10px",
    fontSize: 14,
    cursor: "pointer",
    borderRadius: 10,
    display: "flex",
    alignItems: "center",
    gap: 8,
  };

  const arrowStyle: CSSProperties = {
    width: 18,
    height: 18,
    marginLeft: 4,
    flexShrink: 0,
    transform: menuOpen ? "rotate(180deg)" : "rotate(0deg)",
    transition: "transform 0.18s ease",
    fill: dark ? "#e5e7eb" : "#4b5563",
  };

  const darkToggleStyle: CSSProperties = {
    width: 40,
    height: 22,
    borderRadius: 9999,
    border: dark ? "1px solid #4b5563" : "1px solid #e5e7eb",
    background: dark ? "#020617" : "#ffffff",
    display: "flex",
    alignItems: "center",
    padding: "2px 3px",
    cursor: "pointer",
    boxShadow: dark
      ? "0 2px 5px rgba(0,0,0,0.7)"
      : "0 2px 5px rgba(15,23,42,0.08)",
  };

  const darkThumbStyle: CSSProperties = {
    width: 16,
    height: 16,
    borderRadius: "50%",
    background: dark ? "#e5e7eb" : "#1f2937",
    transform: dark ? "translateX(16px)" : "translateX(0px)",
    transition: "transform 0.18s ease",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: 10,
    color: dark ? "#111827" : "#f9fafb",
  };

  const mobileHamburgerStyle: CSSProperties = {
    display: isMobile ? "block" : "none",
    width: 28,
    height: 24,
    cursor: "pointer",
  };

  const mobileMenuStyle: CSSProperties = {
    display: isMobile && mobileOpen ? "block" : "none",
    background: dark ? "#020617" : "#ffffff",
    borderTop: dark ? "1px solid #1f2937" : "1px solid #e5e7eb",
    boxShadow: dark
      ? "0 12px 30px rgba(0,0,0,0.9)"
      : "0 8px 20px rgba(15,23,42,0.16)",
  };

  /* -------------------------- Handlers -------------------------- */

  const handleLogout = async () => {
    await logout();
    setMenuOpen(false);
    setMobileOpen(false);
    nav("/home");
  };

  const goSettings = () => {
    setMenuOpen(false);
    setMobileOpen(false);
    nav("/change-password");
  };

  const goDashboard = () => {
    setMenuOpen(false);
    setMobileOpen(false);
    if (user?.role === "admin") nav("/admin");
    else nav("/user-home");
  };

  const toggleProfileMenu = () => {
    setMenuOpen((o) => !o);
    setBouncing(true);
    setTimeout(() => setBouncing(false), 140);
  };

  const initials =
    (user?.name || user?.email || "?").trim().charAt(0).toUpperCase() || "?";

  const iconColor = dark ? "#e5e7eb" : "#4b5563";

  /* -------------------------- JSX -------------------------- */

  return (
    <>
      <header style={headerStyle}>
        <div style={containerStyle}>
          {/* Left: Brand */}
          <div>
            <Link to="/home" style={brandStyle}>
              MyApp
            </Link>
          </div>

          {/* Center: main navigation (hidden on mobile) */}
          <nav style={centerNavStyle}>
            <Link to="/home" style={linkStyle}>
              Home
            </Link>
            <Link to="/contact" style={linkStyle}>
              Contact
            </Link>
            <Link to="/about" style={linkStyle}>
              About
            </Link>
          </nav>

          {/* Right: dark toggle + user / login + hamburger */}
          <div style={rightAreaStyle}>
            {/* Dark mode toggle */}
            <div
              style={darkToggleStyle}
              onClick={() => setDark((d) => !d)}
              title={dark ? "Light mode" : "Dark mode"}
            >
              <div style={darkThumbStyle}>
                {dark ? "☾" : "☀"}
              </div>
            </div>

            {/* User or Login button (desktop + tablet) */}
            {!isMobile && (
              <>
                {loading ? (
                  <span
                    style={{ fontSize: 13, color: dark ? "#9ca3af" : "#6b7280" }}
                  >
                    Checking…
                  </span>
                ) : user ? (
                  <>
                    {/* Avatar + name + arrow */}
                    <div
                      style={{
                        ...avatarButtonBase,
                        transform: bouncing ? "scale(0.96)" : "scale(1)",
                      }}
                      onClick={toggleProfileMenu}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.boxShadow = dark
                          ? "0 8px 20px rgba(0,0,0,0.9)"
                          : "0 8px 20px rgba(15,23,42,0.18)";
                        e.currentTarget.style.background = dark
                          ? "rgba(15,23,42,0.9)"
                          : "rgba(249,250,251,0.95)";
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.boxShadow = "none";
                        e.currentTarget.style.background = "transparent";
                      }}
                    >
                      <div style={avatarCircleStyle}>
                        {user.avatar ? (
                          <img
                            src={user.avatar}
                            alt=""
                            style={{
                              width: "100%",
                              height: "100%",
                              objectFit: "cover",
                            }}
                            onError={(e) => {
                              (e.target as HTMLImageElement).style.display =
                                "none";
                            }}
                          />
                        ) : (
                          initials
                        )}
                      </div>
                      <span
                        style={{
                          fontSize: 14,
                          color: dark ? "#e5e7eb" : "#111827",
                        }}
                      >
                        {user.name ?? user.email}
                      </span>
                      {/* SVG dropdown arrow */}
                      <svg viewBox="0 0 20 20" style={arrowStyle}>
                        <path d="M5.23 7.21a.75.75 0 0 1 1.06.02L10 10.94l3.71-3.71a.75.75 0 1 1 1.06 1.06l-4.24 4.25a.75.75 0 0 1-1.06 0L5.21 8.29a.75.75 0 0 1 .02-1.08z" />
                      </svg>
                    </div>

                    {/* Glassy profile dropdown */}
                    {menuOpen && (
                      <div style={dropdownStyle}>
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: 10,
                            marginBottom: 12,
                          }}
                        >
                          <div
                            style={{
                              ...avatarCircleStyle,
                              width: 40,
                              height: 40,
                            }}
                          >
                            {user.avatar ? (
                              <img
                                src={user.avatar}
                                alt=""
                                style={{
                                  width: "100%",
                                  height: "100%",
                                  objectFit: "cover",
                                }}
                                onError={(e) => {
                                  (
                                    e.target as HTMLImageElement
                                  ).style.display = "none";
                                }}
                              />
                            ) : (
                              initials
                            )}
                          </div>
                          <div>
                            <div
                              style={{
                                fontSize: 14,
                                fontWeight: 600,
                                color: dark ? "#f9fafb" : "#111827",
                              }}
                            >
                              {user.name ?? user.email}
                            </div>
                            <div
                              style={{
                                fontSize: 12,
                                color: dark ? "#9ca3af" : "#6b7280",
                              }}
                            >
                              {user.email}
                            </div>
                          </div>
                        </div>

                        <div
                          style={{
                            height: 1,
                            background: dark ? "#1f2937" : "#e5e7eb",
                            margin: "4px 0 8px",
                            opacity: 0.85,
                          }}
                        />

                        {/* Dashboard with SVG icon */}
                        <div
                          style={dropdownItemStyle}
                          onClick={goDashboard}
                          onMouseEnter={(e) =>
                            (e.currentTarget.style.backgroundColor = dark
                              ? "#111827"
                              : "#f3f4f6")
                          }
                          onMouseLeave={(e) =>
                            (e.currentTarget.style.backgroundColor =
                              "transparent")
                          }
                        >
                          <IconDashboard color={iconColor} />
                          <span>
                            {user.role === "admin"
                              ? "Admin dashboard"
                              : "User dashboard"}
                          </span>
                        </div>

                        {/* Settings with SVG icon */}
                        <div
                          style={dropdownItemStyle}
                          onClick={goSettings}
                          onMouseEnter={(e) =>
                            (e.currentTarget.style.backgroundColor = dark
                              ? "#111827"
                              : "#f3f4f6")
                          }
                          onMouseLeave={(e) =>
                            (e.currentTarget.style.backgroundColor =
                              "transparent")
                          }
                        >
                          <IconSettings color={iconColor} />
                          <span>Settings</span>
                        </div>

                        {/* Logout with SVG icon */}
                        <div style={{ marginTop: 10 }}>
                          <button
                            type="button"
                            onClick={handleLogout}
                            style={pillButton}
                          >
                            <span style={{ display: "inline-flex", gap: 6 }}>
                              <IconLogout color="#ffffff" />
                              <span>Logout</span>
                            </span>
                          </button>
                        </div>
                      </div>
                    )}
                  </>
                ) : (
                  <button
                    onClick={() => nav("/login")}
                    style={outlineButton}
                  >
                    Login
                  </button>
                )}
              </>
            )}

            {/* Hamburger icon (mobile) */}
            <div
              style={mobileHamburgerStyle}
              onClick={() => setMobileOpen((o) => !o)}
            >
              <svg viewBox="0 0 24 24" width="100%" height="100%">
                <rect
                  x="3"
                  y="5"
                  width="18"
                  height="2"
                  rx="1"
                  fill={dark ? "#e5e7eb" : "#111827"}
                />
                <rect
                  x="3"
                  y="11"
                  width="18"
                  height="2"
                  rx="1"
                  fill={dark ? "#e5e7eb" : "#111827"}
                />
                <rect
                  x="3"
                  y="17"
                  width="18"
                  height="2"
                  rx="1"
                  fill={dark ? "#e5e7eb" : "#111827"}
                />
              </svg>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile dropdown menu (whole bar) */}
      <div style={mobileMenuStyle}>
        {isMobile && (
          <div style={{ padding: 12 }}>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: 8,
                marginBottom: 8,
              }}
            >
              <Link
                to="/home"
                style={linkStyle}
                onClick={() => setMobileOpen(false)}
              >
                Home
              </Link>
              <Link
                to="/contact"
                style={linkStyle}
                onClick={() => setMobileOpen(false)}
              >
                Contact
              </Link>
              <Link
                to="/about"
                style={linkStyle}
                onClick={() => setMobileOpen(false)}
              >
                About
              </Link>
            </div>

            {loading ? (
              <div style={{ fontSize: 13, color: "#6b7280" }}>
                Checking…
              </div>
            ) : user ? (
              <>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                    marginTop: 8,
                    marginBottom: 8,
                  }}
                >
                  <div
                    style={{
                      ...avatarCircleStyle,
                      width: 36,
                      height: 36,
                    }}
                  >
                    {user.avatar ? (
                      <img
                        src={user.avatar}
                        alt=""
                        style={{
                          width: "100%",
                          height: "100%",
                          objectFit: "cover",
                        }}
                        onError={(e) => {
                          (e.target as HTMLImageElement).style.display = "none";
                        }}
                      />
                    ) : (
                      initials
                    )}
                  </div>
                  <div>
                    <div
                      style={{
                        fontSize: 14,
                        fontWeight: 600,
                      }}
                    >
                      {user.name ?? user.email}
                    </div>
                    <div
                      style={{
                        fontSize: 12,
                        color: "#6b7280",
                      }}
                    >
                      {user.email}
                    </div>
                  </div>
                </div>

                <div
                  style={dropdownItemStyle}
                  onClick={goDashboard}
                >
                  <IconDashboard color={iconColor} />
                  <span>
                    {user.role === "admin"
                      ? "Admin dashboard"
                      : "User dashboard"}
                  </span>
                </div>
                <div
                  style={dropdownItemStyle}
                  onClick={goSettings}
                >
                  <IconSettings color={iconColor} />
                  <span>Settings</span>
                </div>
                <div style={{ marginTop: 10 }}>
                  <button
                    type="button"
                    onClick={handleLogout}
                    style={pillButton}
                  >
                    <span style={{ display: "inline-flex", gap: 6 }}>
                      <IconLogout color="#ffffff" />
                      <span>Logout</span>
                    </span>
                  </button>
                </div>
              </>
            ) : (
              <button
                onClick={() => {
                  setMobileOpen(false);
                  nav("/login");
                }}
                style={{ ...outlineButton, width: "100%", marginTop: 8 }}
              >
                Login
              </button>
            )}
          </div>
        )}
      </div>
    </>
  );
}
