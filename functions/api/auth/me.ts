import { error, json, requireUser, type PagesHandler } from '../_shared'

export const onRequestGet: PagesHandler = async ({ request, env }) => {
  const user = await requireUser(request, env)
  if (!user) return error('يلزم تسجيل الدخول.', 401)
  return json({ user: { id: user.id, tenantId: user.tenant_id, specialistId: user.specialist_id, name: user.full_name, email: user.email, role: user.role } })
}
