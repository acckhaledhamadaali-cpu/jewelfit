import { error, id, json, readJson, requireAdmin, type PagesHandler, writeAudit } from './_shared'

interface DeviceBody { name?: string; model?: string; companyId?: string; specialistId?: string }

export const onRequestGet: PagesHandler = async ({ request, env }) => {
  const user = await requireAdmin(request, env)
  if (user instanceof Response) return user
  const result = await env.DB.prepare(`
    SELECT d.id, d.device_name AS name, d.model, d.company_id AS companyId,
      a.specialist_id AS specialistId, s.full_name AS specialistName
    FROM devices d
    LEFT JOIN device_specialist_assignments a ON a.device_id = d.id AND a.unassigned_at IS NULL
    LEFT JOIN specialists s ON s.id = a.specialist_id AND s.tenant_id = d.tenant_id
    WHERE d.tenant_id = ? ORDER BY d.device_name
  `).bind(user.tenant_id).all()
  return json({ items: result.results || [] })
}

export const onRequestPost: PagesHandler = async ({ request, env }) => {
  const user = await requireAdmin(request, env)
  if (user instanceof Response) return user
  const body = await readJson<DeviceBody>(request)
  const name = body?.name?.trim(), model = body?.model?.trim(), companyId = body?.companyId?.trim(), specialistId = body?.specialistId?.trim()
  if (!name || !model || !companyId || name.length > 160 || model.length > 100) return error('اسم الجهاز والموديل والشركة حقول مطلوبة.')
  const company = await env.DB.prepare('SELECT id FROM companies WHERE id = ? AND tenant_id = ?').bind(companyId, user.tenant_id).first()
  if (!company) return error('الشركة المحددة غير موجودة ضمن مساحة العمل.', 404)
  if (specialistId) {
    const specialist = await env.DB.prepare('SELECT id FROM specialists WHERE id = ? AND tenant_id = ? AND company_id = ? AND status = \'active\'').bind(specialistId, user.tenant_id, companyId).first()
    if (!specialist) return error('الأخصائي يجب أن يكون تابعاً للشركة نفسها.', 422)
  }
  const deviceId = id()
  const statements = [env.DB.prepare('INSERT INTO devices (id, tenant_id, company_id, device_name, model, manufacturer) VALUES (?, ?, ?, ?, ?, ?)').bind(deviceId, user.tenant_id, companyId, name, model, 'InBody')]
  if (specialistId) statements.push(env.DB.prepare('INSERT INTO device_specialist_assignments (id, device_id, specialist_id, assigned_by) VALUES (?, ?, ?, ?)').bind(id(), deviceId, specialistId, user.id))
  try {
    await env.DB.batch(statements)
    await writeAudit(env, user, 'device.created', 'device', deviceId)
  } catch { return error('تعذر حفظ الجهاز.', 409) }
  return json({ id: deviceId, name, model, companyId, specialistId: specialistId || null }, 201)
}
