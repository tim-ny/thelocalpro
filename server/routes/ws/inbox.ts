import { defineWebSocketHandler } from 'h3'
import { asUserId } from '../../utils/verification'
import { addInboxPeer, removeInboxPeer } from '../../utils/inbox-ws'

type PeerLike = {
  send: (data: string) => void
  close: () => void
  context?: unknown
}

export default defineWebSocketHandler({
  async open(peer) {
    const p = peer as unknown as PeerLike & { userId?: number }
    const session = await requireUserSession(peer as unknown as Parameters<typeof requireUserSession>[0]).catch(() => null)
    if (!session?.user?.id) {
      p.close()
      return
    }
    const userId = asUserId(session.user.id)
    p.userId = userId
    addInboxPeer(userId, p)
    p.send(JSON.stringify({ type: 'connected' }))
  },
  close(peer) {
    const p = peer as unknown as { userId?: number; send: (data: string) => void }
    const userId = Number(p.userId)
    if (Number.isInteger(userId) && userId > 0) removeInboxPeer(userId, p)
  },
  error(peer) {
    const p = peer as unknown as { userId?: number; send: (data: string) => void }
    const userId = Number(p.userId)
    if (Number.isInteger(userId) && userId > 0) removeInboxPeer(userId, p)
  },
})
