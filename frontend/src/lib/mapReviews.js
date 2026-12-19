// Homepage reviews come only from the admin-managed Review records served by
// GET /reviews (visible entries only). Nothing is added in code, so admins
// decide which reviews are published and a hidden review cannot reappear.
export function reviewCards(published) {
  if (!Array.isArray(published)) return []
  return published
    .filter(r => r?.visible !== false && typeof r?.text === 'string' && r.text.trim())
    .map(({ _id, name, rating, text, role, title, avatar }) => ({ _id, name, rating, text, role, title, avatar }))
}
