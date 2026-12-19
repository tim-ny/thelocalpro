type InboxPeer = { send: (data: string) => void }

const peersByUserId = new Map<number, Set<InboxPeer>>()

export function addInboxPeer(userId: number, peer: InboxPeer) {
  const set = peersByUserId.get(userId) ?? new Set<InboxPeer>()
  set.add(peer)
  peersByUserId.set(userId, set)
}

export function removeInboxPeer(userId: number, peer: InboxPeer) {
  const set = peersByUserId.get(userId)
  if (!set) return
  set.delete(peer)
  if (set.size === 0) peersByUserId.delete(userId)
}

export function publishInboxEvent(userIds: number[], payload: unknown) {
  const data = JSON.stringify(payload)
  for (const userId of new Set(userIds)) {
    const set = peersByUserId.get(userId)
    if (!set) continue
    for (const peer of set) {
      try { peer.send(data) } catch { /* ignore dead peer */ }
    }
  }
}
