// src/pages/AdminDashboard.tsx
import {
  useEffect,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";

type AdminUser = {
  _id?: string;
  id?: string;
  name?: string;
  email: string;
  role: string;
  provider?: string;
  emailVerified?: boolean;
  createdAt?: string;
};

type Section = "overview" | "users" | "orders" | "products" | "settings";

type Product = {
  id: string;
  name: string;
  category: string;
  price: number;
  imageUrl?: string;
  discountPercent?: number;
  createdAt: string;
};

const PRODUCT_STORAGE_KEY = "pharmacy_products";

function loadProductsFromStorage(): Product[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(PRODUCT_STORAGE_KEY);
    if (!raw) return [];
    const data = JSON.parse(raw);
    if (!Array.isArray(data)) return [];
    return data;
  } catch {
    return [];
  }
}

function saveProductsToStorage(products: Product[]) {
  if (typeof window === "undefined") return;
  localStorage.setItem(PRODUCT_STORAGE_KEY, JSON.stringify(products));
}

export default function AdminDashboard() {
  const { user, logout } = useAuth();
  const nav = useNavigate();

  const [users, setUsers] = useState<AdminUser[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [activeSection, setActiveSection] = useState<Section>("overview");

  const [products, setProducts] = useState<Product[]>([]);

  useEffect(() => {
    // Load users
    (async () => {
      setLoadingUsers(true);
      try {
        const res = await fetch(
          (import.meta.env.VITE_API_BASE ?? "") + "/api/admin/users",
          { credentials: "include" }
        );
        if (!res.ok) throw new Error("Failed");
        const data = await res.json();
        setUsers(data);
      } catch (e) {
        console.error(e);
        setError("Unable to load users (backend offline or unauthorized).");
      } finally {
        setLoadingUsers(false);
      }
    })();
  }, []);

  useEffect(() => {
    // Load products from localStorage
    setProducts(loadProductsFromStorage());
  }, []);

  const handleProductsChange = (next: Product[]) => {
    setProducts(next);
    saveProductsToStorage(next);
  };

  const totalUsers = users.length;
  const admins = users.filter((u) => u.role === "admin").length;
  const regularUsers = totalUsers - admins;

  // demo orders
  const orders = [
    {
      id: "ORD-1001",
      customer: "John Doe",
      total: 125.5,
      status: "Paid",
      date: "2025-12-01",
    },
    {
      id: "ORD-1002",
      customer: "Jane Smith",
      total: 89.9,
      status: "Pending",
      date: "2025-12-03",
    },
    {
      id: "ORD-1003",
      customer: "Kasun Perera",
      total: 45.0,
      status: "Cancelled",
      date: "2025-12-05",
    },
  ];
  const totalOrders = orders.length;

  const handleLogoutFromSettings = async () => {
    await logout();
    nav("/home", { replace: true });
  };

  return (
    <div
      style={{
        display: "flex",
        minHeight: "calc(100vh - 0px)",
        background: "#f3f4f6",
        color: "#111827",
        fontFamily:
          "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
      }}
    >
      {/* Sidebar */}
      <aside
        style={{
          width: 250,
          background: "#111827",
          color: "#e5e7eb",
          display: "flex",
          flexDirection: "column",
          padding: "16px 14px",
        }}
      >
        <div
          style={{
            paddingBottom: 16,
            marginBottom: 12,
            borderBottom: "1px solid rgba(55,65,81,0.9)",
            display: "flex",
            alignItems: "center",
            gap: 10,
          }}
        >
          <div
            style={{
              width: 32,
              height: 32,
              borderRadius: 10,
              background:
                "radial-gradient(circle at 0 0,#22c55e,#22c55e 20%,#2563eb 70%)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            {/* Shield / dashboard icon */}
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path
                d="M12 3 5 6v6c0 4.2 2.8 8 7 9 4.2-1 7-4.8 7-9V6l-7-3z"
                fill="#ffffff"
                opacity="0.9"
              />
            </svg>
          </div>
          <div>
            <div
              style={{
                fontSize: 17,
                fontWeight: 700,
                letterSpacing: "0.04em",
                textTransform: "uppercase",
              }}
            >
              Admin Panel
            </div>
            <div style={{ fontSize: 11, color: "#9ca3af", marginTop: 2 }}>
              {user?.name ?? user?.email}
            </div>
          </div>
        </div>

        <nav
          style={{
            marginTop: 4,
            display: "flex",
            flexDirection: "column",
            gap: 4,
          }}
        >
          <SidebarItem
            label="Overview"
            icon={<OverviewIcon />}
            active={activeSection === "overview"}
            onClick={() => setActiveSection("overview")}
          />
          <SidebarItem
            label="Users"
            icon={<UsersIcon />}
            active={activeSection === "users"}
            onClick={() => setActiveSection("users")}
          />
          <SidebarItem
            label="Orders"
            icon={<OrdersIcon />}
            active={activeSection === "orders"}
            onClick={() => setActiveSection("orders")}
          />
          <SidebarItem
            label="Products"
            icon={<ProductsIcon />}
            active={activeSection === "products"}
            onClick={() => setActiveSection("products")}
          />
          <SidebarItem
            label="Settings"
            icon={<SettingsIcon />}
            active={activeSection === "settings"}
            onClick={() => setActiveSection("settings")}
          />
        </nav>

        <div
          style={{
            marginTop: "auto",
            fontSize: 11,
            color: "#6b7280",
            padding: "10px 6px 4px",
            borderTop: "1px solid rgba(31,41,55,0.9)",
          }}
        >
          <div>Role: {user?.role}</div>
          <div style={{ marginTop: 2, color: "#4b5563" }}>
            {new Date().toLocaleDateString()}
          </div>
        </div>
      </aside>

      {/* Main content */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
        {/* Top bar */}
        <header
          style={{
            padding: "16px 22px",
            borderBottom: "1px solid #e5e7eb",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            background: "#ffffff",
          }}
        >
          <div>
            <h1 style={{ margin: 0, fontSize: 22 }}>Admin Dashboard</h1>
            <p
              style={{
                margin: 0,
                marginTop: 4,
                fontSize: 13,
                color: "#6b7280",
              }}
            >
              Welcome back, {user?.name ?? user?.email}
            </p>
          </div>
          <div
            style={{
              padding: "7px 14px",
              borderRadius: 9999,
              background: "#eef2ff",
              fontSize: 11,
              color: "#4338ca",
              fontWeight: 600,
              display: "flex",
              alignItems: "center",
              gap: 6,
            }}
          >
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <circle
                cx="12"
                cy="12"
                r="9"
                stroke="#4f46e5"
                strokeWidth="1.7"
                fill="none"
              />
              <path
                d="M12 7v5l3 2"
                stroke="#4f46e5"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            {new Date().toLocaleString()}
          </div>
        </header>

        {/* Section content */}
        <main style={{ padding: 20, flex: 1, overflow: "auto" }}>
          {activeSection === "overview" && (
            <OverviewSection
              totalUsers={totalUsers}
              admins={admins}
              regularUsers={regularUsers}
              totalOrders={totalOrders}
              totalProducts={products.length}
              loadingUsers={loadingUsers}
              error={error}
            />
          )}

          {activeSection === "users" && (
            <UsersSection users={users} loading={loadingUsers} error={error} />
          )}

          {activeSection === "orders" && <OrdersSection orders={orders} />}

          {activeSection === "products" && (
            <ProductsSection
              products={products}
              onProductsChange={handleProductsChange}
            />
          )}

          {activeSection === "settings" && (
            <SettingsSection onLogout={handleLogoutFromSettings} />
          )}
        </main>
      </div>
    </div>
  );
}

/* ---------- Sidebar + icons ---------- */

type SidebarItemProps = {
  label: string;
  icon?: ReactNode;
  active?: boolean;
  onClick?: () => void;
};

function SidebarItem({ label, icon, active, onClick }: SidebarItemProps) {
  return (
    <button
      onClick={onClick}
      style={{
        display: "flex",
        alignItems: "center",
        gap: 10,
        padding: "8px 10px",
        borderRadius: 10,
        border: "none",
        cursor: "pointer",
        textAlign: "left",
        background: active ? "rgba(59,130,246,0.15)" : "transparent",
        color: active ? "#e5e7eb" : "#9ca3af",
        fontSize: 13,
        fontWeight: active ? 600 : 400,
      }}
    >
      {icon && (
        <span
          style={{
            width: 18,
            height: 18,
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {icon}
        </span>
      )}
      <span>{label}</span>
    </button>
  );
}

function OverviewIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
      <rect x="4" y="4" width="5" height="7" rx="1.5" fill="#60a5fa" />
      <rect x="10" y="9" width="5" height="9" rx="1.5" fill="#3b82f6" />
      <rect x="16" y="6" width="4" height="12" rx="1.5" fill="#1d4ed8" />
    </svg>
  );
}

function UsersIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="9" cy="9" r="3" fill="#93c5fd" />
      <path
        d="M4.5 17.5C5.4 15.6 7.1 14.5 9 14.5s3.6 1.1 4.5 3"
        stroke="#60a5fa"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
      <circle cx="17" cy="9" r="2.2" fill="#3b82f6" />
    </svg>
  );
}

function OrdersIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
      <rect
        x="5"
        y="3"
        width="14"
        height="18"
        rx="2"
        stroke="#60a5fa"
        strokeWidth="1.7"
        fill="none"
      />
      <path
        d="M8 7h8M8 11h5M8 15h6"
        stroke="#60a5fa"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
    </svg>
  );
}

function ProductsIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M4 8 12 4l8 4-8 4-8-4Z"
        fill="#60a5fa"
        opacity="0.95"
      />
      <path
        d="M4 8v8l8 4 8-4V8"
        fill="none"
        stroke="#3b82f6"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function SettingsIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M12 9a3 3 0 1 1 0 6 3 3 0 0 1 0-6Z"
        fill="#60a5fa"
      />
      <path
        d="M4 12a8 8 0 0 1 1.2-4.3L7 8.5l.8-2.3A8 8 0 0 1 12 4l1.9.2L15 6.5l1.9-.8A8 8 0 0 1 20 12a8 8 0 0 1-1.2 4.3L17 15.5l-.8 2.3A8 8 0 0 1 12 20l-1.9-.2L9 17.5l-1.9.8A8 8 0 0 1 4 12Z"
        stroke="#3b82f6"
        strokeWidth="1.4"
        fill="none"
      />
    </svg>
  );
}

/* ---------- Overview ---------- */

type OverviewProps = {
  totalUsers: number;
  admins: number;
  regularUsers: number;
  totalOrders: number;
  totalProducts: number;
  loadingUsers: boolean;
  error: string | null;
};

function OverviewSection({
  totalUsers,
  admins,
  regularUsers,
  totalOrders,
  totalProducts,
  loadingUsers,
  error,
}: OverviewProps) {
  return (
    <div>
      <h2 style={{ marginTop: 0, marginBottom: 12, fontSize: 18 }}>Overview</h2>

      {error && (
        <div
          style={{
            marginBottom: 12,
            padding: 10,
            borderRadius: 8,
            background: "#fee2e2",
            color: "#b91c1c",
            fontSize: 13,
          }}
        >
          {error}
        </div>
      )}

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
          gap: 12,
          marginBottom: 20,
        }}
      >
        <StatCard
          label="Total Users"
          value={loadingUsers ? "..." : totalUsers.toString()}
          subtitle="Registered accounts"
        />
        <StatCard
          label="Admins"
          value={admins.toString()}
          subtitle="Admin accounts"
        />
        <StatCard
          label="Customers"
          value={regularUsers.toString()}
          subtitle="Non-admin users"
        />
        <StatCard
          label="Orders"
          value={totalOrders.toString()}
          subtitle="Sample orders (demo)"
        />
        <StatCard
          label="Products"
          value={totalProducts.toString()}
          subtitle="Listed in catalog"
        />
      </div>

      <div
        style={{
          padding: 16,
          borderRadius: 12,
          background: "#ffffff",
          border: "1px solid #e5e7eb",
          fontSize: 13,
          color: "#4b5563",
        }}
      >
        <h3
          style={{
            marginTop: 0,
            marginBottom: 8,
            fontSize: 15,
            color: "#111827",
          }}
        >
          Quick tips
        </h3>
        <ul style={{ paddingLeft: 18, margin: 0 }}>
          <li>Use the Users section to review registered accounts and roles.</li>
          <li>Use the Orders section later to connect to your real order API.</li>
          <li>
            Use the Products section to create categories, add products, and
            configure discounts.
          </li>
          <li>
            Use Settings for account actions and future configuration options.
          </li>
        </ul>
      </div>
    </div>
  );
}

