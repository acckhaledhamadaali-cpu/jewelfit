import { json, type PagesHandler } from './_shared'

export const onRequestGet: PagesHandler = async ({ env }) => {
  try {
    const row = await env.DB.prepare('SELECT 1 AS ready').first<{ ready: number }>()
    return json({ status: row?.ready === 1 ? 'ok' : 'unavailable', database: row?.ready === 1 ? 'connected' : 'unavailable' }, row?.ready === 1 ? 200 : 503)
  } catch {
    return json({ status: 'setup_required', database: 'not_configured' }, 503)
  }
}
