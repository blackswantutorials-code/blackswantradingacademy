import { ADMIN_HTML } from "./admin";
import { handleClassroomRoute } from "./classroom";
export interface Env {
  DB: D1Database;
  APP_ORIGIN?: string;
  BOOTSTRAP_ADMIN_KEY?: string;
  SESSION_DAYS?: string;
}
type Role = "super_admin" | "admin" | "teacher" | "student";
type Status = "pending" | "active" | "suspended" | "disabled";
interface UserRow {
  id: string; full_name: string; email: string | null; phone: string | null;
  role: Role; status: Status; created_at: string;
}
const COOKIE = "__Host-blackswan_session";
const MAX_BODY = 16384;
function json(data: unknown, status = 200, headers: HeadersInit = {}): Response {
  return new Response(JSON.stringify(data), { status, headers: {
    "content-type": "application/json; charset=utf-8", "cache-control": "no-store", ...headers
  }});
}
function fail(message: string, status = 400): Response {
  return json({ success: false, message }, status);
}
function b64url(bytes: Uint8Array): string {
  let s = ""; for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}
function unb64url(s: string): Uint8Array {
  s = s.replace(/-/g, "+").replace(/_/g, "/");
  const b = atob(s + "=".repeat((4 - s.length % 4) % 4));
  return Uint8Array.from(b, c => c.charCodeAt(0));
}
async function digest(value: string): Promise<string> {
  return b64url(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value))));
}
async function passwordHash(password: string): Promise<string> {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt, iterations: 210000 }, key, 256);
  return "pbkdf2$210000$" + b64url(salt) + "$" + b64url(new Uint8Array(bits));
}
async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const parts = stored.split("$");
  if (parts.length !== 4 || parts[0] !== "pbkdf2") return false;
  const iterations = Number(parts[1]);
  if (!Number.isInteger(iterations) || iterations < 100000 || iterations > 1000000) return false;
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: unb64url(parts[2]), iterations }, key, 256);
  const actual = new Uint8Array(bits), expected = unb64url(parts[3]);
  if (actual.length !== expected.length) return false;
  let diff = 0; for (let i = 0; i < actual.length; i++) diff |= actual[i] ^ expected[i];
  return diff === 0;
}
function cookie(request: Request): string | null {
  for (const item of (request.headers.get("cookie") || "").split(";")) {
    const pair = item.trim().split("=");
    if (pair[0] === COOKIE) return pair.slice(1).join("=") || null;
  }
  return null;
}
function setCookie(token: string, days: number): string {
  return COOKIE + "=" + token + "; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=" + (days * 86400);
}
function clearCookie(): string {
  return COOKIE + "=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0";
}
async function body(request: Request): Promise<Record<string, unknown> | null> {
  if (Number(request.headers.get("content-length") || "0") > MAX_BODY) return null;
  try { const v = await request.json(); return v && typeof v === "object" && !Array.isArray(v) ? v as Record<string, unknown> : null; }
  catch { return null; }
}
function str(value: unknown, max = 200): string { return typeof value === "string" ? value.trim().slice(0, max) : ""; }
function email(value: unknown): string { return str(value, 254).toLowerCase(); }
function safeUser(user: UserRow): UserRow {
  return { id:user.id, full_name:user.full_name, email:user.email, phone:user.phone, role:user.role, status:user.status, created_at:user.created_at };
}
function originOK(request: Request, env: Env): boolean {
  const origin = request.headers.get("origin");
  return !origin || !env.APP_ORIGIN || origin === env.APP_ORIGIN;
}
function cors(request: Request, env: Env): HeadersInit {
  const origin = request.headers.get("origin");
  if (!origin || !env.APP_ORIGIN || origin !== env.APP_ORIGIN) return { vary: "Origin" };
  return { "access-control-allow-origin":env.APP_ORIGIN, "access-control-allow-credentials":"true",
    "access-control-allow-methods":"GET, POST, PATCH, OPTIONS", "access-control-allow-headers":"Content-Type", vary:"Origin" };
}
async function sessionUser(request: Request, env: Env): Promise<UserRow | null> {
  const token = cookie(request); if (!token) return null;
  const tokenHash = await digest(token);
  const user = await env.DB.prepare(
    "SELECT u.id,u.full_name,u.email,u.phone,u.role,u.status,u.created_at FROM auth_sessions s " +
    "JOIN users u ON u.id=s.user_id WHERE s.token_hash=? AND s.revoked_at IS NULL " +
    "AND julianday(s.expires_at)>julianday('now') LIMIT 1"
  ).bind(tokenHash).first<UserRow>();
  if (!user || user.status !== "active") return null;
  await env.DB.prepare("UPDATE auth_sessions SET last_seen_at=CURRENT_TIMESTAMP WHERE token_hash=?").bind(tokenHash).run();
  return user;
}
async function adminUser(request: Request, env: Env): Promise<UserRow | null> {
  const u = await sessionUser(request, env);
  return u && (u.role === "admin" || u.role === "super_admin") ? u : null;
}
async function newSession(userId: string, env: Env): Promise<{token:string;days:number}> {
  const token = b64url(crypto.getRandomValues(new Uint8Array(32)));
  const n = Number(env.SESSION_DAYS || "7");
  const days = Number.isInteger(n) && n >= 1 && n <= 30 ? n : 7;
  const expiry = new Date(Date.now() + days * 86400000).toISOString();
  await env.DB.prepare("INSERT INTO auth_sessions (id,user_id,token_hash,expires_at) VALUES (?,?,?,?)")
    .bind(crypto.randomUUID(), userId, await digest(token), expiry).run();
  return {token,days};
}
async function route(request: Request, env: Env): Promise<Response> {
  const url = new URL(request.url), path = url.pathname.replace(/\/+$/, "") || "/";
  const method = request.method.toUpperCase();
  if (method === "OPTIONS") return new Response(null,{status:204,headers:cors(request,env)});
  if (path === "/api/health" && method === "GET") return json({success:true,service:"blackswan-learning-api",status:"ok"});
  if (path === "/admin" && method === "GET") return new Response(ADMIN_HTML, { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store", "x-content-type-options": "nosniff", "referrer-policy": "no-referrer" } });
  if (!originOK(request,env)) return fail("Origin not allowed",403);

  if (path === "/api/auth/register" && method === "POST") {
    const data = await body(request); if (!data) return fail("Invalid or oversized JSON body");
    const name = str(data.full_name,120), mail = email(data.email), phone = str(data.phone,20).replace(/[^\d+]/g,"");
    const pass = typeof data.password === "string" ? data.password : "";
    if (name.length < 2) return fail("Full name must contain at least 2 characters");
    if (!mail && !phone) return fail("Enter an email address or phone number");
    if (mail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail)) return fail("Enter a valid email address");
    if (phone && !/^\+?\d{10,15}$/.test(phone)) return fail("Enter a valid phone number");
    if (pass.length < 10 || pass.length > 128) return fail("Password must be 10 to 128 characters");
    try {
      const id = crypto.randomUUID();
      await env.DB.prepare("INSERT INTO users (id,full_name,email,phone,password_hash,role,status) VALUES (?,?,?,?,?,'student','pending')")
        .bind(id,name,mail || null,phone || null,await passwordHash(pass)).run();
      return json({success:true,message:"Registration received. Your account will be available after academy approval.",user_id:id},201);
    } catch { return fail("An account with this email or phone may already exist",409); }
  }

  if (path === "/api/auth/login" && method === "POST") {
    const data = await body(request); if (!data) return fail("Invalid or oversized JSON body");
    const identifier = str(data.identifier,254).toLowerCase(), pass = typeof data.password === "string" ? data.password : "";
    if (!identifier || !pass) return fail("Enter your email/phone and password");
    const user = await env.DB.prepare(
      "SELECT id,full_name,email,phone,password_hash,role,status,created_at FROM users WHERE lower(email)=? OR phone=? LIMIT 1"
    ).bind(identifier,identifier).first<UserRow & {password_hash:string|null}>();
    if (!user?.password_hash || !(await verifyPassword(pass,user.password_hash))) return fail("Invalid login details",401);
    if (user.status !== "active") return fail(user.status === "pending" ? "Your account is awaiting academy approval" : "This account is not active. Contact the academy.",403);
    const s = await newSession(user.id,env);
    return json({success:true,user:safeUser(user)},200,{"set-cookie":setCookie(s.token,s.days)});
  }

  if (path === "/api/auth/me" && method === "GET") {
    const u = await sessionUser(request,env);
    return u ? json({success:true,user:safeUser(u)}) : fail("Authentication required",401);
  }

  if (path === "/api/auth/logout" && method === "POST") {
    const token = cookie(request);
    if (token) await env.DB.prepare("UPDATE auth_sessions SET revoked_at=CURRENT_TIMESTAMP WHERE token_hash=? AND revoked_at IS NULL")
      .bind(await digest(token)).run();
    return json({success:true,message:"Signed out"},200,{"set-cookie":clearCookie()});
  }

  if (path === "/api/admin/bootstrap/status" && method === "GET") {
    if (!env.BOOTSTRAP_ADMIN_KEY) return json({success:true,enabled:false});
    const count = await env.DB.prepare("SELECT COUNT(*) AS total FROM users WHERE role IN ('super_admin','admin')").first<{total:number}>();
    return json({success:true,enabled:(count?.total || 0) === 0});
  }

  if (path === "/api/admin/bootstrap" && method === "POST") {
    if (!env.BOOTSTRAP_ADMIN_KEY) return fail("Admin bootstrap is not configured",503);
    const key = request.headers.get("x-bootstrap-key") || "";
    if (key.length !== env.BOOTSTRAP_ADMIN_KEY.length || key !== env.BOOTSTRAP_ADMIN_KEY) return fail("Invalid bootstrap key",401);
    const data = await body(request); if (!data) return fail("Invalid or oversized JSON body");
    const name = str(data.full_name,120), mail = email(data.email), pass = typeof data.password === "string" ? data.password : "";
    if (name.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail)) return fail("Provide a valid name and email");
    if (pass.length < 12 || pass.length > 128) return fail("Admin password must be 12 to 128 characters");
    const count = await env.DB.prepare("SELECT COUNT(*) AS total FROM users WHERE role IN ('super_admin','admin')").first<{total:number}>();
    if ((count?.total || 0) > 0) return fail("An administrator already exists. Remove BOOTSTRAP_ADMIN_KEY from Worker secrets.",409);
    try {
      const id = crypto.randomUUID();
      await env.DB.prepare("INSERT INTO users (id,full_name,email,password_hash,role,status) VALUES (?,?,?,?,'super_admin','active')")
        .bind(id,name,mail,await passwordHash(pass)).run();
      return json({success:true,message:"Super admin created. Remove BOOTSTRAP_ADMIN_KEY from Worker secrets now.",user_id:id},201);
    } catch { return fail("Could not create administrator. Check whether the email is already registered.",409); }
  }

  if (path === "/api/admin/students" && method === "GET") {
    if (!(await adminUser(request,env))) return fail("Administrator access required",403);
    const result = await env.DB.prepare("SELECT id,full_name,email,phone,role,status,created_at FROM users WHERE role='student' ORDER BY created_at DESC LIMIT 100").all<UserRow>();
    return json({success:true,students:result.results || []});
  }

  const match = path.match(/^\/api\/admin\/students\/([0-9a-f-]+)\/status$/i);
  if (match && method === "PATCH") {
    const admin = await adminUser(request,env); if (!admin) return fail("Administrator access required",403);
    const data = await body(request), status = str(data?.status,20);
    if (!["active","suspended","disabled"].includes(status)) return fail("Status must be active, suspended, or disabled");
    const result = await env.DB.prepare("UPDATE users SET status=?,updated_at=CURRENT_TIMESTAMP WHERE id=? AND role='student'").bind(status,match[1]).run();
    if (!result.meta.changes) return fail("Student not found",404);
    await env.DB.prepare("INSERT INTO audit_logs (id,actor_user_id,action,entity_type,entity_id) VALUES (?,?,?,'user',?)")
      .bind(crypto.randomUUID(),admin.id,"student_status_"+status,match[1]).run();
    return json({success:true,message:"Student status updated"});
  }
  const classroomResponse = await handleClassroomRoute(request, env);
  if (classroomResponse) return classroomResponse;
  return fail("Not found",404);
}
export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    try {
      const response = await route(request,env), headers = new Headers(response.headers);
      for (const [k,v] of Object.entries(cors(request,env))) headers.set(k,v);
      return new Response(response.body,{status:response.status,statusText:response.statusText,headers});
    } catch { return fail("Internal server error",500); }
  }
};