type StatCardProps = {
  label: string;
  value: string;
  subtitle?: string;
};

function StatCard({ label, value, subtitle }: StatCardProps) {
  return (
    <div
      style={{
        padding: 14,
        borderRadius: 12,
        background: "#ffffff",
        border: "1px solid #e5e7eb",
      }}
    >
      <div
        style={{
          fontSize: 11,
          color: "#6b7280",
          marginBottom: 4,
          textTransform: "uppercase",
          letterSpacing: "0.08em",
        }}
      >
        {label}
      </div>
      <div style={{ fontSize: 24, fontWeight: 700 }}>{value}</div>
      {subtitle && (
        <div style={{ fontSize: 12, color: "#9ca3af", marginTop: 4 }}>
          {subtitle}
        </div>
      )}
    </div>
  );
}

/* ---------- Users ---------- */

type UsersSectionProps = {
  users: AdminUser[];
  loading: boolean;
  error: string | null;
};

function UsersSection({ users, loading, error }: UsersSectionProps) {
  return (
    <div>
      <h2 style={{ marginTop: 0, marginBottom: 12, fontSize: 18 }}>Users</h2>

      {error && (
        <div
          style={{
            marginBottom: 12,
            padding: 10,
            borderRadius: 8,
            background: "#fee2e2",
            color: "#b91c1c",
            fontSize: 13,
          }}
        >
          {error}
        </div>
      )}

      {loading ? (
        <div>Loading users...</div>
      ) : users.length === 0 ? (
        <div style={{ fontSize: 13, color: "#6b7280" }}>No users found.</div>
      ) : (
        <div
          style={{
            borderRadius: 12,
            overflow: "hidden",
            border: "1px solid #e5e7eb",
            background: "#ffffff",
          }}
        >
          <table
            style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}
          >
            <thead>
              <tr style={{ background: "#f9fafb" }}>
                <th style={thStyle}>Name</th>
                <th style={thStyle}>Email</th>
                <th style={thStyle}>Role</th>
                <th style={thStyle}>Provider</th>
                <th style={thStyle}>Verified</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr
                  key={u._id ?? u.id ?? u.email}
                  style={{ borderTop: "1px solid #e5e7eb" }}
                >
                  <td style={tdStyle}>{u.name || "-"}</td>
                  <td style={tdStyle}>{u.email}</td>
                  <td style={tdStyle}>{u.role}</td>
                  <td style={tdStyle}>{u.provider ?? "local"}</td>
                  <td style={tdStyle}>{u.emailVerified ? "Yes" : "No"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

const thStyle: CSSProperties = {
  textAlign: "left",
  padding: "10px 12px",
  borderBottom: "1px solid #e5e7eb",
  fontWeight: 600,
  fontSize: 12,
  color: "#6b7280",
};

const tdStyle: CSSProperties = {
  padding: "8px 12px",
  fontSize: 13,
};

/* ---------- Orders ---------- */

type OrdersSectionProps = {
  orders: {
    id: string;
    customer: string;
    total: number;
    status: string;
    date: string;
  }[];
};

function OrdersSection({ orders }: OrdersSectionProps) {
  return (
    <div>
      <h2 style={{ marginTop: 0, marginBottom: 12, fontSize: 18 }}>Orders</h2>
      <p
        style={{
          fontSize: 13,
          color: "#6b7280",
          marginBottom: 12,
        }}
      >
        This is a demo orders table. Later we can connect this to your real
        orders API.
      </p>

      <div
        style={{
          borderRadius: 12,
          overflow: "hidden",
          border: "1px solid #e5e7eb",
          background: "#ffffff",
        }}
      >
        <table
          style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}
        >
          <thead>
            <tr style={{ background: "#f9fafb" }}>
              <th style={thStyle}>Order ID</th>
              <th style={thStyle}>Customer</th>
              <th style={thStyle}>Date</th>
              <th style={thStyle}>Total</th>
              <th style={thStyle}>Status</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((o) => (
              <tr
                key={o.id}
                style={{
                  borderTop: "1px solid #e5e7eb",
                }}
              >
                <td style={tdStyle}>{o.id}</td>
                <td style={tdStyle}>{o.customer}</td>
                <td style={tdStyle}>{o.date}</td>
                <td style={tdStyle}>${o.total.toFixed(2)}</td>
                <td style={tdStyle}>{o.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ---------- Products (Add product + list) ---------- */

type ProductsSectionProps = {
  products: Product[];
  onProductsChange: (next: Product[]) => void;
};

function ProductsSection({ products, onProductsChange }: ProductsSectionProps) {
  const [name, setName] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("");
  const [newCategory, setNewCategory] = useState("");
  const [price, setPrice] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [discountPercent, setDiscountPercent] = useState("");
  const [applyToAll, setApplyToAll] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const categories = Array.from(
    new Set(products.map((p) => p.category))
  ).sort((a, b) => a.localeCompare(b));

  const handleAddProduct = () => {
    setFormError(null);

    const trimmedName = name.trim();
    const trimmedNewCategory = newCategory.trim();
    const finalCategory =
      trimmedNewCategory.length > 0 ? trimmedNewCategory : selectedCategory;

    if (!trimmedName || !finalCategory) {
      setFormError("Please enter product name and category.");
      return;
    }

    const priceNumber = Number(price);
    if (!priceNumber || priceNumber <= 0) {
      setFormError("Please enter a valid price.");
      return;
    }

    let discount: number | undefined;
    if (discountPercent.trim()) {
      const d = Number(discountPercent.trim());
      if (isNaN(d) || d < 0 || d > 100) {
        setFormError("Discount must be between 0 and 100.");
        return;
      }
      discount = d;
    }

    const id =
      (globalThis as any)?.crypto?.randomUUID?.() ??
      `prod-${Date.now()}-${Math.random().toString(16).slice(2)}`;

    const newProduct: Product = {
      id,
      name: trimmedName,
      category: finalCategory,
      price: priceNumber,
      imageUrl: imageUrl.trim() || undefined,
      discountPercent: discount,
      createdAt: new Date().toISOString(),
    };

    let nextProducts: Product[] = [...products, newProduct];

    if (applyToAll && typeof discount === "number") {
      nextProducts = nextProducts.map((p) => ({
        ...p,
        discountPercent: discount,
      }));
    }

    onProductsChange(nextProducts);

    // reset form
    setName("");
    setSelectedCategory("");
    setNewCategory("");
    setPrice("");
    setImageUrl("");
    setDiscountPercent("");
    setApplyToAll(false);
  };

  return (
    <div>
      <h2 style={{ marginTop: 0, marginBottom: 12, fontSize: 18 }}>
        Products
      </h2>
      <p
        style={{
          fontSize: 13,
          color: "#6b7280",
          marginBottom: 16,
        }}
      >
        Create categories, add products, and optionally set discounts. These
        products will appear on the public Home page grouped under their
        categories.
      </p>

      <div
        style={{
          display: "grid",
          gap: 16,
          gridTemplateColumns: "minmax(260px, 340px) minmax(280px, 1fr)",
        }}
      >
        {/* Add / edit product card */}
        <div
          style={{
            padding: 16,
            borderRadius: 12,
            background: "#ffffff",
            border: "1px solid #e5e7eb",
          }}
        >
          <h3
            style={{
              marginTop: 0,
              marginBottom: 10,
              fontSize: 15,
              display: "flex",
              alignItems: "center",
              gap: 6,
            }}
          >
            <svg
              width="15"
              height="15"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path
                d="M12 5v14M5 12h14"
                stroke="#2563eb"
                strokeWidth="1.7"
                strokeLinecap="round"
              />
            </svg>
            Add product
          </h3>

          {formError && (
            <div
              style={{
                marginBottom: 8,
                padding: 8,
                borderRadius: 8,
                background: "#fef2f2",
                color: "#b91c1c",
                fontSize: 12,
              }}
            >
              {formError}
            </div>
          )}

          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 10,
              fontSize: 13,
            }}
          >
            <div>
              <label
                style={{
                  display: "block",
                  marginBottom: 3,
                  fontSize: 12,
                  color: "#4b5563",
                }}
              >
                Product name
              </label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Paracetamol 500mg"
                style={inputStyle}
              />
            </div>

            <div>
              <label
                style={{
                  display: "block",
                  marginBottom: 3,
                  fontSize: 12,
                  color: "#4b5563",
                }}
              >
                Category
              </label>

              {categories.length > 0 && (
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  style={{
                    ...inputStyle,
                    paddingRight: 30,
                    appearance: "none",
                    WebkitAppearance: "none",
                  }}
                >
                  <option value="">Select existing category</option>
                  {categories.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              )}

              <div style={{ marginTop: 6 }}>
                <span
                  style={{
                    display: "block",
                    marginBottom: 3,
                    fontSize: 11,
                    color: "#6b7280",
                  }}
                >
                  Or create a new category
                </span>
                <input
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  placeholder="e.g. Pain Relief"
                  style={inputStyle}
                />
              </div>
            </div>

            <div>
              <label
                style={{
                  display: "block",
                  marginBottom: 3,
                  fontSize: 12,
                  color: "#4b5563",
                }}
              >
                Price (LKR)
              </label>
              <input
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="e.g. 250"
                style={inputStyle}
                inputMode="decimal"
              />
            </div>

            <div>
              <label
                style={{
                  display: "block",
                  marginBottom: 3,
                  fontSize: 12,
                  color: "#4b5563",
                }}
              >
                Product image URL (optional)
              </label>
              <input
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="Paste image URL"
                style={inputStyle}
              />
            </div>

            <div>
              <label
                style={{
                  display: "block",
                  marginBottom: 3,
                  fontSize: 12,
                  color: "#4b5563",
                }}
              >
                Discount % (optional)
              </label>
              <input
                value={discountPercent}
                onChange={(e) => setDiscountPercent(e.target.value)}
                placeholder="e.g. 10"
                style={inputStyle}
                inputMode="decimal"
              />
              <label
                style={{
                  marginTop: 6,
                  fontSize: 12,
                  color: "#4b5563",
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                }}
              >
                <input
                  type="checkbox"
                  checked={applyToAll}
                  onChange={(e) => setApplyToAll(e.target.checked)}
                  style={{ margin: 0 }}
                />
                Apply this discount to{" "}
                <strong>all products</strong> (not only this one)
              </label>
            </div>

            <button
              type="button"
              onClick={handleAddProduct}
              style={{
                marginTop: 4,
                padding: "8px 12px",
                borderRadius: 8,
                border: "none",
                cursor: "pointer",
                background:
                  "linear-gradient(135deg,#2563eb,#1d4ed8)",
                color: "#ffffff",
                fontSize: 13,
                fontWeight: 600,
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
              }}
            >
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path
                  d="M12 5v14M5 12h14"
                  stroke="#ffffff"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                />
              </svg>
              <span>Add product</span>
            </button>
          </div>
        </div>

        {/* Products list / summary */}
        <div
          style={{
            padding: 16,
            borderRadius: 12,
            background: "#ffffff",
            border: "1px solid #e5e7eb",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              marginBottom: 10,
              gap: 8,
            }}
          >
            <h3
              style={{
                margin: 0,
                fontSize: 15,
              }}
            >
              Product catalog ({products.length})
            </h3>
          </div>

          {products.length === 0 ? (
            <div style={{ fontSize: 13, color: "#6b7280" }}>
              No products added yet. Add your first product using the form.
            </div>
          ) : (
            <div
              style={{
                maxHeight: 380,
                overflow: "auto",
                borderRadius: 10,
                border: "1px solid #e5e7eb",
              }}
            >
              <table
                style={{
                  width: "100%",
                  borderCollapse: "collapse",
                  fontSize: 12,
                }}
              >
                <thead>
                  <tr style={{ background: "#f9fafb" }}>
                    <th style={thStyle}>Name</th>
                    <th style={thStyle}>Category</th>
                    <th style={thStyle}>Price</th>
                    <th style={thStyle}>Discount</th>
                    <th style={thStyle}>Created</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((p) => (
                    <tr
                      key={p.id}
                      style={{ borderTop: "1px solid #e5e7eb" }}
                    >
                      <td style={tdStyle}>{p.name}</td>
                      <td style={tdStyle}>{p.category}</td>
                      <td style={tdStyle}>Rs. {p.price.toFixed(2)}</td>
                      <td style={tdStyle}>
                        {typeof p.discountPercent === "number"
                          ? `${p.discountPercent}%`
                          : "-"}
                      </td>
                      <td style={tdStyle}>
                        {new Date(p.createdAt).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

const inputStyle: CSSProperties = {
  width: "100%",
  padding: "7px 9px",
  borderRadius: 8,
  border: "1px solid #d1d5db",
  fontSize: 13,
  outline: "none",
  boxSizing: "border-box",
};

/* ---------- Settings ---------- */

type SettingsSectionProps = {
  onLogout: () => void;
};

function SettingsSection({ onLogout }: SettingsSectionProps) {
  return (
    <div>
      <h2 style={{ marginTop: 0, marginBottom: 12, fontSize: 18 }}>
        Settings
      </h2>
      <p style={{ fontSize: 13, color: "#6b7280", marginBottom: 12 }}>
        Basic admin settings. We can add more options here later.
      </p>

      <div
        style={{
          display: "grid",
          gap: 16,
          maxWidth: 520,
        }}
      >
        <div
          style={{
            padding: 16,
            borderRadius: 12,
            background: "#ffffff",
            border: "1px solid #e5e7eb",
          }}
        >
          <h3 style={{ marginTop: 0, marginBottom: 8, fontSize: 15 }}>
            Account actions
          </h3>
          <p style={{ fontSize: 13, color: "#6b7280", marginBottom: 8 }}>
            You can log out of the admin panel using the button below.
          </p>
          <button
            onClick={onLogout}
            style={{
              padding: "8px 14px",
              borderRadius: 8,
              border: "none",
              cursor: "pointer",
              background: "#ef4444",
              color: "#ffffff",
              fontSize: 14,
              fontWeight: 600,
            }}
          >
            Log out
          </button>
        </div>

        <div
          style={{
            padding: 16,
            borderRadius: 12,
            background: "#ffffff",
            border: "1px solid #e5e7eb",
          }}
        >
          <h3 style={{ marginTop: 0, marginBottom: 8, fontSize: 15 }}>
            Coming soon
          </h3>
          <ul
            style={{
              paddingLeft: 18,
              margin: 0,
              fontSize: 13,
              color: "#4b5563",
            }}
          >
            <li>Change application branding / logo</li>
            <li>Configure email templates</li>
            <li>Security options (password rules, session timeout, etc.)</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
