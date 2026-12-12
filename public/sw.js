// The shell is versioned independently of personal data. No API or RSC responses are cached.
const prefix = "mphk-shell-";
const version = prefix + "v5";
const resources = ["/", "/manifest.json", "/mark.svg", "/harbour.svg", "/books.svg",
  "/apple-touch-icon.png", "/icon-192.png", "/icon-512.png", "/maskable-512.png"];

async function cacheShell() {
  const cache = await caches.open(version);
  const page = await fetch("/", {cache:"reload"});
  if (!page.ok) throw Error("Could not fetch app shell");
  const html = await page.clone().text();
  const chunks = [...html.matchAll(/(?:src|href)="(\/_next\/static\/[^"]+?\.(?:js|css)(?:\?[^"]*)?)"/g)]
    .map(m=>m[1].replaceAll("&amp;","&"));
  await cache.addAll([...new Set([...resources.slice(1),...chunks])]);
  await cache.put("/",page);
}
self.addEventListener("install",event=>event.waitUntil(cacheShell()));
self.addEventListener("activate",event=>event.waitUntil((async()=>{
  for(const key of await caches.keys()) if(key.startsWith(prefix) && key!==version) await caches.delete(key);
  await self.clients.claim();
})()));
self.addEventListener("fetch",event=>{
  const req=event.request;
  const url=new URL(req.url);
  if(req.method!=="GET" || url.origin!==location.origin || req.headers.has("RSC")) return;
  if(req.mode==="navigate" && url.pathname==="/") {
    event.respondWith((async()=>{
      const cache=await caches.open(version).catch(()=>null);
      try {
        const res=await fetch(req);
        if(res.ok && (res.headers.get("content-type")||"").includes("text/html")) await cache?.put("/",res.clone()).catch(()=>{});
        if (res.ok) return res;
      } catch {}
      return await cache?.match("/").catch(()=>null) || Response.error();
    })());
  } else if(url.pathname.startsWith("/_next/static/") || resources.slice(1).includes(url.pathname)) {
    event.respondWith((async()=>{
      const cache=await caches.open(version).catch(()=>null);
      const stored=await cache?.match(req).catch(()=>null);
      if (stored) return stored;
      const res=await fetch(req);
      if(res.ok) await cache?.put(req,res.clone()).catch(()=>{});
      return res;
    })());
  }
});
