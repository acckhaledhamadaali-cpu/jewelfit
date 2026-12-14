import { constantTimeEqual, error, hashPassword, json, randomToken, readJson, sameOrigin, sessionCookie, sha256, type PagesHandler } from '../_shared'

interface LoginBody { email?: string; password?: string }

export const onRequestPost: PagesHandler = async ({ request, env }) => {
  if (!sameOrigin(request)) return error('طلب غير مسموح.', 403)
  const body = await readJson<LoginBody>(request)
  if (!body?.email?.trim() || !body.password) return error('أدخل البريد الإلكتروني وكلمة المرور.')
  const email = body.email.trim().toLowerCase()
  const ip = request.headers.get('cf-connecting-ip') || 'unknown'
  const emailKey = await sha256(email), ipKey = await sha256(ip)
  const now = Math.floor(Date.now() / 1000)
  const attempt = await env.DB.prepare('SELECT attempts, window_started_at, locked_until FROM login_attempts WHERE email_key = ? AND ip_key = ?').bind(emailKey, ipKey).first<{ attempts: number; window_started_at: number; locked_until: number | null }>()
  if (attempt?.locked_until && attempt.locked_until > now) return error('محاولات كثيرة. حاول لاحقاً.', 429)
  const user = await env.DB.prepare("SELECT id, tenant_id, specialist_id, full_name, email, password_hash, password_salt, role FROM users WHERE email = ? AND status = 'active'").bind(email).first<{ id: string; tenant_id: string; specialist_id: string | null; full_name: string; email: string; password_hash: string; password_salt: string; role: 'owner'|'admin'|'specialist' }>()
  const candidate = user ? await hashPassword(body.password, user.password_salt) : await hashPassword(body.password, '00000000000000000000000000000000')
  const valid = !!user && constantTimeEqual(candidate, user.password_hash)
  if (!valid) {
    const withinWindow = attempt && now - attempt.window_started_at < 900
    const attempts = withinWindow ? attempt.attempts + 1 : 1
    const lockUntil = attempts >= 8 ? now + 900 : null
    await env.DB.prepare(`
      INSERT INTO login_attempts (email_key, ip_key, attempts, window_started_at, locked_until)
      VALUES (?, ?, ?, ?, ?)
      ON CONFLICT(email_key, ip_key) DO UPDATE SET attempts = excluded.attempts, window_started_at = excluded.window_started_at, locked_until = excluded.locked_until
    `).bind(emailKey, ipKey, attempts, withinWindow ? attempt.window_started_at : now, lockUntil).run()
    return error('بيانات الدخول غير صحيحة.', 401)
  }
  await env.DB.prepare('DELETE FROM login_attempts WHERE email_key = ? AND ip_key = ?').bind(emailKey, ipKey).run()
  await env.DB.prepare('DELETE FROM sessions WHERE expires_at <= datetime(\'now\')').run()\n  await env.DB.prepare('DELETE FROM login_attempts WHERE window_started_at < ?').bind(now - 86400).run()\n  const token = randomToken(), tokenHash = await sha256(token)
  await env.DB.prepare("INSERT INTO sessions (id, user_id, token_hash, expires_at) VALUES (?, ?, ?, datetime('now', '+12 hours'))").bind(crypto.randomUUID(), user.id, tokenHash).run()
  return json({ user: { id: user.id, tenantId: user.tenant_id, specialistId: user.specialist_id, name: user.full_name, email: user.email, role: user.role } }, 200, { 'set-cookie': sessionCookie(token, 43200) })
}
