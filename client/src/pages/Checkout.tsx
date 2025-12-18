// src/pages/Checkout.tsx
import { useEffect, useMemo, useState, CSSProperties } from "react";
import { useNavigate } from "react-router-dom";

type CartItem = {
  productId: string;
  name: string;
  category: string;
  price: number;
  imageUrl?: string;
  discountPercent?: number;
  quantity: number;
};

const CART_STORAGE_KEY = "pharmacy_cart";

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

export default function Checkout() {
  const nav = useNavigate();

  const [cart, setCart] = useState<CartItem[]>([]);
  const [shippingMethod, setShippingMethod] = useState<"free" | "standard">(
    "free"
  );
  const [deliveryType, setDeliveryType] = useState<"ship" | "pickup">("ship");
  const [discountCode, setDiscountCode] = useState("");
  const [appliedCode, setAppliedCode] = useState<string | null>(null);
  const [discountValue, setDiscountValue] = useState(0);

  useEffect(() => {
    const items = loadCartFromStorage();
    setCart(items);
    // if cart empty, push back to home
    if (!items || items.length === 0) {
      // slight delay to avoid flicker
      setTimeout(() => nav("/home"), 0);
    }
  }, [nav]);

  // totals
  const { subtotal, originalTotal, totalSavingsFromProducts } = useMemo(() => {
    let sub = 0;
    let original = 0;

    for (const item of cart) {
      const base = item.price;
      const hasDiscount =
        typeof item.discountPercent === "number" && item.discountPercent > 0;
      const final = hasDiscount
        ? base - (base * (item.discountPercent ?? 0)) / 100
        : base;

      sub += final * item.quantity;
      original += base * item.quantity;
    }

    return {
      subtotal: sub,
      originalTotal: original,
      totalSavingsFromProducts: original - sub,
    };
  }, [cart]);

  // Apply extra discount by code (simple example)
  const handleApplyCode = () => {
    const trimmed = discountCode.trim().toUpperCase();
    if (!trimmed) {
      setAppliedCode(null);
      setDiscountValue(0);
      return;
    }

    // Example: SAVE10 gives 10% extra discount on subtotal
    if (trimmed === "SAVE10") {
      const value = subtotal * 0.1;
      setAppliedCode(trimmed);
      setDiscountValue(value);
    } else {
      // invalid code
      setAppliedCode("INVALID");
      setDiscountValue(0);
    }
  };

  const shippingCost =
    shippingMethod === "free"
      ? 0 // free delivery like screenshot
      : 400; // standard delivery

  const grandTotal = Math.max(subtotal - discountValue + shippingCost, 0);

  const totalSavings = totalSavingsFromProducts + discountValue;

  const handlePayNow = () => {
    // here you would call your backend / payment provider
    alert("Payment flow not connected yet. This is a demo checkout.");
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#f9fafb",
        color: "#111827",
        fontFamily:
          "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
      }}
    >
      {/* top mini header */}
      <header
        style={{
          padding: "14px 24px",
          borderBottom: "1px solid #e5e7eb",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <div
          style={{
            fontSize: 20,
            fontWeight: 700,
          }}
        >
          Checkout
        </div>
        <button
          type="button"
          onClick={() => nav("/home")}
          style={{
            border: "none",
            background: "transparent",
            fontSize: 13,
            color: "#4b5563",
            display: "flex",
            alignItems: "center",
            gap: 4,
            cursor: "pointer",
          }}
        >
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path
              d="M15 6 9 12l6 6"
              fill="none"
              stroke="#4b5563"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          Back to shopping
        </button>
      </header>

      {/* main two-column layout */}
      <main
        style={{
          maxWidth: 1180,
          margin: "24px auto 32px",
          padding: "0 16px",
        }}
      >
        <div
          style={{
            display: "flex",
            gap: 32,
            alignItems: "flex-start",
            flexWrap: "wrap",
          }}
        >
          {/* LEFT: delivery + payment form */}
          <div
            style={{
              flex: 1,
              minWidth: 320,
            }}
          >
            {/* Delivery */}
            <section
              style={{
                marginBottom: 24,
                paddingBottom: 20,
                borderBottom: "1px solid #e5e7eb",
              }}
            >
              <h2
                style={{
                  margin: 0,
                  marginBottom: 12,
                  fontSize: 18,
                  fontWeight: 600,
                }}
              >
                Delivery
              </h2>

              {/* Ship / pickup */}
              <div
                style={{
                  borderRadius: 8,
                  border: "1px solid #d1d5db",
                  overflow: "hidden",
                  marginBottom: 16,
                  background: "#ffffff",
                }}
              >
                {/* Ship */}
                <label
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    padding: "10px 12px",
                    borderBottom: "1px solid #e5e7eb",
                    cursor: "pointer",
                    background:
                      deliveryType === "ship" ? "#f9fafb" : "#ffffff",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <input
                      type="radio"
                      name="deliveryType"
                      checked={deliveryType === "ship"}
                      onChange={() => setDeliveryType("ship")}
                    />
                    <span style={{ fontSize: 14 }}>Ship</span>
                  </div>
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <path
                      d="M4 5h11l3 4h2"
                      fill="none"
                      stroke="#4b5563"
                      strokeWidth="1.7"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <circle cx="7" cy="18" r="1.5" fill="#4b5563" />
                    <circle cx="18" cy="18" r="1.5" fill="#4b5563" />
                  </svg>
                </label>

                {/* Pickup */}
                <label
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    padding: "10px 12px",
                    cursor: "pointer",
                    background:
                      deliveryType === "pickup" ? "#f9fafb" : "#ffffff",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <input
                      type="radio"
                      name="deliveryType"
                      checked={deliveryType === "pickup"}
                      onChange={() => setDeliveryType("pickup")}
                    />
                    <span style={{ fontSize: 14 }}>Pick up</span>
                  </div>
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <path
                      d="M4 10V6l8-3 8 3v4"
                      fill="none"
                      stroke="#4b5563"
                      strokeWidth="1.7"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M6 10h12v8H6z"
                      fill="none"
                      stroke="#4b5563"
                      strokeWidth="1.7"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </label>
              </div>

              {/* Address / contact */}
              <div style={{ marginBottom: 16 }}>
                <label style={labelStyle}>Country/Region</label>
                <div
                  style={{
                    ...inputStyle,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                  }}
                >
                  <span>Sri Lanka</span>
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <path
                      d="M6 9l6 6 6-6"
                      fill="none"
                      stroke="#6b7280"
                      strokeWidth="1.7"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
              </div>

              <div
                style={{
                  display: "flex",
                  gap: 12,
                  marginBottom: 10,
                }}
              >
                <div style={{ flex: 1 }}>
                  <label style={labelStyle}>First name (optional)</label>
                  <input style={inputStyle} />
                </div>
                <div style={{ flex: 1 }}>
                  <label style={labelStyle}>Last name</label>
                  <input style={inputStyle} />
                </div>
              </div>

              <div style={{ marginBottom: 10 }}>
                <label style={labelStyle}>Address</label>
                <input style={inputStyle} />
              </div>

              <div style={{ marginBottom: 10 }}>
                <label style={labelStyle}>
                  Apartment, suite, etc. (optional)
                </label>
                <input style={inputStyle} />
              </div>

              <div
                style={{
                  display: "flex",
                  gap: 12,
                  marginBottom: 10,
                }}
              >
                <div style={{ flex: 1 }}>
                  <label style={labelStyle}>City</label>
                  <input style={inputStyle} />
                </div>
                <div style={{ flex: 1 }}>
                  <label style={labelStyle}>Postal code (optional)</label>
                  <input style={inputStyle} />
                </div>
              </div>

              <div style={{ marginBottom: 8 }}>
                <label style={labelStyle}>Phone</label>
                <input style={inputStyle} />
              </div>

              <label
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                  fontSize: 12,
                  color: "#4b5563",
                  marginTop: 4,
                }}
              >
                <input type="checkbox" />
                Save this information for next time
              </label>
            </section>

            {/* Shipping method */}
            <section
              style={{
                marginBottom: 24,
                paddingBottom: 20,
                borderBottom: "1px solid #e5e7eb",
              }}
            >
              <h3
                style={{
                  margin: 0,
                  marginBottom: 10,
                  fontSize: 16,
                  fontWeight: 600,
                }}
              >
                Shipping method
              </h3>

              <div
                style={{
                  borderRadius: 8,
                  border: "1px solid #d1d5db",
                  overflow: "hidden",
                  background: "#ffffff",
                  fontSize: 13,
                }}
              >
                {/* Free delivery */}
                <label
                  style={{
                    padding: "10px 12px",
                    borderBottom: "1px solid #e5e7eb",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    cursor: "pointer",
                    background:
                      shippingMethod === "free" ? "#f9fafb" : "#ffffff",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 8,
                    }}
                  >
                    <input
                      type="radio"
                      name="shippingMethod"
                      checked={shippingMethod === "free"}
                      onChange={() => setShippingMethod("free")}
                    />
                    <span>
                      Free Delivery (For orders above LKR 10,000/-)
                    </span>
                  </div>
                  <span style={{ fontWeight: 600 }}>FREE</span>
                </label>

                {/* Standard delivery */}
                <label
                  style={{
                    padding: "10px 12px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    cursor: "pointer",
                    background:
                      shippingMethod === "standard" ? "#f9fafb" : "#ffffff",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 8,
                    }}
                  >
                    <input
                      type="radio"
                      name="shippingMethod"
                      checked={shippingMethod === "standard"}
                      onChange={() => setShippingMethod("standard")}
                    />
                    <span>Standard Delivery</span>
                  </div>
                  <span style={{ fontWeight: 600 }}>Rs 400.00</span>
                </label>
              </div>
            </section>

            {/* Payment */}
            <section
              style={{
                marginBottom: 24,
                paddingBottom: 20,
                borderBottom: "1px solid #e5e7eb",
              }}
            >
              <h3
                style={{
                  margin: 0,
                  marginBottom: 4,
                  fontSize: 16,
                  fontWeight: 600,
                }}
              >
                Payment
              </h3>
              <p
                style={{
                  margin: 0,
                  marginBottom: 10,
                  fontSize: 12,
                  color: "#6b7280",
                }}
              >
                All transactions are secure and encrypted.
              </p>

              <div
                style={{
                  borderRadius: 8,
                  border: "1px solid #d1d5db",
                  overflow: "hidden",
                  background: "#ffffff",
                  fontSize: 13,
                }}
              >
                {/* Option 1 */}
                <PaymentOption
                  title="Mintpay | Shop now. Pay later."
                  description="After clicking “Pay now”, you will be redirected to Mintpay to complete your purchase securely."
                  active
                  badges={["VISA", "MasterCard"]}
                />

                <PaymentOption
                  title="WEBXPAY"
                  badges={["VISA", "AMEX", "+4"]}
                />
                <PaymentOption
                  title="Koko: Buy Now Pay Later"
                  badges={["VISA", "MasterCard"]}
                />
                <PaymentOption title="Cash on Delivery (COD)" />
              </div>
            </section>

            {/* Billing address */}
            <section style={{ marginBottom: 30 }}>
              <h3
                style={{
                  margin: 0,
                  marginBottom: 10,
                  fontSize: 16,
                  fontWeight: 600,
                }}
              >
                Billing address
              </h3>

              <div
                style={{
                  borderRadius: 8,
                  border: "1px solid #d1d5db",
                  overflow: "hidden",
                  background: "#ffffff",
                  fontSize: 13,
                  marginBottom: 16,
                }}
              >
                <label
                  style={{
                    padding: "10px 12px",
                    borderBottom: "1px solid #e5e7eb",
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                    cursor: "pointer",
                    background: "#f9fafb",
                  }}
                >
                  <input type="radio" name="billing" defaultChecked />
                  <span>Same as shipping address</span>
                </label>
                <label
                  style={{
                    padding: "10px 12px",
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                    cursor: "pointer",
                  }}
                >
                  <input type="radio" name="billing" />
                  <span>Use a different billing address</span>
                </label>
              </div>

              <button
                type="button"
                onClick={handlePayNow}
                style={{
                  width: "100%",
                  padding: "12px 16px",
                  borderRadius: 8,
                  border: "none",
                  background: "#111827",
                  color: "#ffffff",
                  fontSize: 15,
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                Pay now
              </button>
            </section>

            <footer
              style={{
                fontSize: 11,
                color: "#6b7280",
                display: "flex",
                gap: 16,
                flexWrap: "wrap",
              }}
            >
              <button
                type="button"
                style={footerLinkStyle}
              >
                Refund policy
              </button>
              <button
                type="button"
                style={footerLinkStyle}
              >
                Privacy policy
              </button>
              <button
                type="button"
                style={footerLinkStyle}
              >
                Terms of service
              </button>
            </footer>
          </div>

          {/* RIGHT: order summary */}
          <aside
            style={{
              width: 340,
              maxWidth: "100%",
              background: "#f3f4f6",
              borderRadius: 8,
              padding: 14,
              border: "1px solid #e5e7eb",
            }}
          >
            {/* Items list */}
            <div
              style={{
                marginBottom: 12,
                maxHeight: 260,
                overflow: "auto",
              }}
            >
              {cart.map((item) => (
                <div
                  key={item.productId}
                  style={{
                    display: "grid",
                    gridTemplateColumns: "64px 1fr",
                    gap: 10,
                    marginBottom: 8,
                  }}
                >
                  {/* Thumbnail with qty badge */}
                  <div
                    style={{
                      position: "relative",
                      width: 64,
                      height: 64,
                      borderRadius: 8,
                      overflow: "hidden",
                      background: "#e5e7eb",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    {item.imageUrl ? (
                      <img
                        src={item.imageUrl}
                        alt={item.name}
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
                          fontSize: 24,
                          fontWeight: 600,
                          color: "#9ca3af",
                        }}
                      >
                        {item.name.charAt(0).toUpperCase()}
                      </span>
                    )}

                    <div
                      style={{
                        position: "absolute",
                        top: -6,
                        right: -4,
                        background: "#111827",
                        borderRadius: 9999,
                        padding: "2px 7px",
                        fontSize: 11,
                        color: "#ffffff",
                        fontWeight: 600,
                      }}
                    >
                      {item.quantity}
                    </div>
                  </div>

                  {/* Name + price */}
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      gap: 8,
                      alignItems: "center",
                    }}
                  >
                    <div>
                      <div
                        style={{
                          fontSize: 13,
                          fontWeight: 500,
                          marginBottom: 2,
                        }}
                      >
                        {item.name}
                      </div>
                      <div
                        style={{
                          fontSize: 11,
                          color: "#6b7280",
                        }}
                      >
                        {item.category}
                      </div>
                    </div>

                    <div style={{ textAlign: "right", fontSize: 13 }}>
                      <ItemPrice item={item} />
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Discount code */}
            <div
              style={{
                marginBottom: 12,
              }}
            >
              <div
                style={{
                  display: "flex",
                  gap: 8,
                }}
              >
                <input
                  value={discountCode}
                  onChange={(e) => setDiscountCode(e.target.value)}
                  placeholder="Discount code or gift card"
                  style={{
                    ...inputStyle,
                    fontSize: 13,
                    flex: 1,
                  }}
                />
                <button
                  type="button"
                  onClick={handleApplyCode}
                  style={{
                    padding: "8px 12px",
                    borderRadius: 6,
                    border: "none",
                    background: "#e5e7eb",
                    fontSize: 13,
                    cursor: "pointer",
                  }}
                >
                  Apply
                </button>
              </div>
              {appliedCode === "INVALID" && (
                <div
                  style={{
                    marginTop: 4,
                    fontSize: 11,
                    color: "#b91c1c",
                  }}
                >
                  Code is not valid.
                </div>
              )}
              {appliedCode && appliedCode !== "INVALID" && (
                <div
                  style={{
                    marginTop: 4,
                    fontSize: 11,
                    color: "#16a34a",
                  }}
                >
                  Code {appliedCode} applied. You saved Rs{" "}
                  {discountValue.toFixed(2)}.
                </div>
              )}
            </div>

            {/* Summary lines */}
            <div
              style={{
                fontSize: 13,
                marginBottom: 6,
                display: "flex",
                justifyContent: "space-between",
              }}
            >
              <span>Subtotal · {cart.length} items</span>
              <span>Rs {subtotal.toFixed(2)}</span>
            </div>

            <div
              style={{
                fontSize: 13,
                marginBottom: 10,
                display: "flex",
                justifyContent: "space-between",
              }}
            >
              <span>Shipping</span>
              <span>
                {shippingCost === 0
                  ? "FREE"
                  : `Rs ${shippingCost.toFixed(2)}`}
              </span>
            </div>

            <div
              style={{
                borderTop: "1px solid #e5e7eb",
                paddingTop: 10,
                marginTop: 6,
                display: "flex",
                justifyContent: "space-between",
                alignItems: "baseline",
              }}
            >
              <div>
                <div
                  style={{
                    fontSize: 12,
                    color: "#6b7280",
                  }}
                >
                  Total
                </div>
                <div
                  style={{
                    fontSize: 11,
                    color: "#9ca3af",
                  }}
                >
                  LKR
                </div>
              </div>
              <div
                style={{
                  fontSize: 20,
                  fontWeight: 700,
                }}
              >
                Rs {grandTotal.toFixed(2)}
              </div>
            </div>

            <div
              style={{
                marginTop: 6,
                fontSize: 12,
                color: "#16a34a",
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
                <path
                  d="M5 12h6l2-3 3 6 3-9"
                  fill="none"
                  stroke="#16a34a"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <span>
                TOTAL SAVINGS Rs {totalSavings.toFixed(2)}
              </span>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}

/* small helpers */

const labelStyle: CSSProperties = {
  display: "block",
  marginBottom: 4,
  fontSize: 12,
  color: "#4b5563",
};

const inputStyle: CSSProperties = {
  width: "100%",
  padding: "8px 10px",
  borderRadius: 6,
  border: "1px solid #d1d5db",
  fontSize: 14,
  outline: "none",
  boxSizing: "border-box",
  background: "#ffffff",
};

const footerLinkStyle: CSSProperties = {
  border: "none",
  background: "transparent",
  padding: 0,
  fontSize: 11,
  color: "#6b7280",
  textDecoration: "underline",
  cursor: "pointer",
};

function PaymentOption({
  title,
  description,
  badges,
  active,
}: {
  title: string;
  description?: string;
  badges?: string[];
  active?: boolean;
}) {
  return (
    <div
      style={{
        borderBottom: "1px solid #e5e7eb",
        background: active ? "#f9fafb" : "#ffffff",
      }}
    >
      <div
        style={{
          padding: "10px 12px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
          }}
        >
          <input type="radio" name="payment" defaultChecked={active} />
          <span style={{ fontSize: 13 }}>{title}</span>
        </div>
        {badges && (
          <div
            style={{
              display: "flex",
              gap: 4,
              fontSize: 10,
            }}
          >
            {badges.map((b) => (
              <span
                key={b}
                style={{
                  borderRadius: 9999,
                  border: "1px solid #d1d5db",
                  padding: "2px 6px",
                  background: "#ffffff",
                }}
              >
                {b}
              </span>
            ))}
          </div>
        )}
      </div>
      {description && (
        <div
          style={{
            padding: "12px 12px 14px",
            fontSize: 12,
            color: "#4b5563",
            borderTop: "1px solid #e5e7eb",
          }}
        >
          {description}
        </div>
      )}
    </div>
  );
}

function ItemPrice({ item }: { item: CartItem }) {
  const hasDiscount =
    typeof item.discountPercent === "number" &&
    item.discountPercent > 0;

  const base = item.price;
  const final = hasDiscount
    ? base - (base * (item.discountPercent ?? 0)) / 100
    : base;

  if (!hasDiscount) {
    return (
      <span>Rs {final.toFixed(2)}</span>
    );
  }

  return (
    <div style={{ textAlign: "right" }}>
      <div
        style={{
          fontSize: 13,
          fontWeight: 600,
        }}
      >
        Rs {final.toFixed(2)}
      </div>
      <div
        style={{
          fontSize: 11,
          color: "#9ca3af",
          textDecoration: "line-through",
        }}
      >
        Rs {base.toFixed(2)}
      </div>
    </div>
  );
}
