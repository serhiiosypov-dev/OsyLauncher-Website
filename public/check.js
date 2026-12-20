// A dedicated worker keeps a large installer out of the page's main thread.
self.onmessage = async ({data:file}) => {
  try {
    const bytes = await file.arrayBuffer()
    const digest = new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))
    postMessage(Array.from(digest,byte=>byte.toString(16).padStart(2,'0')).join(''))
  } catch {
    postMessage(null)
  }
}
