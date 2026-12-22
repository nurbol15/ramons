import { useState, useEffect } from "react";
import { X, ShoppingBag, Plus, Minus, ShieldCheck } from "lucide-react";
import { formatPrice } from "../data/initialProducts";

export default function ProductDetailModal({
  product,
  lang,
  t,
  cart = [],
  onClose,
  onAddToCart,
  onUpdateQty,
}) {
  const [selectedSize, setSelectedSize] = useState("");
  const [selectedColorIdx, setSelectedColorIdx] = useState(0);
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    if (product) {
      setSelectedSize(product.sizes?.[0] || "");
      setSelectedColorIdx(0);
      setImgError(false);
    }
  }, [product]);

  if (!product) return null;

  const name = lang === "ru" ? product.nameRu || product.nameUz : product.nameUz;
  const desc = lang === "ru" ? product.descRu || product.descUz : product.descUz;
  const activeColor = product.colors?.[selectedColorIdx] || {
    hex: "#161618",
    uz: "Qora",
    ru: "Чёрный",
  };
  const colorLabel = lang === "ru" ? activeColor.ru || activeColor.uz : activeColor.uz;

  const cartKey = `${product.id}__${selectedSize}__${activeColor.hex}`;
  const cartItem = cart.find((item) => item.key === cartKey);

  const handleAdd = () => {
    onAddToCart({
      product,
      size: selectedSize,
      color: activeColor,
    });
  };

  return (
    <div className="overlay" onClick={onClose} role="dialog" aria-modal="true">
      <div className="detail-modal-card" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          className="modal-close"
          onClick={onClose}
          aria-label={t.product.close}
        >
          <X size={16} />
        </button>

        <div className="detail-modal-grid">
          <div className="detail-modal-img-wrap">
            {!imgError && product.image ? (
              <img
                src={product.image}
                alt={name}
                onError={() => setImgError(true)}
              />
            ) : (
              <div
                style={{
                  width: "100%",
                  height: "100%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  padding: 24,
                  textAlign: "center",
                  fontFamily: "var(--font-serif)",
                  fontSize: "1.6rem",
                  color: "var(--text-muted)",
                }}
              >
                {name}
              </div>
            )}
          </div>

          <div className="detail-modal-body">
            <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
              <span
                style={{
                  padding: "4px 10px",
                  borderRadius: 999,
                  background: "var(--bg-subtle)",
                  border: "1px solid var(--border)",
                  fontSize: "0.72rem",
                  fontWeight: 700,
                  letterSpacing: "0.06em",
                  textTransform: "uppercase",
                }}
              >
                {product.category === "kiyim"
                  ? t.product.categoryClothing
                  : t.product.categoryFootwear}
              </span>
              <span
                style={{
                  fontSize: "0.75rem",
                  fontWeight: 600,
                  color: "var(--success)",
                }}
              >
                • {t.product.inStock}
              </span>
            </div>

            <h2
              style={{
                fontFamily: "var(--font-serif)",
                fontSize: "2rem",
                fontWeight: 600,
                lineHeight: 1.15,
                margin: "12px 0 8px",
              }}
            >
              {name}
            </h2>

            <div
              style={{
                fontSize: "1.35rem",
                fontWeight: 700,
                color: "var(--accent)",
                marginBottom: 16,
              }}
            >
              {formatPrice(product.price)} {t.product.currency}
            </div>

            <div
              style={{
                padding: "12px 14px",
                borderRadius: "var(--radius-sm)",
                background: "var(--bg-subtle)",
                border: "1px solid var(--border)",
                marginBottom: 18,
              }}
            >
              <div
                style={{
                  fontSize: "0.72rem",
                  fontWeight: 700,
                  letterSpacing: "0.1em",
                  textTransform: "uppercase",
                  color: "var(--text-muted)",
                  marginBottom: 4,
                }}
              >
                {t.product.detailsTitle}
              </div>
              <p style={{ margin: 0, fontSize: "0.88rem", lineHeight: 1.55, color: "var(--text)" }}>
                {desc || t.product.qualityNote}
              </p>
            </div>

            {product.sizes && product.sizes.length > 0 && (
              <div className="selector-group" style={{ marginBottom: 14 }}>
                <div className="selector-label">
                  <span>{t.product.size}:</span>
                  <span style={{ color: "var(--text)" }}>{selectedSize}</span>
                </div>
                <div className="size-row">
                  {product.sizes.map((sz) => (
                    <button
                      key={sz}
                      type="button"
                      className={`size-pill ${selectedSize === sz ? "active" : ""}`}
                      onClick={() => setSelectedSize(sz)}
                    >
                      {sz}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {product.colors && product.colors.length > 0 && (
              <div className="selector-group" style={{ marginBottom: 20 }}>
                <div className="selector-label">
                  <span>{t.product.color}:</span>
                  <span style={{ color: "var(--text)" }}>{colorLabel}</span>
                </div>
                <div className="color-row">
                  {product.colors.map((c, idx) => (
                    <button
                      key={`${c.hex}-${idx}`}
                      type="button"
                      className={`color-swatch ${selectedColorIdx === idx ? "active" : ""}`}
                      style={{ backgroundColor: c.hex, width: 26, height: 26 }}
                      title={lang === "ru" ? c.ru || c.uz : c.uz}
                      aria-label={lang === "ru" ? c.ru || c.uz : c.uz}
                      onClick={() => setSelectedColorIdx(idx)}
                    />
                  ))}
                </div>
              </div>
            )}

            {cartItem && cartItem.qty > 0 ? (
              <div className="qty-stepper" style={{ height: 46 }}>
                <button
                  type="button"
                  className="qty-step-btn"
                  onClick={() => onUpdateQty(cartKey, cartItem.qty - 1)}
                  aria-label="Decrease"
                >
                  <Minus size={18} />
                </button>
                <span className="qty-step-val" style={{ fontSize: "1.05rem" }}>
                  {cartItem.qty}
                </span>
                <button
                  type="button"
                  className="qty-step-btn"
                  onClick={() => onUpdateQty(cartKey, cartItem.qty + 1)}
                  aria-label="Increase"
                >
                  <Plus size={18} />
                </button>
              </div>
            ) : (
              <button
                type="button"
                className="add-cart-btn"
                style={{ padding: "13px 18px", fontSize: "0.92rem" }}
                onClick={handleAdd}
              >
                <ShoppingBag size={17} />
                <span>{t.product.addToCart}</span>
              </button>
            )}

            <div
              style={{
                marginTop: 14,
                display: "flex",
                alignItems: "center",
                gap: 6,
                fontSize: "0.76rem",
                color: "var(--text-muted)",
              }}
            >
              <ShieldCheck size={14} style={{ color: "var(--accent)" }} />
              <span>{t.product.qualityNote}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
