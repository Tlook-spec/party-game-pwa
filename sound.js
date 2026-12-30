// Start playback inside the original tap. Use the same media element across
// turns, without a network request, seek or asynchronous decode before play().
const gameSounds = (() => {
  let player, context, source, sequence=0
  const decoded=new Map()
  function stop(){
    sequence++
    if(player)player.pause()
    if(source){try{source.stop()}catch{} source=null}
  }
  function timed(promise){
    let timer
    return Promise.race([promise,new Promise((_,reject)=>{
      timer=setTimeout(()=>reject(Error('Playback timeout')),1500)
    })]).finally(()=>clearTimeout(timer))
  }
  async function alternate(name,url,ticket){
    const Context=window.AudioContext||window.webkitAudioContext
    if(!Context)throw Error('Audio unavailable')
    if(!context||context.state==='closed')context=new Context()
    const ctx=context
    const resume=ctx.state==='running'?Promise.resolve():ctx.resume()
    if(!decoded.has(name)){
      const bytes=Uint8Array.from(atob(url.split(',')[1]),c=>c.charCodeAt(0))
      decoded.set(name,ctx.decodeAudioData(bytes.buffer))
    }
    let buffer
    try{[,buffer]=await timed(Promise.all([resume,decoded.get(name)]))}
    catch(e){decoded.delete(name);throw e}
    if(ticket!==sequence)return
    if(ctx.state!=='running')throw Error('Audio paused')
    source=ctx.createBufferSource()
    source.buffer=buffer
    source.connect(ctx.destination)
    source.start(0,0,Math.min(3,buffer.duration))
  }
  async function play(name){
    stop()
    const ticket=sequence, url=partyClips[name]
    if(!url)throw Error('Missing sound')
    try{
      if(!player)player=new Audio()
      player.src=url
      player.muted=false
      await timed(player.play())
      if(ticket===sequence&&player.paused&&!player.ended)throw Error('Playback paused')
    }catch{
      if(ticket!==sequence)return
      if(player)player.pause()
      await alternate(name,url,ticket)
    }
  }
  return {play,stop}
})()
