import { Phone, Sun, Moon, ShoppingBag, Volume2, VolumeX } from "lucide-react";

export default function Navbar({
  t,
  lang,
  setLang,
  theme,
  toggleTheme,
  view,
  setView,
  activeCategory,
  setActiveCategory,
  cartCount,
  onOpenCart,
  onOpenCall,
  isMusicMuted,
  onToggleMusic,
}) {
  const handleCategoryNav = (cat) => {
    setView("store");
    setActiveCategory(cat);
    const el = document.getElementById("catalog-section");
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <button
          type="button"
          className="brand-btn"
          onClick={() => {
            setView("store");
            setActiveCategory("all");
          }}
        >
          <span className="brand-title">{t.brandName}</span>
          <span className="brand-sub">{t.brandTag}</span>
        </button>

        <nav className="nav-links" aria-label="Primary">
          <button
            type="button"
            className={`nav-link ${view === "store" && activeCategory === "all" ? "active" : ""}`}
            onClick={() => handleCategoryNav("all")}
          >
            {t.nav.catalog}
          </button>
          <button
            type="button"
            className={`nav-link ${view === "store" && activeCategory === "kiyim" ? "active" : ""}`}
            onClick={() => handleCategoryNav("kiyim")}
          >
            {t.nav.clothing}
          </button>
          <button
            type="button"
            className={`nav-link ${view === "store" && activeCategory === "oyoq_kiyim" ? "active" : ""}`}
            onClick={() => handleCategoryNav("oyoq_kiyim")}
          >
            {t.nav.footwear}
          </button>
        </nav>

        <div className="nav-actions">
          <button
            type="button"
            className="call-trigger"
            onClick={onOpenCall}
            aria-label={t.nav.callBtn}
            style={{ width: 38, height: 38, padding: 0, justifyContent: "center" }}
          >
            <Phone size={16} />
          </button>

          <div className="lang-switch" role="group" aria-label="Language">
            <button
              type="button"
              className={`lang-opt ${lang === "uz" ? "active" : ""}`}
              onClick={() => setLang("uz")}
            >
              UZ
            </button>
            <button
              type="button"
              className={`lang-opt ${lang === "ru" ? "active" : ""}`}
              onClick={() => setLang("ru")}
            >
              RU
            </button>
          </div>

          <button
            type="button"
            className="icon-btn"
            onClick={onToggleMusic}
            title={isMusicMuted ? t.nav.musicOff : t.nav.musicOn}
            aria-label={isMusicMuted ? t.nav.musicOff : t.nav.musicOn}
          >
            {isMusicMuted ? <VolumeX size={16} /> : <Volume2 size={16} />}
          </button>

          <button
            type="button"
            className="icon-btn"
            onClick={toggleTheme}
            title={theme === "dark" ? t.nav.lightMode : t.nav.darkMode}
            aria-label={theme === "dark" ? t.nav.lightMode : t.nav.darkMode}
          >
            {theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
          </button>

          <button
            type="button"
            className="icon-btn"
            onClick={onOpenCart}
            aria-label={t.nav.cart}
          >
            <ShoppingBag size={16} />
            {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
          </button>
        </div>
      </div>
    </header>
  );
}
