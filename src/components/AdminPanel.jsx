import { useState, useRef } from "react";
import {
  Plus,
  Trash2,
  LogOut,
  ArrowLeft,
  CheckCircle2,
  Upload,
  Bell,
  Phone,
  Check,
  LayoutDashboard,
  ShoppingBag,
  Wallet,
  Package,
  Sun,
  Moon,
} from "lucide-react";
import { COLOR_PALETTE, IMAGE_PRESETS, formatPrice } from "../data/initialProducts";

const CLOTHING_SIZES = ["XS", "S", "M", "L", "XL", "XXL"];
const FOOTWEAR_SIZES = ["38", "39", "40", "41", "42", "43", "44", "45"];

export default function AdminPanel({
  t,
  lang,
  setLang,
  theme,
  toggleTheme,
  currentAdmin,
  products,
  orders = [],
  onAddProduct,
  onDeleteProduct,
  onAcceptOrder,
  onDeleteOrder,
  onLogout,
  onBackToStore,
}) {
  const [activeTab, setActiveTab] = useState("overview");
  const [orderPeriod, setOrderPeriod] = useState("all");

  const [nameUz, setNameUz] = useState("");
  const [nameRu, setNameRu] = useState("");
  const [category, setCategory] = useState("kiyim");
  const [price, setPrice] = useState("");
  const [image, setImage] = useState(IMAGE_PRESETS[0].url);
  const [desc, setDesc] = useState("");
  const [sizes, setSizes] = useState(["S", "M", "L", "XL"]);
  const [customSize, setCustomSize] = useState("");
  const [colors, setColors] = useState([COLOR_PALETTE[0], COLOR_PALETTE[3]]);
  const [customColorHex, setCustomColorHex] = useState("#2F4F4F");
  const [customColorName, setCustomColorName] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isProcessingImage, setIsProcessingImage] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const fileInputRef = useRef(null);

  const handleImageFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsProcessingImage(true);
    const reader = new FileReader();
    reader.onload = (ev) => {
      const dataUrl = ev.target?.result;
      if (typeof dataUrl !== "string") {
        setIsProcessingImage(false);
        return;
      }

      const img = new Image();
      img.onload = () => {
        const maxWidth = 540;
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext("2d");
        if (ctx) {
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          setImage(canvas.toDataURL("image/jpeg", 0.72));
        } else {
          setImage(dataUrl);
        }
        setIsProcessingImage(false);
      };
      img.onerror = () => {
        setImage(dataUrl);
        setIsProcessingImage(false);
      };
      img.src = dataUrl;
    };
    reader.onerror = () => setIsProcessingImage(false);
    reader.readAsDataURL(file);
  };

  const clothingCount = products.filter((p) => p.category === "kiyim").length;
  const footwearCount = products.filter((p) => p.category === "oyoq_kiyim").length;
  const newOrdersCount = orders.filter((o) => o.status === "new").length;

  const filteredOrders = orders.filter((o) => {
    if (orderPeriod === "all") return true;
    const d = new Date(o.createdAt);
    const now = new Date();
    if (orderPeriod === "daily") {
      return (
        d.getFullYear() === now.getFullYear() &&
        d.getMonth() === now.getMonth() &&
        d.getDate() === now.getDate()
      );
    }
    if (orderPeriod === "weekly") {
      const diffMs = now.getTime() - d.getTime();
      return diffMs >= 0 && diffMs <= 7 * 24 * 60 * 60 * 1000;
    }
    if (orderPeriod === "monthly") {
      return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth();
    }
    return true;
  });

  const acceptedOrders = filteredOrders.filter((o) => o.status === "accepted");
  const acceptedRevenue = acceptedOrders.reduce((sum, o) => sum + Number(o.total || 0), 0);
  const pendingRevenue = filteredOrders
    .filter((o) => o.status === "new")
    .reduce((sum, o) => sum + Number(o.total || 0), 0);
  const avgOrderValue =
    filteredOrders.length > 0
      ? Math.round(
          filteredOrders.reduce((s, o) => s + Number(o.total || 0), 0) / filteredOrders.length
        )
      : 0;

  // Category revenue breakdown from filtered orders
  const productCategoryMap = {};
  products.forEach((p) => {
    productCategoryMap[p.nameUz] = p.category;
  });

  let clothingRevenue = 0;
  let footwearRevenue = 0;
  filteredOrders.forEach((o) => {
    o.items.forEach((item) => {
      const itemTotal = Number(item.price || 0) * Number(item.qty || 1);
      const cat = productCategoryMap[item.nameUz];
      if (cat === "oyoq_kiyim") {
        footwearRevenue += itemTotal;
      } else {
        clothingRevenue += itemTotal;
      }
    });
  });

  const suggestedSizes = category === "kiyim" ? CLOTHING_SIZES : FOOTWEAR_SIZES;

  const handleCategoryChange = (nextCat) => {
    setCategory(nextCat);
    setSizes(nextCat === "kiyim" ? ["S", "M", "L", "XL"] : ["40", "41", "42", "43"]);
  };

  const toggleSize = (sz) => {
    setSizes((prev) =>
      prev.includes(sz) ? prev.filter((item) => item !== sz) : [...prev, sz]
    );
  };

  const handleAddCustomSize = () => {
    const val = customSize.trim().toUpperCase();
    if (!val) return;
    if (!sizes.includes(val)) {
      setSizes((prev) => [...prev, val]);
    }
    setCustomSize("");
  };

  const toggleColor = (paletteColor) => {
    setColors((prev) => {
      const exists = prev.some((c) => c.hex.toLowerCase() === paletteColor.hex.toLowerCase());
      if (exists) {
        return prev.filter((c) => c.hex.toLowerCase() !== paletteColor.hex.toLowerCase());
      }
      return [...prev, paletteColor];
    });
  };

  const handleAddCustomColor = () => {
    const label = customColorName.trim() || customColorHex;
    const newCol = {
      id: `custom-${Date.now()}`,
      hex: customColorHex,
      uz: label,
      ru: label,
    };
    setColors((prev) => [...prev, newCol]);
    setCustomColorName("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isProcessingImage || isSaving) return;
    setError("");
    setSuccess("");

    const numericPrice = Number(price);
    if (!nameUz.trim() || !numericPrice || numericPrice <= 0 || sizes.length === 0 || colors.length === 0) {
      setError(t.adminPanel.errForm);
      return;
    }

    setIsSaving(true);
    await onAddProduct({
      id: `rm-${Date.now()}`,
      category,
      nameUz: nameUz.trim(),
      nameRu: nameRu.trim() || nameUz.trim(),
      descUz: desc.trim(),
      descRu: desc.trim(),
      price: numericPrice,
      image: image.trim() || IMAGE_PRESETS[0].url,
      sizes,
      colors,
    });
    setIsSaving(false);

    setNameUz("");
    setNameRu("");
    setPrice("");
    setDesc("");
    setSuccess(t.adminPanel.addedSuccess);
    setTimeout(() => setSuccess(""), 3000);
  };

  const renderOrderCards = (list) => {
    if (list.length === 0) {
      return (
        <div style={{ color: "var(--text-muted)", fontSize: "0.9rem", padding: "12px 0" }}>
          {t.adminPanel.noOrders}
        </div>
      );
    }

    return (
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        {list.map((order) => (
          <div
            key={order.id}
            style={{
              padding: 16,
              borderRadius: "var(--radius-sm)",
              background: "var(--bg)",
              border: order.status === "new" ? "1.5px solid var(--accent)" : "1px solid var(--border)",
              display: "flex",
              flexWrap: "wrap",
              justifyContent: "space-between",
              gap: 14,
              alignItems: "flex-start",
            }}
          >
            <div style={{ flex: 1, minWidth: 220 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                <strong style={{ fontSize: "1rem" }}>{order.customerName}</strong>
                <a
                  href={`tel:${order.customerPhone}`}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 5,
                    color: "var(--accent)",
                    fontWeight: 700,
                    fontSize: "0.92rem",
                  }}
                >
                  <Phone size={14} />
                  <span>{order.customerPhone}</span>
                </a>
                <span
                  style={{
                    padding: "2px 9px",
                    borderRadius: 999,
                    fontSize: "0.72rem",
                    fontWeight: 700,
                    background: order.status === "new" ? "var(--accent)" : "var(--success-bg)",
                    color: order.status === "new" ? "var(--accent-text)" : "var(--success)",
                  }}
                >
                  {order.status === "new" ? t.adminPanel.orderNew : t.adminPanel.orderAccepted}
                </span>
              </div>

              <div
                style={{
                  marginTop: 8,
                  display: "flex",
                  flexDirection: "column",
                  gap: 4,
                  fontSize: "0.84rem",
                  color: "var(--text-muted)",
                }}
              >
                {order.items.map((item, idx) => (
                  <div key={idx}>
                    • {lang === "ru" ? item.nameRu || item.nameUz : item.nameUz} —{" "}
                    {t.product.size}: <strong>{item.size}</strong>,{" "}
                    {t.product.color}:{" "}
                    <strong>{lang === "ru" ? item.colorRu || item.colorUz : item.colorUz}</strong> ×{" "}
                    {item.qty}
                  </div>
                ))}
              </div>

              <div style={{ marginTop: 8, fontSize: "0.85rem", fontWeight: 700 }}>
                {t.adminPanel.colRevenue}:{" "}
                <span style={{ color: "var(--accent)" }}>
                  {formatPrice(order.total)} {t.product.currency}
                </span>
                <span
                  style={{
                    fontWeight: 400,
                    color: "var(--text-muted)",
                    marginLeft: 12,
                    fontSize: "0.76rem",
                  }}
                >
                  {t.adminPanel.colDate}: {new Date(order.createdAt).toLocaleString()}
                </span>
              </div>
            </div>

            <div style={{ display: "flex", gap: 8 }}>
              {order.status === "new" && (
                <button
                  type="button"
                  className="btn-secondary"
                  style={{ padding: "7px 12px", fontSize: "0.78rem" }}
                  onClick={() => onAcceptOrder(order.id)}
                >
                  <Check size={14} />
                  <span>{t.adminPanel.markAccepted}</span>
                </button>
              )}
              <button
                type="button"
                className="delete-btn"
                onClick={() => onDeleteOrder(order.id)}
              >
                <Trash2 size={14} />
                <span>{t.adminPanel.deleteBtn}</span>
              </button>
            </div>
          </div>
        ))}
      </div>
    );
  };

  const pageTitleMap = {
    overview: t.adminPanel.navOverview,
    orders: t.adminPanel.navOrders,
    finance: t.adminPanel.navFinance,
    products: t.adminPanel.navProducts,
  };

  return (
    <div className="dashboard-shell">
      {/* Left Sidebar */}
      <aside className="dashboard-sidebar">
        <div>
          <div className="brand-btn" style={{ cursor: "default" }}>
            <span className="brand-title" style={{ fontSize: "1.45rem" }}>
              {t.brandName}
            </span>
            <span className="brand-sub">ADMIN DASHBOARD</span>
          </div>

          <nav className="sidebar-nav" aria-label="Admin Navigation">
            <button
              type="button"
              className={`sidebar-nav-btn ${activeTab === "overview" ? "active" : ""}`}
              onClick={() => setActiveTab("overview")}
            >
              <span style={{ display: "inline-flex", alignItems: "center", gap: 10 }}>
                <LayoutDashboard size={17} />
                <span>{t.adminPanel.navOverview}</span>
              </span>
            </button>

            <button
              type="button"
              className={`sidebar-nav-btn ${activeTab === "orders" ? "active" : ""}`}
              onClick={() => setActiveTab("orders")}
            >
              <span style={{ display: "inline-flex", alignItems: "center", gap: 10 }}>
                <ShoppingBag size={17} />
                <span>{t.adminPanel.navOrders}</span>
              </span>
              {newOrdersCount > 0 && <span className="sidebar-badge">{newOrdersCount}</span>}
            </button>

            <button
              type="button"
              className={`sidebar-nav-btn ${activeTab === "finance" ? "active" : ""}`}
              onClick={() => setActiveTab("finance")}
            >
              <span style={{ display: "inline-flex", alignItems: "center", gap: 10 }}>
                <Wallet size={17} />
                <span>{t.adminPanel.navFinance}</span>
              </span>
            </button>

            <button
              type="button"
              className={`sidebar-nav-btn ${activeTab === "products" ? "active" : ""}`}
              onClick={() => setActiveTab("products")}
            >
              <span style={{ display: "inline-flex", alignItems: "center", gap: 10 }}>
                <Package size={17} />
                <span>{t.adminPanel.navProducts}</span>
              </span>
            </button>
          </nav>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 8, paddingTop: 16, borderTop: "1px solid var(--border)" }}>
          <button
            type="button"
            className="btn-secondary"
            style={{ width: "100%", padding: "9px 12px", fontSize: "0.84rem" }}
            onClick={onBackToStore}
          >
            <ArrowLeft size={15} />
            <span>{t.adminPanel.backToStore}</span>
          </button>
          <button
            type="button"
            className="delete-btn"
            style={{ width: "100%", justifyContent: "center", padding: "9px 12px" }}
            onClick={onLogout}
          >
            <LogOut size={15} />
            <span>{t.adminPanel.logout}</span>
          </button>
        </div>
      </aside>

      {/* Main Dashboard Area */}
      <div className="dashboard-main">
        <header className="dashboard-topbar">
          <div>
            <div style={{ fontSize: "0.72rem", color: "var(--accent)", fontWeight: 700, letterSpacing: "0.14em" }}>
              {t.adminPanel.welcome.toUpperCase()}, {currentAdmin.fullName.toUpperCase()}
            </div>
            <h1 style={{ fontFamily: "var(--font-serif)", fontSize: "1.55rem", margin: 0, lineHeight: 1.1 }}>
              {pageTitleMap[activeTab]}
            </h1>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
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
              onClick={toggleTheme}
              aria-label={theme === "dark" ? t.nav.lightMode : t.nav.darkMode}
            >
              {theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
            </button>
          </div>
        </header>

        <div className="dashboard-content">
          {newOrdersCount > 0 && activeTab !== "orders" && (
            <div
              className="alert-success"
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 10,
                marginBottom: 22,
                fontWeight: 600,
              }}
            >
              <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                <Bell size={18} />
                <span>
                  {newOrdersCount} {t.adminPanel.newOrdersAlert}
                </span>
              </span>
              <button
                type="button"
                className="btn-secondary"
                style={{ padding: "6px 12px", fontSize: "0.78rem" }}
                onClick={() => setActiveTab("orders")}
              >
                {t.adminPanel.navOrders}
              </button>
            </div>
          )}

          {/* TAB 1: OVERVIEW */}
          {activeTab === "overview" && (
            <>
              <div className="stats-grid" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))" }}>
                <div className="stat-card">
                  <div style={{ fontSize: "0.82rem", color: "var(--text-muted)", fontWeight: 600 }}>
                    {t.adminPanel.statRevenue}
                  </div>
                  <div className="stat-val" style={{ fontSize: "1.65rem", color: "var(--accent)" }}>
                    {formatPrice(acceptedRevenue)} {t.product.currency}
                  </div>
                  {pendingRevenue > 0 && (
                    <div style={{ fontSize: "0.75rem", color: "var(--text-muted)", marginTop: 4 }}>
                      {t.adminPanel.statPendingRevenue}: +{formatPrice(pendingRevenue)} {t.product.currency}
                    </div>
                  )}
                </div>
                <div className="stat-card">
                  <div style={{ fontSize: "0.82rem", color: "var(--text-muted)", fontWeight: 600 }}>
                    {t.adminPanel.statOrdersCount}
                  </div>
                  <div className="stat-val">{orders.length}</div>
                </div>
                <div className="stat-card">
                  <div style={{ fontSize: "0.82rem", color: "var(--text-muted)", fontWeight: 600 }}>
                    {t.adminPanel.statTotal}
                  </div>
                  <div className="stat-val">{products.length}</div>
                </div>
                <div className="stat-card">
                  <div style={{ fontSize: "0.82rem", color: "var(--text-muted)", fontWeight: 600 }}>
                    {t.adminPanel.statClothing} / {t.adminPanel.statFootwear}
                  </div>
                  <div className="stat-val">
                    {clothingCount} / {footwearCount}
                  </div>
                </div>
              </div>

              <section className="panel-box">
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
                  <h2 style={{ fontFamily: "var(--font-serif)", fontSize: "1.55rem", margin: 0 }}>
                    {t.adminPanel.recentOrdersTitle}
                  </h2>
                  <button
                    type="button"
                    className="btn-secondary"
                    style={{ padding: "6px 14px", fontSize: "0.8rem" }}
                    onClick={() => setActiveTab("orders")}
                  >
                    {t.adminPanel.navOrders}
                  </button>
                </div>
                {renderOrderCards(orders.slice(0, 5))}
              </section>
            </>
          )}

          {/* TAB 2: ORDERS */}
          {activeTab === "orders" && (
            <section className="panel-box">
              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 12,
                  marginBottom: 18,
                }}
              >
                <h2
                  style={{
                    fontFamily: "var(--font-serif)",
                    fontSize: "1.65rem",
                    margin: 0,
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                  }}
                >
                  <ShoppingBag size={20} style={{ color: "var(--accent)" }} />
                  <span>
                    {t.adminPanel.ordersTitle} ({filteredOrders.length})
                  </span>
                </h2>

                <div className="filter-tabs" role="tablist">
                  {[
                    { id: "all", label: t.adminPanel.periodAll },
                    { id: "daily", label: t.adminPanel.periodDaily },
                    { id: "weekly", label: t.adminPanel.periodWeekly },
                    { id: "monthly", label: t.adminPanel.periodMonthly },
                  ].map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      className={`filter-tab ${orderPeriod === p.id ? "active" : ""}`}
                      style={{ padding: "7px 14px", fontSize: "0.8rem" }}
                      onClick={() => setOrderPeriod(p.id)}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>
              {renderOrderCards(filteredOrders)}
            </section>
          )}

          {/* TAB 3: FINANCE / ACCOUNTING */}
          {activeTab === "finance" && (
            <>
              <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 16 }}>
                <div className="filter-tabs" role="tablist">
                  {[
                    { id: "all", label: t.adminPanel.periodAll },
                    { id: "daily", label: t.adminPanel.periodDaily },
                    { id: "weekly", label: t.adminPanel.periodWeekly },
                    { id: "monthly", label: t.adminPanel.periodMonthly },
                  ].map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      className={`filter-tab ${orderPeriod === p.id ? "active" : ""}`}
                      style={{ padding: "7px 14px", fontSize: "0.8rem" }}
                      onClick={() => setOrderPeriod(p.id)}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="stats-grid" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))" }}>
                <div className="stat-card">
                  <div style={{ fontSize: "0.82rem", color: "var(--text-muted)", fontWeight: 600 }}>
                    {t.adminPanel.statRevenue}
                  </div>
                  <div className="stat-val" style={{ fontSize: "1.65rem", color: "var(--accent)" }}>
                    {formatPrice(acceptedRevenue)} {t.product.currency}
                  </div>
                </div>
                <div className="stat-card">
                  <div style={{ fontSize: "0.82rem", color: "var(--text-muted)", fontWeight: 600 }}>
                    {t.adminPanel.statPendingRevenue}
                  </div>
                  <div className="stat-val" style={{ fontSize: "1.65rem" }}>
                    {formatPrice(pendingRevenue)} {t.product.currency}
                  </div>
                </div>
                <div className="stat-card">
                  <div style={{ fontSize: "0.82rem", color: "var(--text-muted)", fontWeight: 600 }}>
                    {t.adminPanel.avgOrder}
                  </div>
                  <div className="stat-val" style={{ fontSize: "1.65rem" }}>
                    {formatPrice(avgOrderValue)} {t.product.currency}
                  </div>
                </div>
                <div className="stat-card">
                  <div style={{ fontSize: "0.82rem", color: "var(--text-muted)", fontWeight: 600 }}>
                    {t.adminPanel.clothingRevenue} / {t.adminPanel.footwearRevenue}
                  </div>
                  <div style={{ fontSize: "0.98rem", fontWeight: 700, marginTop: 8 }}>
                    {formatPrice(clothingRevenue)} / {formatPrice(footwearRevenue)} {t.product.currency}
                  </div>
                </div>
              </div>

              <section className="panel-box">
                <h2 style={{ fontFamily: "var(--font-serif)", fontSize: "1.6rem", margin: "0 0 16px" }}>
                  {t.adminPanel.financeLedgerTitle}
                </h2>
                {filteredOrders.length === 0 ? (
                  <div style={{ color: "var(--text-muted)", fontSize: "0.9rem" }}>
                    {t.adminPanel.noOrders}
                  </div>
                ) : (
                  <div className="ledger-table-wrap">
                    <table className="ledger-table">
                      <thead>
                        <tr>
                          <th>{t.adminPanel.colDate}</th>
                          <th>{t.adminPanel.colCustomer}</th>
                          <th>{t.adminPanel.colItems}</th>
                          <th>{t.adminPanel.colRevenue}</th>
                          <th>{t.adminPanel.colStatus}</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredOrders.map((o) => (
                          <tr key={o.id}>
                            <td style={{ whiteSpace: "nowrap", color: "var(--text-muted)" }}>
                              {new Date(o.createdAt).toLocaleString()}
                            </td>
                            <td>
                              <strong>{o.customerName}</strong>
                              <div style={{ fontSize: "0.78rem", color: "var(--text-muted)" }}>
                                {o.customerPhone}
                              </div>
                            </td>
                            <td>
                              {o.items.map((it, i) => (
                                <div key={i} style={{ fontSize: "0.8rem" }}>
                                  {lang === "ru" ? it.nameRu || it.nameUz : it.nameUz} ({it.size}) × {it.qty}
                                </div>
                              ))}
                            </td>
                            <td style={{ fontWeight: 700, color: "var(--accent)", whiteSpace: "nowrap" }}>
                              {formatPrice(o.total)} {t.product.currency}
                            </td>
                            <td>
                              <span
                                style={{
                                  padding: "2px 9px",
                                  borderRadius: 999,
                                  fontSize: "0.72rem",
                                  fontWeight: 700,
                                  background: o.status === "new" ? "var(--accent)" : "var(--success-bg)",
                                  color: o.status === "new" ? "var(--accent-text)" : "var(--success)",
                                }}
                              >
                                {o.status === "new" ? t.adminPanel.orderNew : t.adminPanel.orderAccepted}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>
            </>
          )}

          {/* TAB 4: PRODUCTS */}
          {activeTab === "products" && (
            <div className="admin-layout">
              <section className="panel-box">
                <h2 style={{ fontFamily: "var(--font-serif)", fontSize: "1.6rem", margin: "0 0 18px" }}>
                  {t.adminPanel.addTitle}
                </h2>

                {error && <div className="alert-error">{error}</div>}
                {success && (
                  <div className="alert-success" style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <CheckCircle2 size={16} />
                    <span>{success}</span>
                  </div>
                )}

                <form onSubmit={handleSubmit}>
                  <div className="form-group">
                    <label className="form-label">{t.adminPanel.nameUz}</label>
                    <input
                      type="text"
                      className="form-input"
                      value={nameUz}
                      onChange={(e) => setNameUz(e.target.value)}
                      placeholder="Masalan: Charm Kurtka"
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">{t.adminPanel.nameRu}</label>
                    <input
                      type="text"
                      className="form-input"
                      value={nameRu}
                      onChange={(e) => setNameRu(e.target.value)}
                      placeholder="Например: Кожаная куртка"
                    />
                  </div>

                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                    <div className="form-group">
                      <label className="form-label">{t.adminPanel.category}</label>
                      <select
                        className="form-select"
                        value={category}
                        onChange={(e) => handleCategoryChange(e.target.value)}
                      >
                        <option value="kiyim">{t.catalog.clothing}</option>
                        <option value="oyoq_kiyim">{t.catalog.footwear}</option>
                      </select>
                    </div>

                    <div className="form-group">
                      <label className="form-label">{t.adminPanel.price}</label>
                      <input
                        type="number"
                        min="1000"
                        step="1000"
                        className="form-input"
                        value={price}
                        onChange={(e) => setPrice(e.target.value)}
                        placeholder="850000"
                      />
                    </div>
                  </div>

                  <div className="form-group">
                    <label className="form-label">{t.adminPanel.imageUrl}</label>
                    <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 8 }}>
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        onChange={handleImageFileChange}
                        style={{ display: "none" }}
                      />
                      <button
                        type="button"
                        className="btn-secondary"
                        style={{ width: "100%", padding: "10px 14px" }}
                        onClick={() => fileInputRef.current?.click()}
                      >
                        <Upload size={16} />
                        <span>{t.adminPanel.uploadImage}</span>
                      </button>
                    </div>
                    <input
                      type="url"
                      className="form-input"
                      value={image}
                      onChange={(e) => setImage(e.target.value)}
                      placeholder="https://..."
                    />
                    {image && (
                      <div
                        style={{
                          marginTop: 10,
                          display: "flex",
                          alignItems: "center",
                          gap: 12,
                          padding: 8,
                          borderRadius: "var(--radius-sm)",
                          background: "var(--bg)",
                          border: "1px solid var(--border)",
                        }}
                      >
                        <img
                          src={image}
                          alt={t.adminPanel.imagePreview}
                          style={{
                            width: 52,
                            height: 64,
                            objectFit: "cover",
                            borderRadius: 4,
                            background: "var(--bg-subtle)",
                          }}
                        />
                        <span style={{ fontSize: "0.78rem", color: "var(--text-muted)" }}>
                          {t.adminPanel.imagePreview}
                        </span>
                      </div>
                    )}
                    <div style={{ fontSize: "0.74rem", color: "var(--text-muted)", marginTop: 8 }}>
                      {t.adminPanel.imagePresets}
                    </div>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 6 }}>
                      {IMAGE_PRESETS.map((preset) => (
                        <button
                          key={preset.url}
                          type="button"
                          className={`size-pill ${image === preset.url ? "active" : ""}`}
                          onClick={() => setImage(preset.url)}
                        >
                          {lang === "ru" ? preset.labelRu : preset.labelUz}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="form-group">
                    <label className="form-label">{t.adminPanel.sizes}</label>
                    <div className="size-row" style={{ marginBottom: 8 }}>
                      {Array.from(new Set([...suggestedSizes, ...sizes])).map((sz) => (
                        <button
                          key={sz}
                          type="button"
                          className={`size-pill ${sizes.includes(sz) ? "active" : ""}`}
                          onClick={() => toggleSize(sz)}
                        >
                          {sz}
                        </button>
                      ))}
                    </div>
                    <div style={{ display: "flex", gap: 8 }}>
                      <input
                        type="text"
                        className="form-input"
                        placeholder={t.adminPanel.customSizePlaceholder}
                        value={customSize}
                        onChange={(e) => setCustomSize(e.target.value)}
                        style={{ padding: "7px 12px", fontSize: "0.82rem" }}
                      />
                      <button
                        type="button"
                        className="btn-secondary"
                        style={{ padding: "7px 14px" }}
                        onClick={handleAddCustomSize}
                      >
                        {t.adminPanel.addSize}
                      </button>
                    </div>
                  </div>

                  <div className="form-group">
                    <label className="form-label">{t.adminPanel.colors}</label>
                    <div className="color-row" style={{ marginBottom: 10 }}>
                      {COLOR_PALETTE.map((c) => {
                        const isActive = colors.some(
                          (sel) => sel.hex.toLowerCase() === c.hex.toLowerCase()
                        );
                        return (
                          <button
                            key={c.id}
                            type="button"
                            className={`color-swatch ${isActive ? "active" : ""}`}
                            style={{ backgroundColor: c.hex, width: 26, height: 26 }}
                            title={lang === "ru" ? c.ru : c.uz}
                            onClick={() => toggleColor(c)}
                          />
                        );
                      })}
                      {colors
                        .filter((c) => !COLOR_PALETTE.some((p) => p.hex.toLowerCase() === c.hex.toLowerCase()))
                        .map((c) => (
                          <button
                            key={c.id}
                            type="button"
                            className="color-swatch active"
                            style={{ backgroundColor: c.hex, width: 26, height: 26 }}
                            title={c.uz}
                            onClick={() => toggleColor(c)}
                          />
                        ))}
                    </div>
                    <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                      <input
                        type="color"
                        value={customColorHex}
                        onChange={(e) => setCustomColorHex(e.target.value)}
                        style={{ width: 38, height: 34, border: "none", background: "none", cursor: "pointer" }}
                      />
                      <input
                        type="text"
                        className="form-input"
                        placeholder={t.adminPanel.customColorName}
                        value={customColorName}
                        onChange={(e) => setCustomColorName(e.target.value)}
                        style={{ padding: "7px 12px", fontSize: "0.82rem" }}
                      />
                      <button
                        type="button"
                        className="btn-secondary"
                        style={{ padding: "7px 12px", whiteSpace: "nowrap" }}
                        onClick={handleAddCustomColor}
                      >
                        {t.adminPanel.addColor}
                      </button>
                    </div>
                  </div>

                  <div className="form-group">
                    <label className="form-label">{t.adminPanel.description}</label>
                    <textarea
                      rows={2}
                      className="form-textarea"
                      value={desc}
                      onChange={(e) => setDesc(e.target.value)}
                    />
                  </div>

                  <button
                    type="submit"
                    className="btn-primary"
                    style={{ width: "100%", opacity: isProcessingImage || isSaving ? 0.65 : 1 }}
                    disabled={isProcessingImage || isSaving}
                  >
                    <Plus size={16} />
                    <span>{t.adminPanel.submitAdd}</span>
                  </button>
                </form>
              </section>

              <section className="panel-box">
                <h2 style={{ fontFamily: "var(--font-serif)", fontSize: "1.6rem", margin: "0 0 12px" }}>
                  {t.adminPanel.listTitle} ({products.length})
                </h2>

                <div>
                  {products.map((p) => {
                    const title = lang === "ru" ? p.nameRu || p.nameUz : p.nameUz;
                    return (
                      <div key={p.id} className="admin-product-row">
                        <img src={p.image} alt={title} className="admin-product-thumb" />
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ fontWeight: 600, fontSize: "0.94rem" }}>{title}</div>
                          <div style={{ fontSize: "0.78rem", color: "var(--text-muted)", marginTop: 2 }}>
                            {p.category === "kiyim"
                              ? t.product.categoryClothing
                              : t.product.categoryFootwear}{" "}
                            •{" "}
                            <strong style={{ color: "var(--accent)" }}>
                              {formatPrice(p.price)} {t.product.currency}
                            </strong>
                          </div>
                          <div style={{ fontSize: "0.75rem", color: "var(--text-muted)", marginTop: 4 }}>
                            {t.product.size}: {p.sizes?.join(", ")}
                          </div>
                        </div>
                        <button
                          type="button"
                          className="delete-btn"
                          onClick={() => onDeleteProduct(p.id)}
                        >
                          <Trash2 size={14} />
                          <span>{t.adminPanel.deleteBtn}</span>
                        </button>
                      </div>
                    );
                  })}
                </div>
              </section>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
