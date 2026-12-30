const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm')
const html=fs.readFileSync('index.html','utf8'), swCode=fs.readFileSync('sw.js','utf8')
const version=html.match(/data-version="([^"]+)"/)[1]
assert.ok(swCode.includes("const VERSION='"+version+"'"))
for(const [,src] of html.matchAll(/(?:src|href)="([^"]+)"/g)){
  assert.ok(swCode.includes("'./"+src+"'"),src)
  assert.ok(fs.existsSync(src.split('?')[0]))
}
const buttons={},events={}
let serving=version,checks=0,reloads=0,home=true,allowed=true
const el=id=>buttons[id]??={classList:{contains:()=>home}}
const register=(name,cb)=>events[name]=cb
const worker={postMessage:(data,ports)=>ports[0].postMessage({version:serving})}
const sw={controller:worker,addEventListener:register,ready:Promise.resolve(),register:async()=>({addEventListener:register,update:async()=>{checks++}})}
const ctx={document:{getElementById:el,documentElement:{dataset:{version}},addEventListener:register},window:{addEventListener:register},location:{reload:()=>reloads++},navigator:{serviceWorker:sw,onLine:true},MessageChannel,setTimeout,clearTimeout}
const start=vm.runInNewContext(fs.readFileSync('updates.js','utf8')+'\nsetupUpdates',ctx)
const tick=()=>new Promise(res=>setTimeout(res,35))
;(async()=>{
  let english=false
  const render=start({pick:(a,b)=>english?b:a,onCacheReady(){},canReload:()=>allowed})
  await tick();assert.equal(checks,1)
  await el('checkUpdate').onclick();await tick();assert.equal(el('updateMessage').textContent,'已是最新版本')
  ctx.navigator.onLine=false;await el('checkUpdate').onclick()
  assert.match(el('updateMessage').textContent,/离线/)
  ctx.navigator.onLine=true;home=false;serving='9.9';events.online();await tick()
  assert.equal(el('applyUpdate').hidden,false);assert.equal(reloads,0)
  el('applyUpdate').onclick();assert.equal(reloads,0)
  home=true;allowed=false;el('applyUpdate').onclick();assert.equal(reloads,0)
  english=true;render();assert.match(el('updateMessage').textContent,/Update available · V9.9/)
  allowed=true;el('applyUpdate').onclick();assert.equal(reloads,1)
  console.log('PASS offline list, startup, manual, offline, reconnect, bilingual prompt, safe reload')
})()
