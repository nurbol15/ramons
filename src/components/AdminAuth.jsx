import { useState } from "react";
import { ShieldCheck, ArrowLeft, Eye, EyeOff } from "lucide-react";

function normalizePhone(val) {
  return val.replace(/[\s()-]/g, "");
}

export default function AdminAuth({ t, admins, onLogin, onBackToStore }) {
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");

    const cleanPhone = normalizePhone(phone.trim());
    const cleanPass = password.trim();

    if (!cleanPhone || !cleanPass) {
      setError(t.adminAuth.errRequired);
      return;
    }

    const found = admins.find(
      (a) => normalizePhone(a.phone) === cleanPhone && a.password === cleanPass
    );
    if (!found) {
      setError(t.adminAuth.errInvalidCreds);
      return;
    }
    onLogin(found);
  };

  return (
    <div className="container admin-wrap">
      <button type="button" className="btn-secondary" onClick={onBackToStore}>
        <ArrowLeft size={16} />
        <span>{t.adminAuth.backToStore}</span>
      </button>

      <div className="auth-card">
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 8,
            color: "var(--accent)",
            fontSize: "0.72rem",
            fontWeight: 700,
            letterSpacing: "0.18em",
            marginBottom: 10,
          }}
        >
          <ShieldCheck size={16} />
          <span>{t.adminAuth.badge}</span>
        </div>

        <h1
          style={{
            fontFamily: "var(--font-serif)",
            fontSize: "2rem",
            margin: "0 0 6px",
            lineHeight: 1.15,
          }}
        >
          {t.adminAuth.loginTitle}
        </h1>
        <p style={{ margin: "0 0 22px", fontSize: "0.86rem", color: "var(--text-muted)" }}>
          {t.adminAuth.loginSubtitle}
        </p>

        {error && <div className="alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">{t.adminAuth.phone}</label>
            <input
              type="tel"
              className="form-input"
              placeholder={t.adminAuth.phonePlaceholder}
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label className="form-label">{t.adminAuth.password}</label>
            <div className="password-input-wrap">
              <input
                type={showPassword ? "text" : "password"}
                className="form-input"
                placeholder={t.adminAuth.passwordPlaceholder}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                style={{ paddingRight: 42 }}
              />
              <button
                type="button"
                className="password-toggle-btn"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>
          </div>

          <button type="submit" className="btn-primary" style={{ width: "100%", marginTop: 8 }}>
            {t.adminAuth.submitLogin}
          </button>
        </form>
      </div>
    </div>
  );
}
