export async function fetchCloudOrders() {
  try {
    const res = await fetch("/api/orders", { cache: "no-store" });
    if (!res.ok) return { configured: false, orders: null };
    return await res.json();
  } catch {
    return { configured: false, orders: null };
  }
}

export async function postCloudOrderAction(payload) {
  try {
    const res = await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

export async function fetchCloudProducts() {
  try {
    const res = await fetch("/api/products", { cache: "no-store" });
    if (!res.ok) return { configured: false, products: null };
    return await res.json();
  } catch {
    return { configured: false, products: null };
  }
}

export async function saveCloudProducts(products) {
  try {
    const res = await fetch("/api/products", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ products }),
    });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}
