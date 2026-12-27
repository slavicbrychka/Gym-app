/** Someone's username, when the site was opened from their invite link (…/?add=username). */
export const invitedBy = (new URLSearchParams(location.search).get('add') ?? '').toLowerCase().replace(/[^a-z0-9_]/g, '').slice(0, 20)

export const inviteLink = (username: string) => `${location.origin}${location.pathname}?add=${username}`

if (invitedBy) history.replaceState(null, '', location.pathname)
