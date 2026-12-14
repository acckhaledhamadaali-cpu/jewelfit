import { error, hashPassword, id, json, newSalt, readJson, sameOrigin, type PagesHandler } from '../_shared'

interface SetupBody { setupToken?: string; workspaceName?: string; ownerName?: string; email?: string; password?: string }

export const onRequestPost: PagesHandler = async ({ request, env }) => {
  if (!sameOrigin(request)) return error('طلب غير مسموح.', 403)
  if (!env.SETUP_TOKEN || env.SETUP_TOKEN.length < 32) return error('لم يتم إعداد مفتاح التهيئة الآمن في Cloudflare.', 503)
  const body = await readJson<SetupBody>(request)
  if (!body || !body.setupToken || !body.workspaceName?.trim() || !body.ownerName?.trim() || !body.email?.trim() || !body.password) return error('أكمل جميع الحقول المطلوبة.')
  if (body.password.length < 12) return error('كلمة المرور يجب ألا تقل عن 12 حرفاً.')
  const email = body.email.trim().toLowerCase()
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return error('البريد الإلكتروني غير صحيح.')
  const supplied = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(body.setupToken))
  const expected = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(env.SETUP_TOKEN))
  const a = new Uint8Array(supplied), b = new Uint8Array(expected)
  let diff = 0
  for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i]
  if (diff !== 0) return error('رمز التهيئة غير صحيح.', 403)
  const state = await env.DB.prepare('SELECT completed_at FROM setup_state WHERE id = 1').first<{ completed_at: string | null }>()
  if (!state) return error('قاعدة البيانات غير مهيأة. نفّذ ملفات الترحيل أولاً.', 503)
  if (state.completed_at) return error('تم إكمال التهيئة مسبقاً.', 409)
  const tenantId = id(), userId = id(), salt = newSalt()
  const passwordHash = await hashPassword(body.password, salt)
  try {
    await env.DB.batch([
      env.DB.prepare('INSERT INTO tenants (id, name) VALUES (?, ?)').bind(tenantId, body.workspaceName.trim()),
      env.DB.prepare("INSERT INTO users (id, tenant_id, full_name, email, password_hash, password_salt, role) VALUES (?, ?, ?, ?, ?, ?, 'owner')").bind(userId, tenantId, body.ownerName.trim(), email, passwordHash, salt),
      env.DB.prepare("UPDATE setup_state SET completed_at = datetime('now') WHERE id = 1 AND completed_at IS NULL").bind(),
    ])
  } catch {
    return error('تعذر إنشاء مساحة العمل. تحقق من ترحيل قاعدة البيانات وعدم تكرار البريد.', 500)
  }
  return json({ created: true, message: 'تم إنشاء مساحة العمل. يمكنك تسجيل الدخول الآن.' }, 201)
}
