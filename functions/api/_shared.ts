export interface Env {
  DB: D1Database
  SETUP_TOKEN?: string
}

export interface D1Result<T = Record<string, unknown>> {
  results?: T[]
  success: boolean
  meta?: { changes?: number }
}

export interface D1PreparedStatement {
  bind(...values: unknown[]): D1PreparedStatement
  first<T = Record<string, unknown>>(): Promise<T | null>
  all<T = Record<string, unknown>>(): Promise<D1Result<T>>
  run<T = Record<string, unknown>>(): Promise<D1Result<T>>
}

export interface D1Database {
  prepare(query: string): D1PreparedStatement
  batch<T = unknown>(statements: D1PreparedStatement[]): Promise<T[]>
}

export interface User {
  id: string
  tenant_id: string
  specialist_id: string | null
  full_name: string
  email: string
  role: 'owner' | 'admin' | 'specialist'
}

export interface PagesContext {
  request: Request
  env: Env
  params: Record<string, string>
  waitUntil(promise: Promise<unknown>): void
  next(): Promise<Response>
  data: Record<string, unknown>
}

export type PagesHandler = (context: PagesContext) => Response | Promise<Response>

export function json(data: unknown, status = 200, headers: HeadersInit = {}): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...headers },
  })
}

export function error(message: string, status = 400): Response {
  return json({ error: message }, status)
}

export function id(): string {
  return crypto.randomUUID()
}

export function randomToken(bytes = 32): string {
  const value = new Uint8Array(bytes)
  crypto.getRandomValues(value)
  return Array.from(value, b => b.toString(16).padStart(2, '0')).join('')
}

export function constantTimeEqual(left: string, right: string): boolean {
  if (left.length !== right.length) return false
  let diff = 0
  for (let i = 0; i < left.length; i++) diff |= left.charCodeAt(i) ^ right.charCodeAt(i)
  return diff === 0
}

export async function sha256(value: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value))
  return Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2, '0')).join('')
}

export async function hashPassword(password: string, saltHex: string): Promise<string> {
  const salt = Uint8Array.from(saltHex.match(/.{2}/g) ?? [], part => parseInt(part, 16))
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits'])
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', salt, iterations: 310000, hash: 'SHA-256' }, key, 256)
  return Array.from(new Uint8Array(bits), b => b.toString(16).padStart(2, '0')).join('')
}

export function newSalt(): string {
  return randomToken(16)
}

export function cookieValue(request: Request, name: string): string | null {
  const cookie = request.headers.get('cookie') || ''
  const pair = cookie.split(';').map(x => x.trim()).find(x => x.startsWith(name + '='))
  return pair ? decodeURIComponent(pair.slice(name.length + 1)) : null
}

export function sessionCookie(token: string, maxAge: number): string {
  return `jf_session=${encodeURIComponent(token)}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${maxAge}`
}

export function clearSessionCookie(): string {
  return 'jf_session=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0'
}

export function sameOrigin(request: Request): boolean {
  const origin = request.headers.get('origin')
  if (!origin) return false
  try {
    return new URL(origin).host === new URL(request.url).host
  } catch {
    return false
  }
}

export async function readJson<T>(request: Request): Promise<T | null> {
  if (!(request.headers.get('content-type') || '').toLowerCase().includes('application/json')) return null
  try { return await request.json() as T } catch { return null }
}

export async function requireUser(request: Request, env: Env): Promise<User | null> {
  const token = cookieValue(request, 'jf_session')
  if (!token) return null
  const tokenHash = await sha256(token)
  const row = await env.DB.prepare(`
    SELECT u.id, u.tenant_id, u.specialist_id, u.full_name, u.email, u.role
    FROM sessions s JOIN users u ON u.id = s.user_id
    WHERE s.token_hash = ? AND s.expires_at > datetime('now') AND u.status = 'active'
  `).bind(tokenHash).first<User>()
  return row
}

export async function requireAdmin(request: Request, env: Env): Promise<User | Response> {
  const user = await requireUser(request, env)
  if (!user) return error('يلزم تسجيل الدخول.', 401)
  if (user.role !== 'owner' && user.role !== 'admin') return error('ليس لديك صلاحية لتنفيذ هذا الإجراء.', 403)
  return user
}

export async function writeAudit(env: Env, user: User, action: string, entityType: string, entityId: string): Promise<void> {
  let companyId: string | null = null
  if (entityType === 'company') {
    companyId = entityId
  } else if (entityType === 'device') {
    const row = await env.DB.prepare('SELECT company_id FROM devices WHERE id = ? AND tenant_id = ?').bind(entityId, user.tenant_id).first<{ company_id: string }>()
    companyId = row?.company_id ?? null
  } else if (entityType === 'specialist') {
    const row = await env.DB.prepare('SELECT company_id FROM specialists WHERE id = ? AND tenant_id = ?').bind(entityId, user.tenant_id).first<{ company_id: string }>()
    companyId = row?.company_id ?? null
  }
  if (!companyId) return
  await env.DB.prepare(`
    INSERT INTO audit_log (id, company_id, actor_user_id, action, entity_type, entity_id, metadata_json)
    VALUES (?, ?, ?, ?, ?, ?, '{}')
  `).bind(id(), companyId, user.id, action, entityType, entityId).run()
}
