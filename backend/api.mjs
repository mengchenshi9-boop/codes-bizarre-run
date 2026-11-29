// The site's own API, served by worker.mjs before the asset layer.
//
//   GET  /api/health          a plain "the Worker is alive" answer
//   POST /api/_site/contact   the contact form's message, kept in D1
//   POST /api/_site/events    the pages' own event log, kept in D1
//
// Rows follow the shapes the owner's Studio inbox and data view read:
//   shipsite_contact_messages (id, path, payload, created_at)
//   shipsite_events           (id, name, path, props, occurred_at)

const JSON_HEADERS = {
  "Content-Type": "application/json; charset=utf-8",
  "Cache-Control": "no-store",
};

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const EVENT_NAME = /^[a-z][a-z0-9_]{1,39}$/;

function json(body, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: JSON_HEADERS });
}

function randomId(prefix) {
  const bytes = new Uint8Array(8);
  crypto.getRandomValues(bytes);
  return prefix + Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

// A cheap per-isolate throttle. It is not a security boundary, only a way to
// stop one client filling the table with a loop; the table itself is small.
const buckets = new Map();
function throttled(key, limit, windowMs) {
  const now = Date.now();
  const hit = buckets.get(key);
  if (!hit || now - hit.start > windowMs) {
    buckets.set(key, { start: now, count: 1 });
    return false;
  }
  hit.count += 1;
  return hit.count > limit;
}

function clientKey(request) {
  const qa = request.headers.get("x-shipsite-qa-visit");
  if (qa) return `qa:${qa}`;
  return request.headers.get("cf-connecting-ip") ?? "anon";
}

// The Worker can be pointed at a fresh D1 database (a new environment, a local
// dev run, a restore). The two tables are tiny and fixed, so the API makes sure
// they exist before the first write; CREATE TABLE IF NOT EXISTS is a no-op once
// the SQL migrations have created them.
const schemaReady = new WeakSet();
async function ensureSchema(env) {
  if (!env.DB || schemaReady.has(env.DB)) return;
  await env.DB.batch([
    env.DB.prepare(
      "CREATE TABLE IF NOT EXISTS shipsite_contact_messages (id TEXT PRIMARY KEY, path TEXT NOT NULL, payload TEXT NOT NULL, created_at TEXT NOT NULL)",
    ),
    env.DB.prepare(
      "CREATE TABLE IF NOT EXISTS shipsite_events (id TEXT PRIMARY KEY, name TEXT NOT NULL, path TEXT NOT NULL, props TEXT NOT NULL, occurred_at TEXT NOT NULL)",
    ),
  ]);
  schemaReady.add(env.DB);
}

async function readJson(request) {
  try {
    const body = await request.json();
    return body && typeof body === "object" ? body : null;
  } catch {
    return null;
  }
}

async function handleContact(request, env) {
  if (request.method !== "POST") return json({ ok: false, error: "method_not_allowed" }, 405);
  if (throttled(`contact:${clientKey(request)}`, 5, 10 * 60 * 1000)) {
    return json({ ok: false, error: "rate_limited" }, 429);
  }
  const body = await readJson(request);
  if (!body) return json({ ok: false, error: "invalid_json" }, 400);

  const email = String(body.email ?? "").trim();
  const message = String(body.message ?? "").trim();
  const name = String(body.name ?? "").trim();
  if (!EMAIL.test(email) || message.length < 2) {
    return json({ ok: false, error: "invalid_fields" }, 400);
  }
  if (message.length > 5000 || name.length > 200 || email.length > 320) {
    return json({ ok: false, error: "too_long" }, 400);
  }

  const path = String(body.path ?? "/contact/").slice(0, 200);
  const payload = JSON.stringify({ name, email, message });
  const id = randomId("msg_");
  const createdAt = new Date().toISOString();

  if (!env.DB) return json({ ok: false, error: "storage_unavailable" }, 503);
  try {
    await ensureSchema(env);
    await env.DB
      .prepare("INSERT INTO shipsite_contact_messages (id, path, payload, created_at) VALUES (?, ?, ?, ?)")
      .bind(id, path, payload, createdAt)
      .run();
  } catch (error) {
    console.error("contact_insert_failed", error?.message ?? error);
    return json({ ok: false, error: "storage_unavailable" }, 503);
  }
  return json({ ok: true, id });
}

async function handleEvent(request, env) {
  if (request.method !== "POST") return json({ ok: false, error: "method_not_allowed" }, 405);
  if (throttled(`event:${clientKey(request)}`, 120, 60 * 1000)) {
    return json({ ok: false, error: "rate_limited" }, 429);
  }
  const body = await readJson(request);
  if (!body) return json({ ok: false, error: "invalid_json" }, 400);

  const name = String(body.name ?? "");
  if (!EVENT_NAME.test(name)) return json({ ok: false, error: "invalid_name" }, 400);

  const path = String(body.path ?? "/").slice(0, 300);
  let props = {};
  if (body.props && typeof body.props === "object" && !Array.isArray(body.props)) {
    props = Object.fromEntries(
      Object.entries(body.props)
        .slice(0, 12)
        .map(([k, v]) => [String(k).slice(0, 40), typeof v === "object" && v !== null ? String(v).slice(0, 120) : v]),
    );
  }

  if (!env.DB) return json({ ok: false, error: "storage_unavailable" }, 503);
  try {
    await ensureSchema(env);
    await env.DB
      .prepare("INSERT INTO shipsite_events (id, name, path, props, occurred_at) VALUES (?, ?, ?, ?, ?)")
      .bind(randomId("evt_"), name, path, JSON.stringify(props), new Date().toISOString())
      .run();
  } catch (error) {
    console.error("event_insert_failed", error?.message ?? error);
    return json({ ok: false, error: "storage_unavailable" }, 503);
  }
  return json({ ok: true });
}

/** Answers an /api/ request, or null when the path is not one of the site's. */
export async function handleApiRequest(request, env) {
  const path = new URL(request.url).pathname.replace(/\/+$/, "") || "/";
  if (!path.startsWith("/api/")) return null;

  if (path === "/api/health") {
    if (request.method !== "GET" && request.method !== "HEAD") {
      return json({ ok: false, error: "method_not_allowed" }, 405);
    }
    return json({ ok: true, service: "codes-bizarre-run" });
  }
  if (path === "/api/_site/contact") return handleContact(request, env);
  if (path === "/api/_site/events") return handleEvent(request, env);

  return json({ ok: false, error: "not_found" }, 404);
}
