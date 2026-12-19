const version="bbc7ac4dbab5273044e930525c26ba6d6f55ad9065a3e55002cd64bd51a2c4ac", hashes={"LICENSES.md": "79901af95a3ef4c92364474257806498eae447c7ca1d6086f8d9e3dc49c37c4d", "apple-180.png": "37e823a45f626070804d082ce9c18a1cb089513623ad27ab4f454bcf50dace1e", "icon-192.png": "268e300978aa6c3b9f496255c7a47dccad60d41987989b3bb7eb9c3fdd82082d", "icon-512.png": "8e0447a5d0adbd1fa53a66f76f13258226d252e4edba36fdb142716927fd93db", "index.html": "e14f8423f6924eef2f484e2ea0cc33cf8fa2db8b2407d98b1c2312013a2c7e4d", "manifest.webmanifest": "398ca1722978d007aa551f5b49b9e82f3ff7d7eabd60e06caac3141cd79376f9", "mask-512.png": "d8f460f316a9b0b3298929f02d1fac9b7f264671025b1b8589e2b1a781965116"}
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
// Let the browser wait for the last old game window to close before switching.
self.addEventListener('install', event=>event.waitUntil(install()))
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
