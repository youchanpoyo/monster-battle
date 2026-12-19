const version="dd9d011a804e8c63dc06e47d9759aaf573303865e57d6bbbd57202bf163297de", hashes={"LICENSES.md": "79901af95a3ef4c92364474257806498eae447c7ca1d6086f8d9e3dc49c37c4d", "apple-180.png": "37e823a45f626070804d082ce9c18a1cb089513623ad27ab4f454bcf50dace1e", "icon-192.png": "268e300978aa6c3b9f496255c7a47dccad60d41987989b3bb7eb9c3fdd82082d", "icon-512.png": "8e0447a5d0adbd1fa53a66f76f13258226d252e4edba36fdb142716927fd93db", "index.html": "fd52ffab3ea57d9a3f1f4d34fd2cb3cf25e9f8b03c6937bb8d23d96b95ec4a1a", "manifest.webmanifest": "398ca1722978d007aa551f5b49b9e82f3ff7d7eabd60e06caac3141cd79376f9", "mask-512.png": "d8f460f316a9b0b3298929f02d1fac9b7f264671025b1b8589e2b1a781965116"}
// The build prefixes this file with the hashes of the matching runtime files.
const scope = self.registration.scope
const prefix = 'monster-battle:' + scope + ':'
const cacheName = prefix + version
const index = new URL('index.html', scope).href
const files = new Map(Object.entries(hashes).map(([path, hash])=>[new URL(path,scope).href, hash]))

async function install(){
  const cache = await caches.open(cacheName)
  try {
    for(const [url, expected] of files){
      const response = await fetch(url, {cache:'reload', redirect:'error'})
      if(!response.ok) throw Error('missing '+url)
      const bytes = await response.clone().arrayBuffer()
      const digest = await crypto.subtle.digest('SHA-256', bytes)
      const actual = [...new Uint8Array(digest)].map(n=>n.toString(16).padStart(2,'0')).join('')
      if(actual!==expected) throw Error('incomplete build '+url)
      await cache.put(url, response)
    }
  } catch(error){
    await caches.delete(cacheName)
    throw error
  }
}
// The running game is self-contained. Only future navigations use the verified update.
self.addEventListener('install', event=>event.waitUntil(install().then(()=>self.skipWaiting())))
self.addEventListener('activate', event=>event.waitUntil((async()=>{
  await self.clients.claim()
  for(const key of await caches.keys()){
    if(key.startsWith(prefix) && key!==cacheName) await caches.delete(key)
  }
})()))
self.addEventListener('fetch', event=>{
  if(event.request.method!=='GET') return
  const url=new URL(event.request.url)
  url.search=''
  url.hash=''
  const key=url.href===scope ? index : url.href
  if(!files.has(key)) return
  event.respondWith((async()=>{
    const cached=await caches.match(key,{cacheName})
    return cached || fetch(event.request)
  })())
})
