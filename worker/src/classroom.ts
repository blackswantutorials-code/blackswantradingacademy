// BLACKSWAN Learning Platform — LiveKit classroom routes.
// Uses the existing D1 schema and session cookie. No production trading APIs are touched.
export interface ClassroomEnv {
  DB: D1Database;
  LIVEKIT_API_KEY?: string;
  LIVEKIT_API_SECRET?: string;
  LIVEKIT_URL?: string;
}
interface ClassroomUser {
  id: string; full_name: string; role: "super_admin" | "admin" | "teacher" | "student"; status: string;
}
const SESSION_COOKIE = "__Host-blackswan_session";
function response(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), { status, headers: {
    "content-type": "application/json; charset=utf-8", "cache-control": "no-store"
  }});
}
function error(message: string, status = 400): Response { return response({ success: false, message }, status); }
function b64url(data: Uint8Array): string {
  let raw = ""; for (const b of data) raw += String.fromCharCode(b);
  return btoa(raw).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}
function cookieValue(request: Request): string | null {
  for (const part of (request.headers.get("cookie") || "").split(";")) {
    const pair = part.trim().split("=");
    if (pair[0] === SESSION_COOKIE) return pair.slice(1).join("=") || null;
  }
  return null;
}
async function currentUser(request: Request, env: ClassroomEnv): Promise<ClassroomUser | null> {
  const token = cookieValue(request); if (!token) return null;
  const bytes = new TextEncoder().encode(token);
  const hash = b64url(new Uint8Array(await crypto.subtle.digest("SHA-256", bytes)));
  const user = await env.DB.prepare(
    "SELECT u.id,u.full_name,u.role,u.status FROM auth_sessions s JOIN users u ON u.id=s.user_id " +
    "WHERE s.token_hash=? AND s.revoked_at IS NULL AND julianday(s.expires_at)>julianday('now') LIMIT 1"
  ).bind(hash).first<ClassroomUser>();
  return user?.status === "active" ? user : null;
}
async function readBody(request: Request): Promise<Record<string, unknown> | null> {
  const length = Number(request.headers.get("content-length") || "0");
  if (length > 12000) return null;
  try { const v = await request.json(); return v && typeof v === "object" && !Array.isArray(v) ? v as Record<string, unknown> : null; }
  catch { return null; }
}
function str(v: unknown, max = 180): string { return typeof v === "string" ? v.trim().slice(0, max) : ""; }
function b64json(v: unknown): string { return b64url(new TextEncoder().encode(JSON.stringify(v))); }
async function livekitToken(env: ClassroomEnv, user: ClassroomUser, room: string, canPublish: boolean): Promise<string> {
  const now = Math.floor(Date.now() / 1000);
  const header = b64json({ alg: "HS256", typ: "JWT" });
  const payload = b64json({
    iss: env.LIVEKIT_API_KEY, sub: user.id, name: user.full_name,
    nbf: now - 5, iat: now, exp: now + 3600,
    video: { roomJoin: true, room, canPublish, canSubscribe: true, canPublishData: true }
  });
  const signingInput = header + "." + payload;
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(env.LIVEKIT_API_SECRET!),
    { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const signature = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(signingInput));
  return signingInput + "." + b64url(new Uint8Array(signature));
}
async function isTeacherForBatch(env: ClassroomEnv, user: ClassroomUser, batchId: string): Promise<boolean> {
  if (user.role === "admin" || user.role === "super_admin") return true;
  if (user.role !== "teacher") return false;
  const row = await env.DB.prepare("SELECT 1 AS ok FROM batch_teachers WHERE batch_id=? AND teacher_id=? LIMIT 1")
    .bind(batchId, user.id).first<{ok:number}>();
  return !!row;
}
export async function handleClassroomRoute(request: Request, env: ClassroomEnv): Promise<Response | null> {
  const url = new URL(request.url), path = url.pathname.replace(/\/+$/, "") || "/";
  const method = request.method.toUpperCase();
  if (!path.startsWith("/api/classroom/")) return null;
  const user = await currentUser(request, env);
  if (!user) return error("Authentication required", 401);
  if (!env.LIVEKIT_API_KEY || !env.LIVEKIT_API_SECRET || !env.LIVEKIT_URL) {
    return error("Live classroom is not configured. Contact academy support.", 503);
  }

  if (path === "/api/classroom/meetings" && method === "GET") {
    const result = await env.DB.prepare(
      "SELECT m.id,m.batch_id,m.title,m.description,m.starts_at,m.ends_at,m.status,m.recording_enabled,b.name AS batch_name " +
      "FROM live_meetings m JOIN batches b ON b.id=m.batch_id " +
      "WHERE (? IN ('admin','super_admin') OR EXISTS (SELECT 1 FROM enrollments e WHERE e.batch_id=m.batch_id AND e.student_id=? AND e.status='active') " +
      "OR EXISTS (SELECT 1 FROM batch_teachers t WHERE t.batch_id=m.batch_id AND t.teacher_id=?)) " +
      "ORDER BY m.starts_at DESC LIMIT 100"
    ).bind(user.role, user.id, user.id).all();
    return response({ success: true, meetings: result.results || [] });
  }

  if (path === "/api/classroom/meetings" && method === "POST") {
    const data = await readBody(request); if (!data) return error("Invalid or oversized JSON body");
    const batchId = str(data.batch_id, 80), title = str(data.title, 160);
    const startsAt = str(data.starts_at, 40), endsAt = str(data.ends_at, 40);
    if (!batchId || title.length < 2 || !startsAt || !Number.isFinite(Date.parse(startsAt))) {
      return error("Provide batch_id, meeting title, and a valid starts_at date");
    }
    if (endsAt && !Number.isFinite(Date.parse(endsAt))) return error("Invalid ends_at date");
    if (!(await isTeacherForBatch(env, user, batchId))) return error("You are not assigned to this batch", 403);
    const batch = await env.DB.prepare("SELECT id FROM batches WHERE id=? AND status IN ('upcoming','active')").bind(batchId).first<{id:string}>();
    if (!batch) return error("Active or upcoming batch not found", 404);
    const id = crypto.randomUUID(), room = "bs-" + id.replace(/-/g, "");
    const recording = data.recording_enabled === false ? 0 : 1;
    await env.DB.prepare(
      "INSERT INTO live_meetings (id,batch_id,title,description,starts_at,ends_at,status,provider,provider_room_name,host_user_id,recording_enabled) " +
      "VALUES (?,?,?,?,?,?,'scheduled','livekit',?,?,?)"
    ).bind(id, batchId, title, str(data.description, 1000) || null, new Date(startsAt).toISOString(),
      endsAt ? new Date(endsAt).toISOString() : null, room, user.id, recording).run();
    await env.DB.prepare("INSERT INTO audit_logs (id,actor_user_id,action,entity_type,entity_id) VALUES (?,?,?,'live_meeting',?)")
      .bind(crypto.randomUUID(), user.id, "classroom_meeting_created", id).run();
    return response({ success: true, meeting: { id, batch_id: batchId, title, starts_at: new Date(startsAt).toISOString(), status: "scheduled" } }, 201);
  }

  const joinMatch = path.match(/^\/api\/classroom\/meetings\/([0-9a-f-]+)\/token$/i);
  if (joinMatch && method === "POST") {
    const meeting = await env.DB.prepare(
      "SELECT id,batch_id,title,status,provider_room_name,host_user_id FROM live_meetings WHERE id=? LIMIT 1"
    ).bind(joinMatch[1]).first<{id:string;batch_id:string;title:string;status:string;provider_room_name:string;host_user_id:string}>();
    if (!meeting || !["scheduled","live"].includes(meeting.status)) return error("Class is not available", 404);
    const host = meeting.host_user_id === user.id;
    const teacher = await isTeacherForBatch(env, user, meeting.batch_id);
    const admin = user.role === "admin" || user.role === "super_admin";
    if (!host && !teacher && !admin) {
      const enrollment = await env.DB.prepare(
        "SELECT 1 AS ok FROM enrollments WHERE student_id=? AND batch_id=? AND status='active' " +
        "AND (starts_at IS NULL OR julianday(starts_at)<=julianday('now')) " +
        "AND (ends_at IS NULL OR julianday(ends_at)>julianday('now')) LIMIT 1"
      ).bind(user.id, meeting.batch_id).first<{ok:number}>();
      if (!enrollment) return error("Active enrollment in this batch is required", 403);
    }
    const token = await livekitToken(env, user, meeting.provider_room_name, host || teacher || admin);
    return response({ success: true, server_url: env.LIVEKIT_URL, token, room_name: meeting.provider_room_name,
      meeting: { id: meeting.id, title: meeting.title }, token_expires_in: 3600 });
  }
  return error("Classroom endpoint not found", 404);
}
