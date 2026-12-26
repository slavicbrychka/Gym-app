import { isAhead, mergeIn, setOnChange, useStore, type Doc, type Docs } from './store'

/**
 * Optional sync. When the app is opened as a Claude artifact, days are also kept in the
 * viewer's private storage so they outlive the browser and follow them between devices.
 * Anywhere else this does nothing and the browser's own storage is used.
 */
interface Snap { id: string; data(): Doc | undefined }
interface Collection {
  doc(id: string): { set(d: Doc): Promise<void> }
  onSnapshot(
    next: (s: { docs: Snap[]; metadata: { fromCache: boolean } }) => void,
    error?: (e: unknown) => void,
  ): () => void
}
interface Claude {
  use(name: 'db'): Promise<{ collection(path: string): Collection } | null>
  use(name: 'user'): Promise<{ id(): Promise<string | null> } | null>
}

const RETRY_MS = 15_000

export async function startSync() {
  const claude = (window as unknown as { claude?: Claude }).claude
  if (!claude?.use) return
  const [db, user] = await Promise.all([claude.use('db'), claude.use('user')])
  const uid = await user?.id()
  if (!db || !uid) return

  const col = db.collection(`data/users/${uid}`)
  const remote: Docs = {}
  const writing = new Set<string>()
  let ready = false

  // One write at a time per document; taps made meanwhile go out in the next one.
  async function push(id: string) {
    if (!ready || writing.has(id)) return
    writing.add(id)
    let failed = false
    try {
      for (let doc = local(id); isAhead(doc, remote[id]); doc = local(id)) {
        await col.doc(id).set(doc)
        remote[id] = doc
      }
    } catch {
      failed = true
    }
    writing.delete(id)
    if (failed) setTimeout(() => push(id), RETRY_MS)
  }
  const local = (id: string): Doc => useStore.getState().docs[id] ?? {}

  setOnChange(push)
  col.onSnapshot(
    snap => {
      const incoming: Docs = {}
      for (const d of snap.docs) incoming[d.id] = d.data() ?? {}
      mergeIn(incoming)
      // Never write until the server has really answered, or stored days could be replaced.
      if (snap.metadata.fromCache) return
      Object.assign(remote, incoming)
      ready = true
      // Also re-sends anything another device's overlapping write dropped.
      const { docs } = useStore.getState()
      for (const id in docs) if (isAhead(docs[id], remote[id])) push(id)
    },
    () => {
      ready = false
    },
  )
}
