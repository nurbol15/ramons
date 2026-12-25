import { useState, useEffect, useMemo } from "react";
import { Search, ArrowRight, Phone, MapPin, Clock, ExternalLink } from "lucide-react";
import { TRANSLATIONS } from "./data/translations";
import { INITIAL_PRODUCTS } from "./data/initialProducts";
import Navbar from "./components/Navbar";
import ProductCard from "./components/ProductCard";
import CallModal from "./components/CallModal";
import CartDrawer from "./components/CartDrawer";
import ProductDetailModal from "./components/ProductDetailModal";
import AdminAuth from "./components/AdminAuth";
import AdminPanel from "./components/AdminPanel";
import { ambientMusic } from "./utils/ambientMusic";
import {
  fetchCloudOrders,
  postCloudOrderAction,
  fetchCloudProducts,
  postCloudProductAction,
} from "./utils/cloudStore";

const DEFAULT_ADMINS = [
  {
    id: "adm-default",
    fullName: "Ramons Admin",
    phone: "+998881909690",
    password: "12345",
  },
];

function isAdminRoute() {
  const path = window.location.pathname.replace(/\/+$/, "");
  return path === "/admin" || window.location.hash === "#/admin";
}

function safeGetItem(key, fallback = null) {
  try {
    return localStorage.getItem(key) ?? fallback;
  } catch {
    return fallback;
  }
}

function safeSetItem(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Ignore storage quota or restricted WebView errors
  }
}

