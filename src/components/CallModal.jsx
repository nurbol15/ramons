import { useState } from "react";
import { Phone, X, Copy, Check } from "lucide-react";

export default function CallModal({ isOpen, onClose, t }) {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const phoneRaw = "881909690";

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(phoneRaw);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="overlay" onClick={onClose} role="dialog" aria-modal="true">
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          className="modal-close"
          onClick={onClose}
          aria-label="Close"
        >
          <X size={16} />
        </button>

        <div style={{ display: "flex", alignItems: "center", gap: "10px", color: "var(--accent)" }}>
          <Phone size={20} />
          <span style={{ fontSize: "0.75rem", fontWeight: 700, letterSpacing: "0.14em" }}>
            {t.brandName.toUpperCase()}
          </span>
        </div>

        <h2
          style={{
            fontFamily: "var(--font-serif)",
            fontSize: "1.85rem",
            margin: "10px 0 6px",
            lineHeight: 1.15,
          }}
        >
          {t.callModal.title}
        </h2>
        <p style={{ margin: 0, fontSize: "0.88rem", color: "var(--text-muted)" }}>
          {t.callModal.subtitle}
        </p>

        <div className="phone-display-box">
          <div style={{ fontSize: "0.76rem", fontWeight: 600, color: "var(--text-muted)" }}>
            {t.callModal.numberLabel}
          </div>
          <div className="phone-number-big" data-testid="phone-number">
            881909690
          </div>
          <div style={{ fontSize: "0.75rem", color: "var(--text-muted)", marginTop: "6px" }}>
            {t.callModal.hours}
          </div>
        </div>

        <div style={{ display: "flex", gap: "10px" }}>
          <a
            href={`tel:${phoneRaw}`}
            className="btn-primary"
            style={{ flex: 1, textAlign: "center" }}
          >
            <Phone size={16} />
            <span>{t.callModal.callNow}</span>
          </a>
          <button type="button" className="btn-secondary" onClick={handleCopy}>
            {copied ? <Check size={16} /> : <Copy size={16} />}
            <span>{copied ? t.callModal.copied : t.callModal.copy}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
