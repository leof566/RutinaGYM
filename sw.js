
const CACHE_NAME="leo-hypertrophy-v1";
const OFFLINE_URLS=["./","./index.html","./styles.css","./app.js","./manifest.webmanifest","./assets/icon-192.png","./assets/icon-512.png","./assets/gym-bg.jpg"];
self.addEventListener("install",(e)=>{e.waitUntil((async()=>{const c=await caches.open(CACHE_NAME);await c.addAll(OFFLINE_URLS);self.skipWaiting()})())});
self.addEventListener("activate",(e)=>{e.waitUntil((async()=>{const keys=await caches.keys();await Promise.all(keys.map(k=>k!==CACHE_NAME&&caches.delete(k)));self.clients.claim()})())});
self.addEventListener("fetch",(e)=>{const url=new URL(e.request.url);e.respondWith((async()=>{const c=await caches.open(CACHE_NAME);const cached=await c.match(e.request);if(cached) return cached;try{const res=await fetch(e.request);if(e.request.method==="GET"&&url.origin===location.origin){c.put(e.request,res.clone())}return res}catch(err){if(e.request.mode==="navigate"){return c.match("./index.html")}return new Response("Offline",{status:200,headers:{"Content-Type":"text/plain"}})}})())});
