// src/pages/Home.tsx
import { useEffect, useMemo, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useLocation, useNavigate } from "react-router-dom";
import { CartPopup, type CartItem } from "../components/CartPopup";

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
const CART_STORAGE_KEY = "pharmacy_cart";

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

function loadCartFromStorage(): CartItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const data = JSON.parse(raw);
    if (!Array.isArray(data)) return [];
    return data;
  } catch {
    return [];
  }
}

function saveCartToStorage(cart: CartItem[]) {
  if (typeof window === "undefined") return;
  localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
}

export default function Home() {
  const { user } = useAuth();
  const nav = useNavigate();
  const location = useLocation();

  const [products, setProducts] = useState<Product[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [search, setSearch] = useState("");
  const [isCartOpen, setIsCartOpen] = useState(false);

  useEffect(() => {
    setProducts(loadProductsFromStorage());
    setCart(loadCartFromStorage());
  }, []);

  const handleCartChange = (next: CartItem[]) => {
    setCart(next);
    saveCartToStorage(next);
  };

  const totalCartQuantity = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const normalizedSearch = search.trim().toLowerCase();

  const filtered = products.filter((p) => {
    if (!normalizedSearch) return true;
    return (
      p.name.toLowerCase().includes(normalizedSearch) ||
      p.category.toLowerCase().includes(normalizedSearch)
    );
  });

  // group by category
  const categoriesMap = new Map<string, Product[]>();
  for (const p of filtered) {
    if (!categoriesMap.has(p.category)) {
      categoriesMap.set(p.category, []);
    }
    categoriesMap.get(p.category)!.push(p);
  }
  let groupedCategories = Array.from(categoriesMap.entries()).sort((a, b) =>
    a[0].localeCompare(b[0])
  );

  // read category from query param (?category=...)
  const params = new URLSearchParams(location.search);
  const selectedCategoryName = params.get("category") || "";

  // reorder so selected category shows first when viewing a category page
  if (selectedCategoryName) {
    const selected = groupedCategories.find(
      ([name]) => name === selectedCategoryName
    );
    if (selected) {
      const others = groupedCategories.filter(
        ([name]) => name !== selectedCategoryName
      );
      groupedCategories = [selected, ...others];
    }
  }

  const handleExploreCategory = (categoryName: string) => {
    const basePath = location.pathname || "/home";
    nav(`${basePath}?category=${encodeURIComponent(categoryName)}`);
  };

  const clearCategoryFilter = () => {
    const basePath = location.pathname || "/home";
    nav(basePath);
  };

  const handleAddToCart = (product: Product) => {
    handleCartChange(
      ((): CartItem[] => {
        const existing = cart.find((i) => i.productId === product.id);
        if (existing) {
          return cart.map((i) =>
            i.productId === product.id
              ? { ...i, quantity: i.quantity + 1 }
              : i
          );
        } else {
          return [
            ...cart,
            {
              productId: product.id,
              name: product.name,
              category: product.category,
              price: product.price,
              imageUrl: product.imageUrl,
              discountPercent: product.discountPercent,
              quantity: 1,
            },
          ];
        }
      })()
    );
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#f3f4f6",
        color: "#111827",
        fontFamily:
          "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
      }}
    >
      {/* Top navigation (simplified) */}
      <header
        style={{
          position: "sticky",
          top: 0,
          zIndex: 20,
          background: "#ffffff",
          borderBottom: "1px solid #e5e7eb",
          padding: "10px 18px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 12,
        }}
      >
        {/* Search bar takes the left side */}
        <div
          style={{
            flex: 1,
            maxWidth: 500,
          }}
        >
          <div
            style={{
              position: "relative",
              display: "flex",
              alignItems: "center",
              background: "#f9fafb",
              borderRadius: 9999,
              border: "1px solid #e5e7eb",
              padding: "6px 12px",
            }}
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              aria-hidden="true"
              style={{ flexShrink: 0, marginRight: 6 }}
            >
              <circle
                cx="11"
                cy="11"
                r="6"
                stroke="#9ca3af"
                strokeWidth="2"
                fill="none"
              />
              <line
                x1="16"
                y1="16"
                x2="20"
                y2="20"
                stroke="#9ca3af"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search products or categories…"
              style={{
                border: "none",
                outline: "none",
                background: "transparent",
                flex: 1,
                fontSize: 13,
              }}
            />
          </div>
        </div>

        {/* Right side: Cart + login */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 12,
          }}
        >
          {/* Cart indicator (click to open popup) */}
          <button
            type="button"
            onClick={() => setIsCartOpen(true)}
            style={{
              position: "relative",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              borderRadius: 9999,
              padding: "7px 10px",
              border: "1px solid #e5e7eb",
              background: "#f9fafb",
              cursor: "pointer",
              gap: 6,
              fontSize: 12,
            }}
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path
                d="M4 6h2l2 11h10l2-8H8"
                fill="none"
                stroke="#4b5563"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle cx="10" cy="20" r="1.2" fill="#6b7280" />
              <circle cx="18" cy="20" r="1.2" fill="#6b7280" />
            </svg>
            <span>Cart</span>
            <span
              style={{
                marginLeft: 4,
                minWidth: 20,
                height: 20,
                borderRadius: 9999,
                background: "#2563eb",
                color: "#ffffff",
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 11,
                fontWeight: 600,
              }}
            >
              {totalCartQuantity}
            </span>
          </button>

          {/* Simple login / home actions */}
          {user ? (
            <button
              type="button"
              onClick={() => nav("/home")}
              style={{
                borderRadius: 9999,
                border: "1px solid #2563eb",
                background: "#2563eb",
                color: "#ffffff",
                padding: "6px 12px",
                fontSize: 12,
                fontWeight: 500,
                cursor: "pointer",
              }}
            >
              Home
            </button>
          ) : (
            <button
              type="button"
              onClick={() => nav("/login")}
              style={{
                borderRadius: 9999,
                border: "1px solid #2563eb",
                background: "#2563eb",
                color: "#ffffff",
                padding: "6px 12px",
                fontSize: 12,
                fontWeight: 500,
                cursor: "pointer",
              }}
            >
              Sign in
            </button>
          )}
        </div>
      </header>

      {/* Content */}
      <main
        style={{
          padding: "18px 32px 32px",
          maxWidth: 1500,
          margin: "0 auto",
        }}
      >
        {/* Summary / category filter info */}
        <section
          style={{
            marginBottom: 20,
            display: "flex",
            flexWrap: "wrap",
            gap: 12,
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div>
            <h1
              style={{
                margin: 0,
                fontSize: 22,
                fontWeight: 700,
                letterSpacing: "0.01em",
              }}
            >
              {selectedCategoryName
                ? `Category: ${selectedCategoryName}`
                : "Browse products"}
            </h1>
            <p
              style={{
                margin: "6px 0 0",
                fontSize: 13,
                color: "#6b7280",
              }}
            >
              {selectedCategoryName
                ? "You are viewing all products in this category. Scroll down to see other categories as previews."
                : "Use the search bar or browse by category. Products are added from the admin dashboard."}
            </p>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
            }}
          >
            {selectedCategoryName && (
              <button
                type="button"
                onClick={clearCategoryFilter}
                style={{
                  borderRadius: 9999,
                  border: "1px solid #e5e7eb",
                  background: "#ffffff",
                  padding: "6px 10px",
                  fontSize: 12,
                  cursor: "pointer",
                }}
              >
                ← Back to all categories
              </button>
            )}
            <div
              style={{
                fontSize: 12,
                color: "#4b5563",
                background: "#eef2ff",
                borderRadius: 9999,
                padding: "6px 12px",
              }}
            >
              {products.length} product
              {products.length === 1 ? "" : "s"}
            </div>
          </div>
        </section>

        {/* Categories + product cards */}
        {groupedCategories.length === 0 ? (
          <div
            style={{
              marginTop: 40,
              textAlign: "center",
              fontSize: 13,
              color: "#6b7280",
            }}
          >
            No products found. Ask an admin to add items from the admin
            dashboard.
          </div>
        ) : (
          groupedCategories.map(([categoryName, items]) => {
            const maxPreview = 4;
            const isSelected = selectedCategoryName === categoryName;

            const productsToShow =
              selectedCategoryName === ""
                ? items.slice(0, maxPreview) // home mode: only first 4
                : isSelected
                ? items // selected category: all
                : items.slice(0, maxPreview); // others: preview

            return (
              <section key={categoryName} style={{ marginBottom: 26 }}>
                <div
                  style={{
                    display: "flex",
                    alignItems: "baseline",
                    justifyContent: "space-between",
                    marginBottom: 10,
                    gap: 8,
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 8,
                    }}
                  >
                    <div
                      style={{
                        width: 22,
                        height: 22,
                        borderRadius: 9999,
                        background: "#e0f2fe",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      {/* Category icon */}
                      <svg
                        width="14"
                        height="14"
                        viewBox="0 0 24 24"
                        aria-hidden="true"
                      >
                        <rect
                          x="3"
                          y="4"
                          width="8"
                          height="7"
                          rx="1.5"
                          fill="#0ea5e9"
                        />
                        <rect
                          x="13"
                          y="4"
                          width="8"
                          height="7"
                          rx="1.5"
                          fill="#38bdf8"
                        />
                        <rect
                          x="3"
                          y="13"
                          width="8"
                          height="7"
                          rx="1.5"
                          fill="#38bdf8"
                        />
                        <rect
                          x="13"
                          y="13"
                          width="8"
                          height="7"
                          rx="1.5"
                          fill="#0ea5e9"
                        />
                      </svg>
                    </div>
                    <h2
                      style={{
                        margin: 0,
                        fontSize: 16,
                        fontWeight: 600,
                      }}
                    >
                      {categoryName}
                    </h2>
                  </div>

                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 10,
                      fontSize: 11,
                    }}
                  >
                    <span
                      style={{
                        color: "#9ca3af",
                      }}
                    >
                      {items.length} item{items.length === 1 ? "" : "s"}
                    </span>

                    {/* Explore more of this category */}
                    {items.length > maxPreview || !selectedCategoryName ? (
                      <button
                        type="button"
                        onClick={() => handleExploreCategory(categoryName)}
                        style={{
                          border: "none",
                          background: "transparent",
                          padding: 0,
                          display: "flex",
                          alignItems: "center",
                          gap: 4,
                          cursor: "pointer",
                          color: "#2563eb",
                          fontSize: 11,
                          fontWeight: 600,
                        }}
                      >
                        <span>Explore more {categoryName}</span>
                        <svg
                          width="13"
                          height="13"
                          viewBox="0 0 24 24"
                          aria-hidden="true"
                        >
                          <path
                            d="M9 5l7 7-7 7"
                            fill="none"
                            stroke="#2563eb"
                            strokeWidth="1.7"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      </button>
                    ) : null}
                  </div>
                </div>

                {/* grid of products */}
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns:
                      "repeat(auto-fit, minmax(200px, 1fr))",
                    gap: 12,
                  }}
                >
                  {productsToShow.map((p) => (
                    <ProductCard
                      key={p.id}
                      product={p}
                      onAddToCart={() => handleAddToCart(p)}
                    />
                  ))}
                </div>
              </section>
            );
          })
        )}
      </main>

      {/* Cart popup (slide-over) */}
      <CartPopup
        open={isCartOpen}
        items={cart}
        onClose={() => setIsCartOpen(false)}
        onChangeCart={handleCartChange}
        onProceedCheckout={() => {
          setIsCartOpen(false);
          nav("/checkout");
        }}
      />
    </div>
  );
}

