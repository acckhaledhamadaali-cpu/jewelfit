import { error, id, json, readJson, requireAdmin, type PagesHandler, type User, writeAudit } from './_shared'

interface CompanyBody { name?: string; location?: string }

export const onRequestGet: PagesHandler = async ({ request, env }) => {
  const user = await requireAdmin(request, env)
  if (user instanceof Response) return user
  const result = await env.DB.prepare('SELECT id, name, location, status, created_at FROM companies WHERE tenant_id = ? ORDER BY name').bind(user.tenant_id).all()
  return json({ items: result.results || [] })
}

export const onRequestPost: PagesHandler = async ({ request, env }) => {
  const user = await requireAdmin(request, env)
  if (user instanceof Response) return user
  const body = await readJson<CompanyBody>(request)
  const name = body?.name?.trim()
  if (!name || name.length > 160) return error('اسم الشركة مطلوب وبحد أقصى 160 حرفاً.')
  const companyId = id()
  try {
    await env.DB.prepare('INSERT INTO companies (id, tenant_id, name, location) VALUES (?, ?, ?, ?)').bind(companyId, user.tenant_id, name, body?.location?.trim().slice(0,160) || null).run()
    await writeAudit(env, user, 'company.created', 'company', companyId)
  } catch { return error('تعذر حفظ الشركة. تحقق من البيانات.', 409) }
  return json({ id: companyId, name, location: body?.location?.trim() || '' }, 201)
}
