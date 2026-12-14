import { clearSessionCookie, cookieValue, error, json, sameOrigin, sha256, type PagesHandler } from '../_shared'

export const onRequestPost: PagesHandler = async ({ request, env }) => {
  if (!sameOrigin(request)) return error('طلب غير مسموح.', 403)
  const token = cookieValue(request, 'jf_session')
  if (token) await env.DB.prepare('DELETE FROM sessions WHERE token_hash = ?').bind(await sha256(token)).run()
  return json({ loggedOut: true }, 200, { 'set-cookie': clearSessionCookie() })
}
