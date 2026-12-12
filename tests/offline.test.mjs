import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { runInNewContext } from "node:vm";

const path = name => new URL("../public/"+name,import.meta.url);

test("PWA manifest, launch assets and PNG dimensions agree",()=>{
  const manifest=JSON.parse(readFileSync(path("manifest.json"),"utf8"));
  assert.equal(manifest.start_url,"/");
  assert.equal(manifest.display,"standalone");
  assert.ok(manifest.icons.some(i=>i.purpose==="maskable"));
  for(const entry of [...manifest.icons,{src:"/apple-touch-icon.png",sizes:"180x180"}]){
    const data=readFileSync(path(entry.src.slice(1)));
    assert.equal(data.readUInt32BE(16)+"x"+data.readUInt32BE(20),entry.sizes);
  }
});

test("offline shell covers Next CSS and JS, ignores API requests and cross-origin assets",async()=>{
  const listeners={}, store=new Map(), origin="https://app.test";
  const cache={
    async put(k,v){store.set(k,v);},
    async match(k){return store.get(typeof k==="string"?k:new URL(k.url).pathname)?.clone();},
    async addAll(paths){for(const name of paths){
      assert.ok(name.startsWith("/_next/") || existsSync(path(name.slice(1))));
      store.set(name,new Response("static"));
    }}
  };
  let offline=false;
  const fetch=async()=>{
    if(offline)throw Error("Offline");
    return new Response('<link href="/_next/static/test.css"><script src="/_next/static/test.js"></script>',{headers:{"Content-Type":"text/html"}});
  };
  const self={addEventListener:(type,fn)=>{listeners[type]=fn;},clients:{claim:async()=>{}}};
  const caches={open:async()=>cache,keys:async()=>[]};
  runInNewContext(readFileSync(path("sw.js"),"utf8"),{self,caches,fetch,location:{origin},URL,Response});
  for(const name of ["install","activate"]){
    let promise;
    listeners[name]({waitUntil:p=>{promise=p;}});
    await promise;
  }
  assert.ok(store.has("/_next/static/test.css"));
  assert.ok(store.has("/_next/static/test.js"));
  offline=true;
  const respond=(url,mode="cors")=>{
    let promise;
    listeners.fetch({request:{url,method:"GET",mode,headers:new Headers()},respondWith:p=>{promise=p;}});
    return promise;
  };
  assert.equal(respond(origin+"/api/news"),undefined);
  assert.equal(respond(origin+"/api/conditions"),undefined);
  assert.equal(respond("https://remote.test/mark.svg"),undefined);
  assert.match(await (await respond(origin+"/","navigate")).text(),/test.js/);
  assert.equal(await (await respond(origin+"/_next/static/test.css")).text(),"static");
});

test("a cache quota error cannot suppress a successful page or script response",async()=>{
  const listeners={};
  const origin="https://app.test";
  const self={addEventListener:(type,fn)=>{listeners[type]=fn;}};
  const cache={async put(){throw Error("Full");},async match(){return undefined;}};
  const caches={open:async()=>cache};
  const fetch=async()=>new Response("Online",{headers:{"Content-Type":"text/html"}});
  runInNewContext(readFileSync(path("sw.js"),"utf8"),{self,caches,fetch,location:{origin},URL,Response});
  for(const [route,mode] of [["/","navigate"],["/_next/static/app.js","cors"]]){
    let result;
    listeners.fetch({request:{url:origin+route,method:"GET",mode,headers:new Headers()},respondWith:p=>{result=p;}});
    assert.equal(await (await result).text(),"Online");
  }
});
