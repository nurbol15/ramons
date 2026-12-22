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

const KEY = "ramons_orders_v1";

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
  if (!Array.isArray(parsed)) return [];
  // Filter out any corrupted string-spread entries from earlier double-stringified saves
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
  res.setHeader("Cache-Control", "no-store");
  const { url: KV_URL, token: KV_TOKEN } = resolveKvConfig();

  if (!KV_URL || !KV_TOKEN) {
    return res.status(200).json({ configured: false, orders: null });
  }

  try {
    if (req.method === "GET") {
      const orders = (await kvGet(KV_URL, KV_TOKEN, KEY)) || [];
      return res.status(200).json({ configured: true, orders });
    }

    if (req.method === "POST") {
      const body = typeof req.body === "string" ? JSON.parse(req.body) : req.body || {};

      if (body.action === "place" && body.order) {
        const current = (await kvGet(KV_URL, KV_TOKEN, KEY)) || [];
        const next = [body.order, ...current];
        await kvSet(KV_URL, KV_TOKEN, KEY, next);
        return res.status(200).json({ configured: true, orders: next });
      }

      if (body.action === "accept" && body.orderId) {
        const current = (await kvGet(KV_URL, KV_TOKEN, KEY)) || [];
        const next = current.map((o) =>
          o.id === body.orderId ? { ...o, status: "accepted" } : o
        );
        await kvSet(KV_URL, KV_TOKEN, KEY, next);
        return res.status(200).json({ configured: true, orders: next });
      }

      if (body.action === "delete" && body.orderId) {
        const current = (await kvGet(KV_URL, KV_TOKEN, KEY)) || [];
        const next = current.filter((o) => o.id !== body.orderId);
        await kvSet(KV_URL, KV_TOKEN, KEY, next);
        return res.status(200).json({ configured: true, orders: next });
      }

      if (Array.isArray(body.orders)) {
        await kvSet(KV_URL, KV_TOKEN, KEY, body.orders);
        return res.status(200).json({ configured: true, orders: body.orders });
      }

      return res.status(400).json({ error: "Invalid request" });
    }

    return res.status(405).json({ error: "Method not allowed" });
  } catch (err) {
    return res.status(500).json({ error: err.message || "Server error" });
  }
}
