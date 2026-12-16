const C="inf-v224",F="inf-fonts-v1",SHELL=["./","index.html","manifest.json","icon.svg","icon-192.png","icon-512.png","apple-touch-icon.png"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(C).then(c=>Promise.all(SHELL.map(u=>c.add(u).catch(()=>0)))));self.skipWaiting()});
/* при оновленні переносимо вже завантажені уроки (packs) зі старого кешу, щоб «Завантажити всі уроки» не злітало після кожної версії */
function carry(nc,o){return caches.open(o).then(oc=>oc.keys().then(rs=>Promise.all(rs.filter(q=>q.url.indexOf("/packs/")>=0).map(q=>nc.match(q,{ignoreSearch:true}).then(m=>{if(m)return 0;return oc.match(q).then(res=>res?nc.put(q,res):0)})))))}
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>{const old=ks.filter(x=>x!==C&&x!==F);return caches.open(C).then(nc=>Promise.all(old.map(o=>carry(nc,o).catch(()=>0)))).then(()=>Promise.all(old.map(x=>caches.delete(x))))}).then(()=>self.clients.claim()))});
function timeout(p,ms){return new Promise((res,rej)=>{const t=setTimeout(()=>rej(new Error("timeout")),ms);p.then(v=>{clearTimeout(t);res(v)},e=>{clearTimeout(t);rej(e)})})}
self.addEventListener("fetch",e=>{const r=e.request;if(r.method!=="GET")return;const u=new URL(r.url);
 if(u.hostname==="fonts.googleapis.com"||u.hostname==="fonts.gstatic.com"){e.respondWith(caches.open(F).then(c=>c.match(r).then(m=>m||fetch(r).then(res=>{if(res&&(res.ok||res.type==="opaque"))c.put(r,res.clone());return res}).catch(()=>m||new Response("",{status:504})))));return}
 if(u.origin!==location.origin)return;
 /* Python-інтерпретатор (1 МБ): спершу кеш, щоб на слабкому інтернеті не чекати */
 if(u.pathname.endsWith("/packs/pyw.js")){e.respondWith(caches.open(C).then(c=>c.match(r).then(m=>m||fetch(r).then(res=>{if(res&&res.ok)c.put(r,res.clone());return res}))));return}
 /* спочатку мережа (свіжа версія), але на слабкому інтернеті через 4 с віддаємо збережену */
 e.respondWith(timeout(fetch(r),4000).then(res=>{if(res&&res.ok&&u.search.indexOf("all=")<0){const cp=res.clone();caches.open(C).then(c=>c.put(r,cp))}return res}).catch(()=>fallback(r)))});
/* запасний шлях: ніколи не повертаємо null (iOS Safari тоді показує «Returned response is null») */
async function fallback(r){let m=await caches.match(r,{ignoreSearch:true});if(m)return m;
 if(r.mode==="navigate"){m=(await caches.match("index.html",{ignoreSearch:true}))||(await caches.match("./",{ignoreSearch:true}));if(m)return m}
 try{return await fetch(r)}catch(e){}
 return r.mode==="navigate"?new Response("<!doctype html><meta charset=utf-8><meta name=viewport content='width=device-width'><body style='font:18px system-ui;text-align:center;padding:40px'><h2>Немає зв’язку</h2><p>Підключись до інтернету й онови сторінку.</p><button onclick='location.reload()' style='font-size:18px;padding:10px 20px'>Оновити</button></body>",{status:503,headers:{"Content-Type":"text/html; charset=utf-8"}}):new Response("",{status:504})}
