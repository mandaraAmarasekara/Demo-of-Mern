// src/components/CartPopup.tsx
import React from "react";

export type CartItem = {
  productId: string;
  name: string;
  category: string;
  price: number;
  imageUrl?: string;
  discountPercent?: number;
  quantity: number;
};

type CartPopupProps = {
  open: boolean;
  items: CartItem[];
  onClose: () => void;
  onChangeCart: (next: CartItem[]) => void;
  onProceedCheckout: () => void;
};

export function CartPopup({
  open,
  items,
  onClose,
  onChangeCart,
  onProceedCheckout,
}: CartPopupProps) {
  if (!open) return null;

  const computeItemTotal = (item: CartItem): number => {
    const hasDiscount =
      typeof item.discountPercent === "number" && item.discountPercent > 0;
    const base = item.price;
    const final = hasDiscount
      ? base - (base * (item.discountPercent ?? 0)) / 100
      : base;
    return final * item.quantity;
  };

  const subtotal = items.reduce((sum, item) => sum + computeItemTotal(item), 0);

  const handleQtyChange = (productId: string, delta: number) => {
    const next = items
      .map((item) =>
        item.productId === productId
          ? { ...item, quantity: item.quantity + delta }
          : item
      )
      .filter((item) => item.quantity > 0);
    onChangeCart(next);
  };

  const handleRemove = (productId: string) => {
    const next = items.filter((item) => item.productId !== productId);
    onChangeCart(next);
  };

  const handleClear = () => {
    onChangeCart([]);
  };

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 40,
        display: "flex",
        justifyContent: "flex-end",
      }}
    >
      {/* Overlay */}
      <div
        onClick={onClose}
        style={{
          position: "absolute",
          inset: 0,
          background: "rgba(15,23,42,0.35)",
        }}
      />

      {/* Slide-over panel */}
      <div
        style={{
          position: "relative",
          width: "100%",
          maxWidth: 420,
          height: "100%",
          background: "#ffffff",
          boxShadow: "-4px 0 16px rgba(15,23,42,0.25)",
          display: "flex",
          flexDirection: "column",
          animation: "slideInCart 0.25s ease-out",
        }}
      >
        {/* Header */}
        <div
          style={{
            padding: "14px 16px",
            borderBottom: "1px solid #e5e7eb",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 8,
          }}
        >
          <div>
            <div
              style={{
                fontSize: 16,
                fontWeight: 700,
              }}
            >
              Your cart
            </div>
            <div
              style={{
                fontSize: 11,
                color: "#6b7280",
                marginTop: 2,
              }}
            >
              {items.length === 0
                ? "No items added yet."
                : `${items.length} item${
                    items.length === 1 ? "" : "s"
                  } in your cart`}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            style={{
              borderRadius: 9999,
              border: "1px solid #e5e7eb",
              width: 30,
              height: 30,
              background: "#f9fafb",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path
                d="M6 6l12 12M18 6 6 18"
                stroke="#4b5563"
                strokeWidth="1.7"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </div>

        {/* Items list */}
        <div
          style={{
            flex: 1,
            overflow: "auto",
            padding: "10px 14px 14px",
          }}
        >
          {items.length === 0 ? (
            <div
              style={{
                marginTop: 40,
                textAlign: "center",
                fontSize: 13,
                color: "#6b7280",
              }}
            >
              Your cart is empty. Add products from the home page to see them
              here.
            </div>
          ) : (
            items.map((item) => {
              const hasDiscount =
                typeof item.discountPercent === "number" &&
                item.discountPercent > 0;
              const base = item.price;
              const final = hasDiscount
                ? base -
                  (base * (item.discountPercent ?? 0)) / 100
                : base;

              return (
                <div
                  key={item.productId}
                  style={{
                    display: "grid",
                    gridTemplateColumns: "64px 1fr",
                    gap: 10,
                    padding: "10px 8px",
                    borderRadius: 10,
                    border: "1px solid #e5e7eb",
                    marginBottom: 8,
                    background: "#f9fafb",
                  }}
                >
                  {/* Thumbnail */}
                  <div
                    style={{
                      borderRadius: 8,
                      overflow: "hidden",
                      background: "#e5e7eb",
                      height: 64,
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
                  </div>

                  {/* Info + controls */}
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: 4,
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        gap: 8,
                      }}
                    >
                      <div>
                        <div
                          style={{
                            fontSize: 13,
                            fontWeight: 600,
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
                      <button
                        type="button"
                        onClick={() => handleRemove(item.productId)}
                        style={{
                          border: "none",
                          background: "transparent",
                          padding: 0,
                          cursor: "pointer",
                        }}
                        title="Remove"
                      >
                        <svg
                          width="13"
                          height="13"
                          viewBox="0 0 24 24"
                          aria-hidden="true"
                        >
                          <path
                            d="M6 6l12 12M18 6 6 18"
                            stroke="#9ca3af"
                            strokeWidth="1.7"
                            strokeLinecap="round"
                          />
                        </svg>
                      </button>
                    </div>

                    {/* Price + qty row */}
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        gap: 8,
                        marginTop: 4,
                      }}
                    >
                      <div>
                        {hasDiscount ? (
                          <div
                            style={{
                              display: "flex",
                              flexDirection: "column",
                            }}
                          >
                            <span
                              style={{
                                fontSize: 13,
                                fontWeight: 700,
                                color: "#16a34a",
                              }}
                            >
                              Rs. {final.toFixed(2)}
                            </span>
                            <span
                              style={{
                                fontSize: 11,
                                color: "#9ca3af",
                                textDecoration: "line-through",
                              }}
                            >
                              Rs. {item.price.toFixed(2)}
                            </span>
                          </div>
                        ) : (
                          <span
                            style={{
                              fontSize: 13,
                              fontWeight: 700,
                            }}
                          >
                            Rs. {item.price.toFixed(2)}
                          </span>
                        )}
                      </div>

                      {/* Qty controls */}
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 6,
                        }}
                      >
                        <button
                          type="button"
                          onClick={() => handleQtyChange(item.productId, -1)}
                          style={{
                            width: 22,
                            height: 22,
                            borderRadius: 9999,
                            border: "1px solid #d1d5db",
                            background: "#ffffff",
                            cursor: "pointer",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            fontSize: 14,
                            lineHeight: 0,
                          }}
                        >
                          −
                        </button>
                        <span
                          style={{
                            minWidth: 18,
                            textAlign: "center",
                            fontSize: 12,
                          }}
                        >
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleQtyChange(item.productId, 1)}
                          style={{
                            width: 22,
                            height: 22,
                            borderRadius: 9999,
                            border: "1px solid #2563eb",
                            background: "#2563eb",
                            color: "#ffffff",
                            cursor: "pointer",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            fontSize: 14,
                            lineHeight: 0,
                          }}
                        >
                          +
                        </button>
                      </div>
                    </div>

                    {/* Line total */}
                    <div
                      style={{
                        textAlign: "right",
                        fontSize: 11,
                        color: "#4b5563",
                        marginTop: 2,
                      }}
                    >
                      Line total:{" "}
                      <strong>
                        Rs. {computeItemTotal(item).toFixed(2)}
                      </strong>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer summary */}
        <div
          style={{
            padding: "12px 16px 14px",
            borderTop: "1px solid #e5e7eb",
            background: "#ffffff",
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              marginBottom: 8,
              fontSize: 13,
            }}
          >
            <span style={{ color: "#6b7280" }}>Subtotal</span>
            <span style={{ fontWeight: 700 }}>
              Rs. {subtotal.toFixed(2)}
            </span>
          </div>

          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              gap: 8,
              marginTop: 8,
            }}
          >
            <button
              type="button"
              onClick={handleClear}
              disabled={items.length === 0}
              style={{
                flex: 1,
                padding: "7px 10px",
                borderRadius: 8,
                border: "1px solid #e5e7eb",
                background: "#ffffff",
                fontSize: 13,
                cursor: items.length === 0 ? "default" : "pointer",
                color: "#6b7280",
              }}
            >
              Clear cart
            </button>
            <button
              type="button"
              disabled={items.length === 0}
              onClick={items.length === 0 ? undefined : onProceedCheckout}
              style={{
                flex: 1.4,
                padding: "7px 10px",
                borderRadius: 8,
                border: "none",
                background:
                  items.length === 0
                    ? "#9ca3af"
                    : "linear-gradient(135deg,#2563eb,#1d4ed8)",
                color: "#ffffff",
                fontSize: 13,
                fontWeight: 600,
                cursor: items.length === 0 ? "default" : "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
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
                  d="M5 12h14M12 5l7 7-7 7"
                  fill="none"
                  stroke="#ffffff"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <span>Proceed to checkout</span>
            </button>
          </div>

          <div
            style={{
              marginTop: 6,
              fontSize: 10,
              color: "#9ca3af",
              textAlign: "right",
            }}
          >
            Taxes & delivery will be calculated at checkout.
          </div>
        </div>
      </div>
    </div>
  );
}
