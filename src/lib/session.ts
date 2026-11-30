/**
 * "Remember me" off means the sign-in ends with the browser session. A
 * session cookie (no expiry) has exactly that lifetime: every tab shares it,
 * and the browser drops it when it closes. The token itself stays in
 * redux-persist either way; this cookie only says whether it may be reused.
 */
const COOKIE = 'lm-admin-session'

export const markBrowserSession = () => {
  document.cookie = `${COOKIE}=1; path=/; SameSite=Strict`
}

export const hasBrowserSession = () =>
  document.cookie.split('; ').some((pair) => pair === `${COOKIE}=1`)
