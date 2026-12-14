import { error, id, json, readJson, requireAdmin, type PagesHandler, writeAudit } from './_shared'

interface SpecialistBody { name?: string; email?: string; companyId?: string }

export const onRequestGet: PagesHandler = async ({ request, env }) => {
  const user = await requireAdmin(request, env)
  if (user instanceof Response) return user
  const result = await env.DB.prepare('SELECT id, full_name AS name, email, company_id AS companyId, status FROM specialists WHERE tenant_id = ? ORDER BY full_name').bind(user.tenant_id).all()
  return json({ items: result.results || [] })
}

export const onRequestPost: PagesHandler = async ({ request, env }) => {
  const user = await requireAdmin(request, env)
  if (user instanceof Response) return user
  const body = await readJson<SpecialistBody>(request)
  const name = body?.name?.trim(), companyId = body?.companyId?.trim(), email = body?.email?.trim().toLowerCase() || null
  if (!name || !companyId || name.length > 160) return error('الاسم والشركة مطلوبان.')
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return error('البريد الإلكتروني غير صحيح.')
  const company = await env.DB.prepare('SELECT id FROM companies WHERE id = ? AND tenant_id = ?').bind(companyId, user.tenant_id).first()
  if (!company) return error('الشركة المحددة غير موجودة ضمن مساحة العمل.', 404)
  const specialistId = id()
  try {
    await env.DB.prepare('INSERT INTO specialists (id, tenant_id, company_id, full_name, email) VALUES (?, ?, ?, ?, ?)').bind(specialistId, user.tenant_id, companyId, name, email).run()
    await writeAudit(env, user, 'specialist.created', 'specialist', specialistId)
  } catch { return error('تعذر حفظ الأخصائي. قد يكون البريد مسجلاً بالفعل.', 409) }
  return json({ id: specialistId, name, email, companyId }, 201)
}
