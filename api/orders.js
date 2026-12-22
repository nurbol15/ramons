const KV_URL = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const KV_TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
const KEY = "ramons_orders_v1";

async function kvGet(key) {
  const res = await fetch(`${KV_URL}/get/${encodeURIComponent(key)}`, {
    headers: { Authorization: `Bearer ${KV_TOKEN}` },
  });
  if (!res.ok) return null;
  const data = await res.json();
  if (!data || data.result == null) return null;
  return typeof data.result === "string" ? JSON.parse(data.result) : data.result;
}

async function kvSet(key, value) {
  const res = await fetch(`${KV_URL}/set/${encodeURIComponent(key)}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${KV_TOKEN}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(JSON.stringify(value)),
  });
  return res.ok;
}

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");

  if (!KV_URL || !KV_TOKEN) {
    return res.status(200).json({ configured: false, orders: null });
  }

  try {
    if (req.method === "GET") {
      const orders = (await kvGet(KEY)) || [];
      return res.status(200).json({ configured: true, orders });
    }

    if (req.method === "POST") {
      const body = typeof req.body === "string" ? JSON.parse(req.body) : req.body || {};

      if (body.action === "place" && body.order) {
        const current = (await kvGet(KEY)) || [];
        const next = [body.order, ...current];
        await kvSet(KEY, next);
        return res.status(200).json({ configured: true, orders: next });
      }

      if (body.action === "accept" && body.orderId) {
        const current = (await kvGet(KEY)) || [];
        const next = current.map((o) =>
          o.id === body.orderId ? { ...o, status: "accepted" } : o
        );
        await kvSet(KEY, next);
        return res.status(200).json({ configured: true, orders: next });
      }

      if (body.action === "delete" && body.orderId) {
        const current = (await kvGet(KEY)) || [];
        const next = current.filter((o) => o.id !== body.orderId);
        await kvSet(KEY, next);
        return res.status(200).json({ configured: true, orders: next });
      }

      if (Array.isArray(body.orders)) {
        await kvSet(KEY, body.orders);
        return res.status(200).json({ configured: true, orders: body.orders });
      }

      return res.status(400).json({ error: "Invalid request" });
    }

    return res.status(405).json({ error: "Method not allowed" });
  } catch (err) {
    return res.status(500).json({ error: err.message || "Server error" });
  }
}