function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [lang, setLang] = useState(() => safeGetItem("ramons_lang", "uz"));
  const [theme, setTheme] = useState(() => safeGetItem("ramons_theme", "light"));
  const [view, setViewState] = useState(() => (isAdminRoute() ? "admin" : "store"));
  const [activeCategory, setActiveCategory] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("default");

  const [products, setProducts] = useState(() => {
    const saved = readStorage("ramons_mens_products_v1", INITIAL_PRODUCTS);
    if (!safeGetItem("ramons_footwear_v2_added")) {
      safeSetItem("ramons_footwear_v2_added", "1");
      const existingIds = new Set(saved.map((p) => p.id));
      const newFootwear = INITIAL_PRODUCTS.filter(
        (p) => (p.id === "rm-109" || p.id === "rm-110") && !existingIds.has(p.id)
      );
      return [...saved, ...newFootwear];
    }
    return saved;
  });
  const [admins, setAdmins] = useState(() =>
    readStorage("ramons_admins_v2", DEFAULT_ADMINS)
  );
  const [currentAdmin, setCurrentAdmin] = useState(() =>
    readStorage("ramons_current_admin", null)
  );
  const [orders, setOrders] = useState(() => readStorage("ramons_orders_v1", []));
  const [cart, setCart] = useState(() => readStorage("ramons_cart", []));

  const [isCallOpen, setIsCallOpen] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [isMusicMuted, setIsMusicMuted] = useState(false);

  const t = TRANSLATIONS[lang] || TRANSLATIONS.uz;

  const setView = (nextView) => {
    setViewState(nextView);
    const targetPath = nextView === "admin" ? "/admin" : "/";
    if (window.location.pathname !== targetPath) {
      window.history.pushState({}, "", targetPath);
    }
  };

  useEffect(() => {
    const handlePopState = () => {
      setViewState(isAdminRoute() ? "admin" : "store");
    };
    window.addEventListener("popstate", handlePopState);
    window.addEventListener("hashchange", handlePopState);
    return () => {
      window.removeEventListener("popstate", handlePopState);
      window.removeEventListener("hashchange", handlePopState);
    };
  }, []);

  useEffect(() => {
    safeSetItem("ramons_lang", lang);
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    safeSetItem("ramons_theme", theme);
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  useEffect(() => {
    safeSetItem("ramons_mens_products_v1", JSON.stringify(products));
  }, [products]);

  useEffect(() => {
    safeSetItem("ramons_admins_v2", JSON.stringify(admins));
  }, [admins]);

  useEffect(() => {
    safeSetItem("ramons_current_admin", JSON.stringify(currentAdmin));
  }, [currentAdmin]);

  useEffect(() => {
    let active = true;
    (async () => {
      const [ordRes, prodRes] = await Promise.all([
        fetchCloudOrders(),
        fetchCloudProducts(),
      ]);
      if (!active) return;
      if (ordRes?.configured && Array.isArray(ordRes.orders)) {
        setOrders(ordRes.orders);
      }
      if (prodRes?.configured && Array.isArray(prodRes.products)) {
        setProducts(prodRes.products);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const syncProducts = async () => {
      const prodRes = await fetchCloudProducts();
      if (prodRes?.configured && Array.isArray(prodRes.products)) {
        setProducts((prev) =>
          JSON.stringify(prev) === JSON.stringify(prodRes.products)
            ? prev
            : prodRes.products
        );
      }
    };
    const intervalId = window.setInterval(syncProducts, 5000);
    window.addEventListener("focus", syncProducts);
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "visible") syncProducts();
    });
    return () => {
      window.clearInterval(intervalId);
      window.removeEventListener("focus", syncProducts);
    };
  }, []);

  useEffect(() => {
    if (view !== "admin" || !currentAdmin) return;
    const id = window.setInterval(async () => {
      const ordRes = await fetchCloudOrders();
      if (ordRes?.configured && Array.isArray(ordRes.orders)) {
        setOrders((prev) =>
          JSON.stringify(prev) === JSON.stringify(ordRes.orders)
            ? prev
            : ordRes.orders
        );
      }
    }, 8000);
    return () => window.clearInterval(id);
  }, [view, currentAdmin]);

  useEffect(() => {
    safeSetItem("ramons_cart", JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    safeSetItem("ramons_orders_v1", JSON.stringify(orders));
  }, [orders]);

  useEffect(() => {
    const handleStorage = (e) => {
      if (e.key === "ramons_orders_v1" && e.newValue) {
        try {
          setOrders(JSON.parse(e.newValue));
        } catch {
          // ignore malformed storage
        }
      }
    };
    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  useEffect(() => {
    let unlocked = false;

    const tryStartMusic = async () => {
      if (unlocked) return;
      const started = await ambientMusic.start();
      if (started) {
        unlocked = true;
        window.removeEventListener("pointerdown", tryStartMusic);
        window.removeEventListener("keydown", tryStartMusic);
        window.removeEventListener("touchstart", tryStartMusic);
      }
    };

    tryStartMusic();
    window.addEventListener("pointerdown", tryStartMusic, { passive: true });
    window.addEventListener("keydown", tryStartMusic, { passive: true });
    window.addEventListener("touchstart", tryStartMusic, { passive: true });

    return () => {
      window.removeEventListener("pointerdown", tryStartMusic);
      window.removeEventListener("keydown", tryStartMusic);
      window.removeEventListener("touchstart", tryStartMusic);
    };
  }, []);

  const handleToggleMusic = () => {
    const muted = ambientMusic.toggleMute();
    setIsMusicMuted(muted);
  };

  const toggleTheme = () => setTheme((prev) => (prev === "dark" ? "light" : "dark"));

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    let list = products.filter((p) => {
      const catOk = activeCategory === "all" || p.category === activeCategory;
      if (!catOk) return false;
      if (!q) return true;
      return (
        p.nameUz?.toLowerCase().includes(q) ||
        p.nameRu?.toLowerCase().includes(q) ||
        p.descUz?.toLowerCase().includes(q) ||
        p.descRu?.toLowerCase().includes(q)
      );
    });

    if (sortBy === "price-asc") {
      list = [...list].sort((a, b) => a.price - b.price);
    } else if (sortBy === "price-desc") {
      list = [...list].sort((a, b) => b.price - a.price);
    }
    return list;
  }, [products, activeCategory, searchQuery, sortBy]);

  const handleAddToCart = ({ product, size, color }) => {
    const key = `${product.id}__${size}__${color.hex}`;
    setCart((prev) => {
      const existing = prev.find((item) => item.key === key);
      if (existing) {
        return prev.map((item) =>
          item.key === key ? { ...item, qty: item.qty + 1 } : item
        );
      }
      return [...prev, { key, product, size, color, qty: 1 }];
    });
  };

  const handleUpdateQty = (key, nextQty) => {
    if (nextQty <= 0) {
      setCart((prev) => prev.filter((item) => item.key !== key));
      return;
    }
    setCart((prev) =>
      prev.map((item) => (item.key === key ? { ...item, qty: nextQty } : item))
    );
  };

  const handleRemoveCartItem = (key) => {
    setCart((prev) => prev.filter((item) => item.key !== key));
  };

  const handleAddProduct = async (newProduct) => {
    setProducts((prev) => [newProduct, ...prev]);
    const res = await postCloudProductAction({ action: "add", product: newProduct });
    if (res?.configured && Array.isArray(res.products)) {
      setProducts(res.products);
    }
  };

  const handleDeleteProduct = async (id) => {
    setProducts((prev) => prev.filter((p) => p.id !== id));
    setCart((prev) => prev.filter((item) => item.product.id !== id));
    const res = await postCloudProductAction({ action: "delete", productId: id });
    if (res?.configured && Array.isArray(res.products)) {
      setProducts(res.products);
    }
  };

  const handlePlaceOrder = ({ customerName, customerPhone, items, total }) => {
    const newOrder = {
      id: `ord-${Date.now()}`,
      customerName,
      customerPhone,
      total,
      status: "new",
      createdAt: new Date().toISOString(),
      items: items.map((item) => ({
        nameUz: item.product.nameUz,
        nameRu: item.product.nameRu,
        size: item.size,
        colorUz: item.color.uz,
        colorRu: item.color.ru,
        qty: item.qty,
        price: item.product.price,
      })),
    };
    setOrders((prev) => [newOrder, ...prev]);
    setCart([]);
    postCloudOrderAction({ action: "place", order: newOrder });
  };

  const handleAcceptOrder = (orderId) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status: "accepted" } : o))
    );
    postCloudOrderAction({ action: "accept", orderId });
  };

  const handleDeleteOrder = (orderId) => {
    setOrders((prev) => prev.filter((o) => o.id !== orderId));
    postCloudOrderAction({ action: "delete", orderId });
  };

  const cartCount = cart.reduce((sum, item) => sum + item.qty, 0);

  if (view === "admin" && currentAdmin) {
    return (
      <AdminPanel
        t={t}
        lang={lang}
        setLang={setLang}
        theme={theme}
        toggleTheme={toggleTheme}
        currentAdmin={currentAdmin}
        products={products}
        orders={orders}
        onAddProduct={handleAddProduct}
        onDeleteProduct={handleDeleteProduct}
        onAcceptOrder={handleAcceptOrder}
        onDeleteOrder={handleDeleteOrder}
        onLogout={() => setCurrentAdmin(null)}
        onBackToStore={() => setView("store")}
      />
    );
  }

  return (
    <div>
      <Navbar
        t={t}
        lang={lang}
        setLang={setLang}
        theme={theme}
        toggleTheme={toggleTheme}
        view={view}
        setView={setView}
        activeCategory={activeCategory}
        setActiveCategory={setActiveCategory}
        cartCount={cartCount}
        onOpenCart={() => setIsCartOpen(true)}
        onOpenCall={() => setIsCallOpen(true)}
        isMusicMuted={isMusicMuted}
        onToggleMusic={handleToggleMusic}
      />

      {view === "admin" ? (
        <AdminAuth
          t={t}
          admins={admins}
          onLogin={(admin) => setCurrentAdmin(admin)}
          onBackToStore={() => setView("store")}
        />
      ) : (
        <main>
          {/* Editorial Hero */}
          <section className="hero">
            <div className="container hero-grid">
              <div>
                <span className="hero-eyebrow">{t.hero.eyebrow}</span>
                <h1 className="hero-title">{t.hero.title}</h1>
                <p className="hero-subtitle">{t.hero.subtitle}</p>
                <div className="hero-actions">
                  <button
                    type="button"
                    className="btn-primary"
                    onClick={() => {
                      setActiveCategory("all");
                      document
                        .getElementById("catalog-section")
                        ?.scrollIntoView({ behavior: "smooth" });
                    }}
                  >
                    <span>{t.hero.ctaCatalog}</span>
                    <ArrowRight size={16} />
                  </button>
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={() => {
                      setActiveCategory("oyoq_kiyim");
                      document
                        .getElementById("catalog-section")
                        ?.scrollIntoView({ behavior: "smooth" });
                    }}
                  >
                    {t.hero.ctaFootwear}
                  </button>
                </div>
              </div>

              <div className="hero-visual">
                <img
                  src="https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=1000&q=80"
                  alt={t.brandName}
                />
              </div>
            </div>
          </section>

          {/* Storefront Catalog */}
          <section id="catalog-section" className="catalog-section">
            <div className="container">
              <div className="catalog-toolbar">
                <div className="filter-tabs" role="tablist">
                  <button
                    type="button"
                    className={`filter-tab ${activeCategory === "all" ? "active" : ""}`}
                    onClick={() => setActiveCategory("all")}
                  >
                    {t.catalog.all}
                  </button>
                  <button
                    type="button"
                    className={`filter-tab ${activeCategory === "kiyim" ? "active" : ""}`}
                    onClick={() => setActiveCategory("kiyim")}
                  >
                    {t.catalog.clothing}
                  </button>
                  <button
                    type="button"
                    className={`filter-tab ${activeCategory === "oyoq_kiyim" ? "active" : ""}`}
                    onClick={() => setActiveCategory("oyoq_kiyim")}
                  >
                    {t.catalog.footwear}
                  </button>
                </div>

                <div className="toolbar-right">
                  <div className="search-box">
                    <Search size={15} />
                    <input
                      type="search"
                      className="search-input"
                      placeholder={t.catalog.searchPlaceholder}
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                    />
                  </div>

                  <select
                    className="sort-select"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    aria-label={t.catalog.sortLabel}
                  >
                    <option value="default">{t.catalog.sortDefault}</option>
                    <option value="price-asc">{t.catalog.sortPriceAsc}</option>
                    <option value="price-desc">{t.catalog.sortPriceDesc}</option>
                  </select>
                </div>
              </div>

              {filteredProducts.length === 0 ? (
                <div
                  style={{
                    textAlign: "center",
                    padding: "64px 20px",
                    color: "var(--text-muted)",
                    border: "1px dashed var(--border)",
                    borderRadius: "var(--radius-md)",
                  }}
                >
                  {t.catalog.empty}
                </div>
              ) : (
                <div className="product-grid">
                  {filteredProducts.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      lang={lang}
                      t={t}
                      cart={cart}
                      onAddToCart={handleAddToCart}
                      onUpdateQty={handleUpdateQty}
                      onOpenDetail={setSelectedProduct}
                    />
                  ))}
                </div>
              )}
            </div>
          </section>
        </main>
      )}

      <footer className="footer">
        <div className="container">
          <div className="footer-grid">
            <div>
              <div className="brand-title" style={{ fontSize: "1.8rem", color: "var(--text)" }}>
                {t.brandName}
              </div>
              <div className="brand-sub" style={{ marginBottom: 14 }}>
                {t.brandTag}
              </div>
              <p style={{ margin: "0 0 14px", maxWidth: 360, lineHeight: 1.6 }}>
                {t.footer.aboutText}
              </p>
              <div style={{ display: "inline-flex", alignItems: "center", gap: 8, color: "var(--text)" }}>
                <Clock size={15} style={{ color: "var(--accent)" }} />
                <span>{t.footer.hours}</span>
              </div>
            </div>

            <div>
              <h3 className="footer-heading">{t.footer.linksTitle}</h3>
              <div className="footer-nav-list">
                <button
                  type="button"
                  className="footer-nav-btn"
                  onClick={() => {
                    setView("store");
                    setActiveCategory("all");
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                >
                  {t.nav.catalog}
                </button>
                <button
                  type="button"
                  className="footer-nav-btn"
                  onClick={() => {
                    setView("store");
                    setActiveCategory("kiyim");
                    document.getElementById("catalog-section")?.scrollIntoView({ behavior: "smooth" });
                  }}
                >
                  {t.nav.clothing}
                </button>
                <button
                  type="button"
                  className="footer-nav-btn"
                  onClick={() => {
                    setView("store");
                    setActiveCategory("oyoq_kiyim");
                    document.getElementById("catalog-section")?.scrollIntoView({ behavior: "smooth" });
                  }}
                >
                  {t.nav.footwear}
                </button>
              </div>
            </div>

            <div>
              <h3 className="footer-heading">{t.footer.contactTitle}</h3>
              <button
                type="button"
                onClick={() => setIsCallOpen(true)}
                style={{
                  background: "none",
                  border: "none",
                  color: "var(--text)",
                  fontWeight: 700,
                  fontSize: "1.15rem",
                  cursor: "pointer",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 8,
                  padding: 0,
                  fontVariantNumeric: "tabular-nums",
                }}
              >
                <Phone size={16} style={{ color: "var(--accent)" }} />
                <span>881909690</span>
              </button>

              <div className="footer-location-card">
                <div style={{ display: "flex", alignItems: "flex-start", gap: 8, color: "var(--text)", fontWeight: 600 }}>
                  <MapPin size={17} style={{ color: "var(--accent)", flexShrink: 0, marginTop: 2 }} />
                  <span>{t.footer.addressFull}</span>
                </div>
                <a
                  href="https://maps.google.com/?q=Nazarbek+arkasi+Tashkent"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="footer-map-link"
                >
                  <span>{t.footer.openMap}</span>
                  <ExternalLink size={13} />
                </a>
              </div>
            </div>
          </div>

          <div className="footer-bottom">
            <span>
              <strong>{t.brandName}</strong> • {t.footer.address}
            </span>
            <span>
              © {new Date().getFullYear()} {t.footer.rights}
            </span>
          </div>
        </div>
      </footer>

      <CallModal isOpen={isCallOpen} onClose={() => setIsCallOpen(false)} t={t} />

      <ProductDetailModal
        product={selectedProduct}
        lang={lang}
        t={t}
        cart={cart}
        onClose={() => setSelectedProduct(null)}
        onAddToCart={handleAddToCart}
        onUpdateQty={handleUpdateQty}
      />

      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        items={cart}
        onUpdateQty={handleUpdateQty}
        onRemove={handleRemoveCartItem}
        onClear={() => setCart([])}
        onPlaceOrder={handlePlaceOrder}
        lang={lang}
        t={t}
      />
    </div>
  );
}
