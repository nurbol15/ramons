import { useState } from "react";
import { X, Trash2, ShoppingBag, Plus, Minus, CheckCircle2 } from "lucide-react";
import { formatPrice } from "../data/initialProducts";

export default function CartDrawer({
  isOpen,
  onClose,
  items,
  onUpdateQty,
  onRemove,
  onClear,
  onPlaceOrder,
  lang,
  t,
}) {
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [error, setError] = useState("");
  const [ordered, setOrdered] = useState(false);

  if (!isOpen) return null;

  const total = items.reduce((sum, item) => sum + item.product.price * item.qty, 0);

  const handleCheckout = (e) => {
    e.preventDefault();
    setError("");

    if (!customerName.trim() || !customerPhone.trim()) {
      setError(t.cart.errCustomerInfo);
      return;
    }

    onPlaceOrder({
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      items,
      total,
    });

    setCustomerName("");
    setCustomerPhone("");
    setOrdered(true);
    setTimeout(() => {
      setOrdered(false);
    }, 5000);
  };

  return (
    <div className="drawer-overlay" onClick={onClose} role="dialog" aria-modal="true">
      <div className="drawer-panel" onClick={(e) => e.stopPropagation()}>
        <div className="drawer-header">
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <ShoppingBag size={18} />
            <h2 style={{ margin: 0, fontFamily: "var(--font-serif)", fontSize: "1.5rem" }}>
              {t.cart.title}
            </h2>
          </div>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            aria-label="Close"
            style={{ width: 34, height: 34, padding: 0 }}
          >
            <X size={16} />
          </button>
        </div>

        <div className="drawer-body">
          {ordered && (
            <div className="alert-success" style={{ display: "flex", gap: "10px", alignItems: "flex-start" }}>
              <CheckCircle2 size={18} style={{ flexShrink: 0, marginTop: 2 }} />
              <span>{t.cart.orderSuccess}</span>
            </div>
          )}

          {items.length === 0 ? (
            <div
              style={{
                flex: 1,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                textAlign: "center",
                color: "var(--text-muted)",
                padding: "40px 16px",
              }}
            >
              <ShoppingBag size={36} strokeWidth={1.3} style={{ marginBottom: 12, opacity: 0.5 }} />
              <div style={{ fontWeight: 600, color: "var(--text)", marginBottom: 6 }}>
                {t.cart.empty}
              </div>
              <div style={{ fontSize: "0.84rem" }}>{t.cart.emptyHint}</div>
            </div>
          ) : (
            items.map((item) => {
              const name =
                lang === "ru"
                  ? item.product.nameRu || item.product.nameUz
                  : item.product.nameUz;
              const colorName =
                lang === "ru"
                  ? item.color.ru || item.color.uz
                  : item.color.uz;
              return (
                <div key={item.key} className="cart-item">
                  <img src={item.product.image} alt={name} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 600, fontSize: "0.92rem" }}>{name}</div>
                    <div
                      style={{
                        fontSize: "0.78rem",
                        color: "var(--text-muted)",
                        marginTop: 4,
                        display: "flex",
                        alignItems: "center",
                        gap: "8px",
                        flexWrap: "wrap",
                      }}
                    >
                      <span>
                        {t.cart.sizeLabel}: <strong>{item.size}</strong>
                      </span>
                      <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
                        {t.cart.colorLabel}:
                        <span
                          style={{
                            width: 10,
                            height: 10,
                            borderRadius: "50%",
                            background: item.color.hex,
                            display: "inline-block",
                            border: "1px solid rgba(128,128,128,0.4)",
                          }}
                        />
                        <strong>{colorName}</strong>
                      </span>
                    </div>
                    <div
                      style={{
                        marginTop: 8,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                      }}
                    >
                      <span style={{ fontWeight: 700, color: "var(--accent)", fontSize: "0.9rem" }}>
                        {formatPrice(item.product.price * item.qty)} {t.product.currency}
                      </span>
                      <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                        <button
                          type="button"
                          className="size-pill"
                          onClick={() => onUpdateQty(item.key, item.qty - 1)}
                          aria-label="Decrease"
                        >
                          <Minus size={12} />
                        </button>
                        <span style={{ fontSize: "0.85rem", fontWeight: 600, minWidth: 18, textAlign: "center" }}>
                          {item.qty}
                        </span>
                        <button
                          type="button"
                          className="size-pill"
                          onClick={() => onUpdateQty(item.key, item.qty + 1)}
                          aria-label="Increase"
                        >
                          <Plus size={12} />
                        </button>
                        <button
                          type="button"
                          className="size-pill"
                          style={{ color: "var(--danger)", borderColor: "transparent" }}
                          onClick={() => onRemove(item.key)}
                          aria-label="Remove"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {items.length > 0 && (
          <form className="drawer-footer" onSubmit={handleCheckout}>
            {error && <div className="alert-error" style={{ marginBottom: 12 }}>{error}</div>}

            <div className="form-group" style={{ marginBottom: 10 }}>
              <label className="form-label">{t.cart.customerName}</label>
              <input
                type="text"
                className="form-input"
                placeholder={t.cart.customerNamePlaceholder}
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                style={{ padding: "8px 12px", fontSize: "0.86rem" }}
              />
            </div>

            <div className="form-group" style={{ marginBottom: 14 }}>
              <label className="form-label">{t.cart.customerPhone}</label>
              <input
                type="tel"
                className="form-input"
                placeholder={t.cart.customerPhonePlaceholder}
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                style={{ padding: "8px 12px", fontSize: "0.86rem" }}
              />
            </div>

            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: 14,
              }}
            >
              <span style={{ color: "var(--text-muted)", fontWeight: 600 }}>{t.cart.total}:</span>
              <span style={{ fontSize: "1.25rem", fontWeight: 700 }}>
                {formatPrice(total)} {t.product.currency}
              </span>
            </div>
            <div style={{ display: "flex", gap: 10 }}>
              <button type="button" className="btn-secondary" onClick={onClear}>
                {t.cart.clear}
              </button>
              <button
                type="submit"
                className="btn-primary"
                style={{ flex: 1 }}
              >
                {t.cart.checkout}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