function ProductCard({
  product,
  onAddToCart,
}: {
  product: Product;
  onAddToCart: () => void;
}) {
  const hasDiscount =
    typeof product.discountPercent === "number" &&
    product.discountPercent > 0;

  const discountedPrice = hasDiscount
    ? product.price - (product.price * (product.discountPercent ?? 0)) / 100
    : product.price;

  return (
    <article
      style={{
        borderRadius: 14,
        border: "1px solid #e5e7eb",
        background: "#ffffff",
        padding: 10,
        display: "flex",
        flexDirection: "column",
        gap: 8,
        boxShadow: "0 1px 2px rgba(15,23,42,0.06)",
        position: "relative",
      }}
    >
      {/* Image / thumbnail */}
      <div
        style={{
          position: "relative",
          borderRadius: 10,
          overflow: "hidden",
          background: "#f3f4f6",
          height: 130,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {product.imageUrl ? (
          <img
            src={product.imageUrl}
            alt={product.name}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              display: "block",
            }}
          />
        ) : (
          <span
            style={{
              fontSize: 32,
              fontWeight: 600,
              color: "#9ca3af",
            }}
          >
            {product.name.charAt(0).toUpperCase()}
          </span>
        )}

        {/* Discount badge */}
        {hasDiscount && (
          <div
            style={{
              position: "absolute",
              top: 8,
              left: 8,
              background:
                "linear-gradient(135deg,rgba(239,68,68,0.06),rgba(239,68,68,0.14))",
              borderRadius: 9999,
              padding: "3px 7px",
              display: "flex",
              alignItems: "center",
              gap: 4,
              border: "1px solid rgba(248,113,113,0.7)",
            }}
          >
            <svg
              width="12"
              height="12"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path
                d="M5 7.5 12 3l7 4.5v9L12 21l-7-4.5v-9z"
                fill="#ef4444"
              />
              <text
                x="12"
                y="15"
                textAnchor="middle"
                fontSize="9"
                fill="#ffffff"
                fontFamily="system-ui, sans-serif"
              >
                %
              </text>
            </svg>
            <span
              style={{
                fontSize: 11,
                fontWeight: 600,
                color: "#b91c1c",
              }}
            >
              -{product.discountPercent}% off
            </span>
          </div>
        )}

        {/* Cart button on card */}
        <button
          type="button"
          onClick={onAddToCart}
          title="Add to cart"
          style={{
            position: "absolute",
            bottom: 8,
            right: 8,
            width: 32,
            height: 32,
            borderRadius: 9999,
            border: "none",
            background: "#2563eb",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            cursor: "pointer",
            boxShadow: "0 1px 3px rgba(15,23,42,0.25)",
          }}
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path
              d="M4 6h2l2 11h10l2-8H8"
              fill="none"
              stroke="#ffffff"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M11 10h4"
              stroke="#ffffff"
              strokeWidth="1.7"
              strokeLinecap="round"
            />
          </svg>
        </button>
      </div>

      {/* Info */}
      <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
        <div
          style={{
            fontSize: 14,
            fontWeight: 600,
            color: "#111827",
          }}
        >
          {product.name}
        </div>
        <div
          style={{
            fontSize: 11,
            color: "#6b7280",
          }}
        >
          {product.category}
        </div>
        <div style={{ marginTop: 4 }}>
          {hasDiscount ? (
            <div
              style={{
                display: "flex",
                alignItems: "baseline",
                gap: 6,
              }}
            >
              <span
                style={{
                  fontSize: 14,
                  fontWeight: 700,
                  color: "#16a34a",
                }}
              >
                Rs. {discountedPrice.toFixed(2)}
              </span>
              <span
                style={{
                  fontSize: 11,
                  color: "#9ca3af",
                  textDecoration: "line-through",
                }}
              >
                Rs. {product.price.toFixed(2)}
              </span>
            </div>
          ) : (
            <span
              style={{
                fontSize: 14,
                fontWeight: 700,
                color: "#111827",
              }}
            >
              Rs. {product.price.toFixed(2)}
            </span>
          )}
        </div>
      </div>
    </article>
  );
}
