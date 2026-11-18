// Yathra notification relay
// Sends real SMS (Notify.lk) and email (Resend) for the Yathra web app,
// keeping provider API keys on the server. Node.js 18+, no dependencies.
import http from "node:http";

const {
  PORT = 8787,
  RELAY_KEY = "",                 // shared key the app sends in X-Relay-Key
  ALLOWED_ORIGINS = "",           // comma-separated, e.g. https://you.github.io
  NOTIFYLK_USER_ID = "",
  NOTIFYLK_API_KEY = "",
  NOTIFYLK_SENDER_ID = "NotifyDEMO",
  RESEND_API_KEY = "",
  EMAIL_FROM = "Yathra <onboarding@resend.dev>",
  RATE_PER_MIN = "30",
} = process.env;

const allowed = ALLOWED_ORIGINS.split(",").map((s) => s.trim()).filter(Boolean);
const hits = new Map();

function cors(req, res) {
  const origin = req.headers.origin || "";
  if (!allowed.length || allowed.includes(origin)) res.setHeader("Access-Control-Allow-Origin", origin || "*");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, X-Relay-Key");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Vary", "Origin");
}
function json(res, code, obj) {
  res.writeHead(code, { "Content-Type": "application/json" });
  res.end(JSON.stringify(obj));
}

async function sendSMS(to, message) {
  if (!NOTIFYLK_USER_ID || !NOTIFYLK_API_KEY) throw new Error("SMS is not configured on the relay");
  if (!/^94\d{9}$/.test(to)) throw new Error("Phone number must look like 94XXXXXXXXX");
  const url = new URL("https://app.notify.lk/api/v1/send");
  url.search = new URLSearchParams({
    user_id: NOTIFYLK_USER_ID, api_key: NOTIFYLK_API_KEY, sender_id: NOTIFYLK_SENDER_ID,
    to, message: message.slice(0, 621),
  });
  const r = await fetch(url, { method: "POST" });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || j.status !== "success") throw new Error("Notify.lk: " + (j.message || j.status || r.status));
  return "notify.lk";
}

async function sendEmail(to, subject, text) {
  if (!RESEND_API_KEY) throw new Error("Email is not configured on the relay");
  if (!/^\S+@\S+\.\S+$/.test(to)) throw new Error("Invalid email address");
  const r = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: EMAIL_FROM, to: [to], subject: String(subject).slice(0, 200), text: String(text).slice(0, 5000) }),
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error("Resend: " + (j.message || r.status));
  return "resend";
}

http.createServer(async (req, res) => {
  cors(req, res);
  if (req.method === "OPTIONS") { res.writeHead(204); return res.end(); }
  if (req.method === "GET" && req.url === "/health")
    return json(res, 200, { ok: true, sms: !!NOTIFYLK_API_KEY, email: !!RESEND_API_KEY });
  if (req.method !== "POST" || req.url !== "/notify") return json(res, 404, { ok: false, error: "Not found" });

  const origin = req.headers.origin || "";
  if (allowed.length && !allowed.includes(origin)) return json(res, 403, { ok: false, error: "Origin not allowed" });
  if (RELAY_KEY && req.headers["x-relay-key"] !== RELAY_KEY) return json(res, 401, { ok: false, error: "Wrong relay key" });

  const ip = String(req.headers["x-forwarded-for"] || req.socket.remoteAddress || "").split(",")[0].trim();
  const now = Date.now(), recent = (hits.get(ip) || []).filter((t) => now - t < 60_000);
  if (recent.length >= Number(RATE_PER_MIN)) return json(res, 429, { ok: false, error: "Too many requests" });
  recent.push(now); hits.set(ip, recent);

  let body = "";
  for await (const chunk of req) { body += chunk; if (body.length > 20_000) return json(res, 413, { ok: false, error: "Message too large" }); }
  let m;
  try { m = JSON.parse(body); } catch { return json(res, 400, { ok: false, error: "Invalid JSON" }); }

  try {
    let provider;
    if (m.channel === "sms") provider = await sendSMS(String(m.to || ""), String(m.message || ""));
    else if (m.channel === "email") provider = await sendEmail(String(m.to || ""), m.subject || "Yathra", m.text || "");
    else return json(res, 400, { ok: false, error: "channel must be sms or email" });
    json(res, 200, { ok: true, provider });
  } catch (e) {
    json(res, 502, { ok: false, error: e.message });
  }
}).listen(Number(PORT), () => console.log(`Yathra relay listening on :${PORT}`));
