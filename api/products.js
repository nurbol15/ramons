function resolveKvConfig() {
  const url =
    process.env.KV_REST_API_URL ||
    process.env.UPSTASH_REDIS_REST_URL ||
    process.env.UPSTASH_KV_CINEREOUS_ENVELOPE_KV_REST_API_URL ||
    Object.entries(process.env).find(([k, v]) => k.endsWith("_KV_REST_API_URL") && v)?.[1];

  const token =
    process.env.KV_REST_API_TOKEN ||
    process.env.UPSTASH_REDIS_REST_TOKEN ||
    process.env.UPSTASH_KV_CINEREOUS_ENVELOPE_KV_REST_API_TOKEN ||
    Object.entries(process.env).find(([k, v]) => k.endsWith("_KV_REST_API_TOKEN") && v)?.[1];

  return { url, token };
}

const KEY = "ramons_products_v1";

async function kvGet(kvUrl, kvToken, key) {
  const res = await fetch(`${kvUrl}/get/${encodeURIComponent(key)}`, {
    headers: { Authorization: `Bearer ${kvToken}` },
  });
  if (!res.ok) return null;
  const data = await res.json();
  if (!data || data.result == null) return null;
  let parsed = data.result;
  while (typeof parsed === "string") {
    try {
      parsed = JSON.parse(parsed);
    } catch {
      break;
    }
  }
  if (!Array.isArray(parsed)) return null;
  return parsed.filter((item) => item && typeof item === "object" && !Array.isArray(item));
}

async function kvSet(kvUrl, kvToken, key, value) {
  const res = await fetch(kvUrl, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${kvToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(["SET", key, JSON.stringify(value)]),
  });
  return res.ok;
}

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate, proxy-revalidate");
  const { url: KV_URL, token: KV_TOKEN } = resolveKvConfig();

  if (!KV_URL || !KV_TOKEN) {
    return res.status(200).json({ configured: false, products: null });
  }

  try {
    if (req.method === "GET") {
      const products = await kvGet(KV_URL, KV_TOKEN, KEY);
      return res.status(200).json({ configured: true, products });
    }

    if (req.method === "POST") {
      const body = typeof req.body === "string" ? JSON.parse(req.body) : req.body || {};

      if (body.action === "add" && body.product) {
        const current = (await kvGet(KV_URL, KV_TOKEN, KEY)) || [];
        const next = [body.product, ...current.filter((p) => p.id !== body.product.id)];
        const ok = await kvSet(KV_URL, KV_TOKEN, KEY, next);
        if (!ok) return res.status(500).json({ error: "Failed to save product to KV" });
        return res.status(200).json({ configured: true, products: next });
      }

      if (body.action === "delete" && body.productId) {
        const current = (await kvGet(KV_URL, KV_TOKEN, KEY)) || [];
        const next = current.filter((p) => p.id !== body.productId);
        const ok = await kvSet(KV_URL, KV_TOKEN, KEY, next);
        if (!ok) return res.status(500).json({ error: "Failed to delete product from KV" });
        return res.status(200).json({ configured: true, products: next });
      }

      if (Array.isArray(body.products)) {
        const ok = await kvSet(KV_URL, KV_TOKEN, KEY, body.products);
        if (!ok) return res.status(500).json({ error: "Failed to save products to KV" });
        return res.status(200).json({ configured: true, products: body.products });
      }

      return res.status(400).json({ error: "Invalid products payload" });
    }

    return res.status(405).json({ error: "Method not allowed" });
  } catch (err) {
    return res.status(500).json({ error: err.message || "Server error" });
  }
}
