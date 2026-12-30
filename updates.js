// Only the home screen can offer a reload. A newly active worker never navigates clients.
function setupUpdates({pick, onCacheReady, canReload}) {
  const byId = id => document.getElementById(id)
  const check = byId('checkUpdate'), apply = byId('applyUpdate')
  const label = byId('updateMessage'), current = document.documentElement.dataset.version
  const sw = navigator.serviceWorker
  let readyVersion = '', busy = false, status = '', registration
  const messages = {
    checking: ['正在检查更新…','Checking for updates…'],
    offline: ['当前离线，继续使用本机版本。','Offline. Keep playing this version.'],
    latest: ['已是最新版本','Up to date'],
    failed: ['检查未完成，请稍后重试。','Could not check. Try again later.'],
    unsupported: ['请用 Safari 打开游戏后再试。','Open the game in Safari to check for updates.']
  }
  function render(){
    check.disabled = busy
    apply.hidden = !readyVersion
    check.hidden = !!readyVersion
    label.textContent = readyVersion
      ? pick('发现新版本 V','Update available · V') + readyVersion
      : status ? pick(...messages[status]) : ''
  }
  function inspect(worker){
    if(!worker)return
    const channel = new MessageChannel()
    const timeout = setTimeout(()=>channel.port1.close(),4000)
    channel.port1.onmessage = ({data})=>{
      clearTimeout(timeout)
      channel.port1.close()
      if(worker !== sw.controller || !data?.version)return
      if(data.version!==current)readyVersion=data.version
      render()
    }
    worker.postMessage({type:'VERSION'},[channel.port2])
  }
  function observe(worker){
    if(!worker)return
    worker.addEventListener('statechange',()=>{
      if(worker.state==='activated')inspect(sw.controller)
      if(worker.state==='redundant'&&!readyVersion){status='failed';render()}
    })
  }
  async function run(manual=false){
    if(busy||readyVersion)return
    if(!sw){status='unsupported';render();return}
    if(navigator.onLine===false){status='offline';render();return}
    busy=true
    status=manual?'checking':''
    render()
    let timer
    try {
      const job=async()=>{
        if(!registration){
          registration=await sw.register('./sw.js',{updateViaCache:'none'})
          registration.addEventListener('updatefound',()=>observe(registration.installing))
          observe(registration.installing)
        }
        if(!registration.installing)await registration.update()
        const worker=registration.installing
        if(worker)await new Promise((resolve,reject)=>{
          const test=()=>{
            if(worker.state==='activated')resolve()
            if(worker.state==='redundant')reject(new Error('Install failed'))
          }
          worker.addEventListener('statechange',test)
          test()
        })
        inspect(sw.controller)
      }
      await Promise.race([job(),new Promise((_,reject)=>{timer=setTimeout(reject,18000)})])
      status=manual?'latest':''
    }catch{status=navigator.onLine===false?'offline':'failed'}
    finally{clearTimeout(timer);busy=false;render()}
  }
  check.onclick=()=>run(true)
  apply.onclick=()=>{
    if(!readyVersion||!canReload()||!byId('homeScreen').classList.contains('active'))return
    location.reload()
  }
  if(sw){
    sw.addEventListener('controllerchange',()=>inspect(sw.controller))
    sw.ready.then(()=>{onCacheReady();inspect(sw.controller)})
    window.addEventListener('online',()=>run())
    window.addEventListener('pageshow',e=>{if(e.persisted)run()})
    document.addEventListener('visibilitychange',()=>{if(!document.hidden)run()})
  }
  run()
  return render
}
