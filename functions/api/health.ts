import { json, type PagesHandler } from './_shared'

export const onRequestGet: PagesHandler = async ({ env }) => {
  try {
    const state = await env.DB.prepare('SELECT completed_at FROM setup_state WHERE id = 1').first<{ completed_at: string | null }>()
    if (!state) return json({ status: 'migration_required', database: 'connected' }, 503)
    if (!state.completed_at) return json({ status: 'setup_required', database: 'connected' })
    return json({ status: 'login_required', database: 'connected' })
  } catch {
    return json({ status: 'database_not_configured', database: 'not_configured' }, 503)
  }
}
