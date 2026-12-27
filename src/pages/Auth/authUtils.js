/** Only allow redirects inside the site. */
export function safeNext(params) {
  const next = params.get('next') || '/dashboard'
  return next.startsWith('/') && !next.startsWith('//') ? next : '/dashboard'
}

export function passwordScore(p) {
  let score = 0
  if (p.length >= 8) score++
  if (p.length >= 12) score++
  if (/[A-Z]/.test(p) && /[a-z]/.test(p)) score++
  if (/\d/.test(p) && /[^A-Za-z0-9]/.test(p)) score++
  return score
}
