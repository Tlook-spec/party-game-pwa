// All four cues share a local file. Only the speaker receives sound.
const gameSounds = (() => {
  const clips = {start:[0,.69],safe:[.74,.65],boom:[1.42,1.12],win:[2.59,2.34]}
  let context, data, source, sequence=0
  function prepare(){
    const Audio = window.AudioContext || window.webkitAudioContext
    if (!Audio) return
    context ??= new Audio()
    if(context.state!=='running')context.resume().catch(()=>{})
    data ??= fetch('./cues.mp3').then(response=>{
      if(!response.ok) throw Error('audio')
      return response.arrayBuffer()
    }).then(bytes=>context.decodeAudioData(bytes)).catch(()=>{data=null;return null})
    return data
  }
  function stop(){
    sequence++
    if(source){source.stop();source=null}
  }
  async function play(name){
    stop()
    const ticket=sequence
    const buffer=await prepare()
    if(!buffer)throw Error('audio')
    if(ticket!==sequence)return
    source=context.createBufferSource()
    source.buffer=buffer
    source.connect(context.destination)
    const [offset,duration]=clips[name]
    source.start(0,offset,duration)
  }
  return {prepare,play,stop}
})()
