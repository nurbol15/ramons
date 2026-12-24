import { useState } from "react";
import { ShoppingBag, Plus, Minus } from "lucide-react";
import { formatPrice } from "../data/initialProducts";

export default function ProductCard({
  product,
  lang,
  t,
  cart = [],
  onAddToCart,
  onUpdateQty,
  onOpenDetail,
}) {
  const [selectedSize, setSelectedSize] = useState(product.sizes?.[0] || "");
  const [selectedColorIdx, setSelectedColorIdx] = useState(0);
  const [imgError, setImgError] = useState(false);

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

  const handleAdd = (e) => {
    e.stopPropagation();
    onAddToCart({
      product,
      size: selectedSize,
      color: activeColor,
    });
  };

  return (
    <article
      className="product-card"
      onClick={() => onOpenDetail?.(product)}
      style={{ cursor: "pointer" }}
    >
      <div className="product-img-wrap">
        {!imgError && product.image ? (
          <img
            src={product.image}
            alt={name}
            loading="lazy"
            decoding="async"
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
              padding: "24px",
              textAlign: "center",
              fontFamily: "var(--font-serif)",
              fontSize: "1.4rem",
              color: "var(--text-muted)",
            }}
          >
            {name}
          </div>
        )}
        <span className="product-cat-badge">
          {product.category === "kiyim"
            ? t.product.categoryClothing
            : t.product.categoryFootwear}
        </span>
      </div>

      <div className="product-body">
        <div>
          <h3 className="product-title">{name}</h3>
          {desc && (
            <p
              style={{
                margin: "4px 0 0",
                fontSize: "0.78rem",
                color: "var(--text-muted)",
                lineHeight: 1.4,
              }}
            >
              {desc}
            </p>
          )}
        </div>

        <div className="product-price">
          {formatPrice(product.price)} {t.product.currency}
        </div>

        {product.sizes && product.sizes.length > 0 && (
          <div className="selector-group">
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
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedSize(sz);
                  }}
                >
                  {sz}
                </button>
              ))}
            </div>
          </div>
        )}

        {product.colors && product.colors.length > 0 && (
          <div className="selector-group">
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
                  style={{ backgroundColor: c.hex }}
                  title={lang === "ru" ? c.ru || c.uz : c.uz}
                  aria-label={lang === "ru" ? c.ru || c.uz : c.uz}
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedColorIdx(idx);
                  }}
                />
              ))}
            </div>
          </div>
        )}

        {cartItem && cartItem.qty > 0 ? (
          <div className="qty-stepper" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="qty-step-btn"
              onClick={() => onUpdateQty(cartKey, cartItem.qty - 1)}
              aria-label="Decrease"
            >
              <Minus size={16} />
            </button>
            <span className="qty-step-val">{cartItem.qty}</span>
            <button
              type="button"
              className="qty-step-btn"
              onClick={() => onUpdateQty(cartKey, cartItem.qty + 1)}
              aria-label="Increase"
            >
              <Plus size={16} />
            </button>
          </div>
        ) : (
          <button
            type="button"
            className="add-cart-btn"
            onClick={handleAdd}
          >
            <ShoppingBag size={16} />
            <span>{t.product.addToCart}</span>
          </button>
        )}
      </div>
    </article>
  );
}
