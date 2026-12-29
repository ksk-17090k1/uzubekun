// PROTOTYPE: 録音と再生の実機確認用。使い捨て
const CACHE = 'audio-prototype-v1'
const FILES = ['/', '/manifest.webmanifest', '/icon-180.png', '/audio/hello.m4a', '/audio/hobby.m4a', '/audio/hobby-reply.m4a']

self.addEventListener('install', (e) =>
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())),
)
self.addEventListener('activate', (e) =>
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('audio-prototype-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  ),
)

// Safariは音声を部分要求するが、Cache APIは全体しか返せないため、ここで206を組み立てる
const partial = async (res, range) => {
  const m = /^bytes=(\d*)-(\d*)$/.exec(range)
  const buf = await res.arrayBuffer()
  const size = buf.byteLength
  const start = m && m[1] ? Number(m[1]) : m && m[2] ? Math.max(0, size - Number(m[2])) : 0
  const end = m && m[1] && m[2] ? Math.min(Number(m[2]), size - 1) : size - 1
  if (!m || start >= size || end < start) return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${size}` } })
  return new Response(buf.slice(start, end + 1), {
    status: 206,
    headers: {
      'Content-Type': 'audio/mp4', 'Accept-Ranges': 'bytes',
      'Content-Length': String(end - start + 1), 'Content-Range': `bytes ${start}-${end}/${size}`,
    },
  })
}

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url)
  if (e.request.method !== 'GET' || url.origin !== location.origin || url.searchParams.has('direct')) return
  e.respondWith((async () => {
    const hit = await caches.match(e.request.mode === 'navigate' ? '/' : url.pathname, { cacheName: CACHE })
    if (!hit) return fetch(e.request)
    const range = e.request.headers.get('range')
    return range ? partial(hit, range) : hit
  })())
})
