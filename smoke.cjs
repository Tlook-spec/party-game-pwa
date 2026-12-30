const assert=require('node:assert/strict'),fs=require('node:fs')
const elements={}
function el(s){return elements[s]??={style:{},dataset:{},classList:{toggle(k,on){el(s)[k]=on},contains(k){return !!el(s)[k]},remove(){},add(){}},focus(){},click(){this.onclick()},append(){},addEventListener(name,fn){this[name]=fn},setAttribute(){},querySelector:el,querySelectorAll:()=>[],getBoundingClientRect:()=>({width:W,height:H,left:0,top:0})}}
let W,H,api;global.window=global;global.document=el('doc');global.matchMedia=()=>document;global.addEventListener=()=>{};global.scrollTo=()=>{};global.setTimeout=()=>{}
document.createElement=el;document.createElementNS=(_,tag)=>el(tag)
global.navigator??={}
document.getElementById=id=>el('#'+id)
document.documentElement={};document.body=el('body')
global.NodeFilter={SHOW_TEXT:4}
const nodes=Array.from(fs.readFileSync('index.html','utf8').matchAll(/>([^<>]+)</g),m=>({data:m[1].trim()}))
document.createTreeWalker=()=>({i:0,nextNode(){return this.currentNode=nodes[this.i++]}})
const saved=new Map()
global.localStorage={getItem:k=>saved.get(k),setItem:(k,v)=>saved.set(k,v)}
const loadLocale=()=>eval(fs.readFileSync('locale.js','utf8')+'\nlocale')
const locale=loadLocale()
eval(fs.readFileSync('app.js','utf8').replace('  // UI wiring','  api={state,rc,boardGrid,cellCenter,openFrame,findPath,getHomography,project,cellAtCanvasTap,handleTap,selectTool,editCell,validate,updateTarget,crop,drawBoard,beginCapture,resetChoice,discardClip};\n  // UI wiring'))
let {state:s,rc,findPath,getHomography,project,cellAtCanvasTap,handleTap}=api
s.corners=[{x:.2,y:.14},{x:.8,y:.12},{x:.94,y:.92},{x:.05,y:.8}]
s.homography=getHomography()
function point(i){let {r,c}=rc(i),p=project((c+.5)/3,(r+.5)/s.rows);return {clientX:p.x*W,clientY:p.y*H}}
for([W,H] of [[390,844],[844,390]])for(s.rows of [3,4,5]){
 s.finish=s.rows*3-1
 for(let i=0;i<=s.finish;i++)assert.equal(cellAtCanvasTap(point(i)),i)
 s.mines=new Set([3,4,5]);s.maxJump=1;assert.equal(findPath(),null);s.maxJump=2;assert.ok(findPath())
}
Object.assign(s,{gameStatus:'playing',playerPositions:[0,0,0],playerStates:['playing','waiting','waiting'],playerVisited:[new Set([0])],players:3})
for(let i=0;i<2;i++){
 handleTap(point(4));assert.equal(s.playerStates[i],'out');el('#recalibrateBtn').onclick()
}
assert.equal(s.triggered.size,1)
assert.equal(el('#eventFlash').win,false)
handleTap(point(s.finish));assert.equal(s.playerStates[2],'winner')
assert.equal(el('#eventFlash').win,true)
assert.match(el('#resultSummary').innerHTML,/<b>1<\/b><small>已踩中的不同炸弹/)
console.log('PASS 72 projected taps, row jumps, repeat OUT, P3 win')
for(const [w,h] of [[390,766],[760,390],[360,640]]) {
  for(const [sw,sh] of [[720,1280],[1280,720],[1080,1080]]){
    const [x,y,cw,ch]=api.crop(sw,sh,w,h)
    assert.ok(x>=-1e-8 && y>=-1e-8)
    assert.ok(Math.abs(cw/ch-w/h)<1e-8)
    assert.ok(Math.abs(2*x+cw-sw)<1e-8 && Math.abs(2*y+ch-sh)<1e-8)
  }
  for(s.virtualGrid of [false,true]){
    let count=0
    const ctx={save(){},restore(){},beginPath(){},stroke(){},moveTo(){},lineTo(x,y){assert.ok(Number.isFinite(x+y));count++}}
    api.drawBoard(ctx,w,h)
    assert.equal(count,s.virtualGrid?10:4)
  }
}
el('#playersMinus').onclick();el('#playersMinus').onclick()
assert.equal(s.players,1)
assert.equal(el('#playerLabel').textContent,'玩家人数（不含主持人）')
assert.match(el('#soloHint').textContent,/主持人判定/)
assert.equal(el('#playersMinus').disabled,true)
function solo(){
  Object.assign(s,{finishing:false,gameStatus:'playing',currentPlayer:0,triggered:new Set(),attempt:1,failures:0,playerPositions:[0],playerVisited:[new Set([0])],playerStates:['playing']})
}
solo()
handleTap(point(s.finish))
assert.equal(el('#resultTitle').textContent,'第 1 次通关成功')
solo()
handleTap(point(4));el('#pauseBtn').onclick()
assert.equal(s.failures,0);assert.equal(s.triggered.size,0)
for(let i=1;i<=2;i++){
 handleTap(point(4));handleTap(point(4))
 assert.equal(s.failures,i);assert.equal(s.gameStatus,'out')
 assert.equal(el('#recalibrateBtn').textContent,'再试一次')
 el('#recalibrateBtn').onclick()
 assert.equal(s.attempt,i+1);assert.equal(s.playerPositions[0],0)
}
handleTap(point(4));el('#pauseBtn').onclick()
assert.equal(s.failures,2);assert.equal(s.triggered.size,1)
handleTap(point(s.finish))
assert.equal(el('#resultTitle').textContent,'第 3 次通关成功')
assert.ok(el('#resultSubtitle').textContent.includes('失败 2 次'))
console.log('PASS crop, grid, solo first win, double tap, repeated mine, undo and 3rd attempt win')
el('#enBtn').onclick()
assert.equal(document.documentElement.lang,'en')
assert.equal(loadLocale().t('单人挑战'),'Solo Challenge')
assert.deepEqual(nodes.filter(n=>/[一-龥]/.test(n.data)&&n.data!=='中文'),[])
assert.ok(el('#soloHint').textContent.includes('won on try 3'))
solo()
handleTap(point(4));assert.equal(el('#recalibrateBtn').textContent,'Try Again')
el('#recalibrateBtn').onclick();handleTap(point(s.finish))
assert.equal(el('#resultTitle').textContent,'Won on try 2!')
assert.equal(el('#resultSubtitle').textContent,'Attempts: 2 · Failures: 1')
assert.ok(el('#resultSummary').innerHTML.includes('Attempts'))
el('#zhBtn').onclick()
assert.equal(loadLocale().t('单人挑战'),'单人挑战')
assert.ok(el('#soloHint').textContent.includes('第 2 次成功'))
console.log('PASS bilingual screens, language persistence, English retry and shared solo results')
Object.assign(el('#recordedPreview'),{pause(){},load(){},removeAttribute(){}})
let captures=0,stops=0
el('#liveCanvas').captureStream=()=>{
  captures++
  return {getTracks:()=>[{stop(){stops++}}]}
}
global.MediaRecorder=class{
  static isTypeSupported(){return true}
  constructor(stream,options){this.mimeType=options.mimeType}
  start(){this.state='recording'}
  stop(){this.state='inactive'}
}
const toggle=el('#recordToggle')
api.resetChoice()
assert.equal(toggle.checked,false)
api.beginCapture()
assert.equal(captures,0)
assert.equal(el('#recDot').hidden,true)
assert.equal(el('#clipPanel').hidden,true)
assert.equal(el('#noClip').hidden,false)
toggle.checked=true;toggle.onchange()
assert.equal(el('#recordInfoOn').hidden,false)
assert.match(el('#startGameBtn').textContent,/并录像/)
api.beginCapture()
assert.equal(captures,1)
assert.equal(el('#pauseRecording').hidden,false)
const rec=s.recorder
rec.ondataavailable({data:new Blob(['video'])});rec.stop();rec.onstop()
assert.ok(s.recordingBlob.size);assert.equal(el('#saveVideoBtn').hidden,false)
el('#newRoundBtn').onclick()
assert.equal(toggle.checked,false);assert.equal(s.recordingBlob,null)
assert.equal(s.recordingUrl,null);assert.equal(el('#saveVideoBtn').hidden,true)
toggle.checked=true;api.beginCapture()
const late=s.recorder
late.stop();api.resetChoice();api.beginCapture()
late.ondataavailable({data:new Blob(['late'])});late.onstop()
assert.equal(s.recordingBlob,null);assert.equal(el('#clipPanel').hidden,true)
assert.equal(stops,2)
toggle.checked=true
api.beginCapture()
s.recorder.onerror()
s.recorder.stop()
s.recorder.onstop()
assert.equal(el('#recStatus').interrupted,true)
assert.equal(el('#recStatus').textContent,'录像中断')
api.discardClip()
assert.equal(el('#recStatus').interrupted,false)
el('#enBtn').onclick()
toggle.checked=true;toggle.onchange()
assert.match(el('#startGameBtn').textContent,/Play & Record/)
global.MediaRecorder=undefined
api.beginCapture()
assert.equal(el('#saveVideoBtn').hidden,true)
assert.equal(el('#recDot').hidden,true)
assert.match(el('#recordingMessage').textContent,/failed/)
console.log('PASS opt-in recording, off path, export, reset, late events, unsupported browser')

el('#zhBtn').onclick()
el('#newGameBtn').onclick()
assert.equal(s.tool,'mine')
for(s.mapMode of ['border-only','existing-grid'])for(s.rows of [3,4,5])for(s.maxJump of [1,2]){
  s.virtualGrid=false
  let lines=0
  api.drawBoard({save(){},restore(){},beginPath(){},stroke(){},moveTo(){},lineTo(){lines++}},390,740)
  assert.equal(lines,s.mapMode==='border-only'?s.rows+5:4)
  for(s.start of [0,1,2])for(s.finish of [3*s.rows-3,3*s.rows-2,3*s.rows-1]){
    api.updateTarget(99)
    for(let n=1,max=s.mineTarget;n<=max;n++){
      api.updateTarget(n)
      el('#randomMinesBtn').onclick()
      assert.equal(s.mines.size,n)
      assert.ok(findPath())
      assert.ok(!s.mines.has(s.start)&&!s.mines.has(s.finish))
      assert.equal(el('#readyBtn').hidden,false)
      assert.equal(el('#validateBtn').hidden,true)
    }
  }
}
Object.assign(s,{start:0,finish:8,rows:3,maxJump:1})
el('#clearMinesBtn').onclick()
assert.equal(el('#readyBtn').hidden,true)
api.updateTarget(4)
for(const i of [3,4,5])api.editCell(i)
assert.equal(s.mineTarget,4)
assert.equal(api.validate(),false)
assert.equal(el('#readyBtn').disabled,true)
api.editCell(3)
assert.equal(api.validate(),true)
el('#readyBtn').onclick()
assert.equal(el('#readySize').textContent,'3×3')
assert.equal(el('#readyMineCount').textContent,'2')
assert.equal(el('#readyPlayers').textContent,String(s.players))
const previewHTML=fs.readFileSync('index.html','utf8')
assert.doesNotMatch(previewHTML,/如何对齐场地|让起点在画面上方/)
assert.doesNotMatch(previewHTML.split('id="playerMapScreen"')[1].split('</section>')[0],/💣|💥|炸弹|mine|video|canvas/i)
const initial={mines:s.mines,rows:s.rows,start:s.start,finish:s.finish,validation:s.validation}
let previews=0
for(const lang of ['en','zh']){
  el('#'+lang+'Btn').onclick()
  for(const rows of [3,4,5])for(const start of [0,1,2])for(const finish of [rows*3-3,rows*3-2,rows*3-1]){
    Object.assign(s,{rows,start,finish,mines:new Set([3,5])})
    assert.ok(api.validate())
    el('#readyBtn').onclick()
    assert.equal(el('#readySize').textContent,'3×'+rows)
    toggle.checked=true
    toggle.onchange()
    const before=captures
    el('#showPlayerMap').onclick()
    assert.equal(el('#playerMapScreen').active,true)
    for(const id of ['readyScreen','minesScreen','liveScreen','setupScreen'])assert.equal(el('#'+id).active,false)
    const content=el('#playerMap').innerHTML
    const cells=content.match(/<div[^>]*>.*?<\/div>/g)
    assert.equal(cells.length,rows*3)
    cells.forEach((cell,i)=>{
      if(i===start)assert.match(cell,lang==='zh'?/🚩.*起点/:/🚩.*Start/)
      else if(i===finish)assert.match(cell,lang==='zh'?/🏁.*终点/:/🏁.*Finish/)
      else assert.equal(cell,'<div></div>')
    })
    assert.deepEqual([...s.mines],[3,5])
    el('#closePlayerMap').onclick()
    assert.equal(el('#readyScreen').active,true)
    assert.equal(el('#playerMapScreen').active,false)
    assert.ok(toggle.checked)
    assert.equal(captures,before)
    s.mines=new Set([4])
    el('#showPlayerMap').onclick()
    assert.equal(el('#playerMap').innerHTML,content)
    document.keydown({key:'Escape'})
    assert.equal(el('#readyScreen').active,true)
    previews++
  }
}
Object.assign(s,initial)
api.resetChoice()
console.log('PASS '+previews+' bilingual player maps, no mine data, recording preserved, close and reopen')

api.editCell(3)
assert.equal(el('#readyBtn').hidden,true)
assert.equal(el('#validateBtn').hidden,false)
assert.equal(s.validation,null)
el('#clearMinesBtn').onclick()
assert.equal(el('#clearMinesBtn').disabled,true)
assert.equal(s.mineTarget,4)
console.log('PASS grid modes, every board, jump, flag pair and random count, validation reset')
const cues=[]
global.gameSounds={play:async name=>cues.push(name),prepare(){},stop(){}}
el('#soundToggle').checked=true
s.players=1;s.mines=new Set([4]);solo()
handleTap(point(1));handleTap(point(4));handleTap(point(4))
el('#recalibrateBtn').onclick();handleTap(point(8))
assert.deepEqual(cues,['safe','boom','start','win'])
solo()
el('#soundToggle').checked=false
handleTap(point(1))
assert.equal(cues.length,4)
s.players=2;s.playerStates=['playing','waiting']
el('#endGameBtn').onclick()
assert.match(el('#resultSubtitle').textContent,/提前/)
console.log('PASS cues, repeated taps, mute, early finish')
const html=fs.readFileSync('index.html','utf8')
const setup=html.match(/<section[^>]*id="setupScreen"[^>]*>([\s\S]*?)<\/section>/)[1]
assert.equal(html.split('id="soundToggle"').length,2)
assert.ok(setup.includes('id="soundToggle"'))
const appSource=fs.readFileSync('app.js','utf8')
const languageSource=fs.readFileSync('locale.js','utf8')
assert.doesNotMatch(html+appSource+languageSource,/testSound|testStatus|readyTest|liveSound|homeSound|试听|没听到 Start|想听通过音效|Test Start|safe chimes|Bluetooth/)
assert.equal((html.match(/role="switch"/g)||[]).length,3)
for(const id of ['virtualGridToggle','recordToggle','soundToggle']){
  const row=html.match(new RegExp('<label [^>]*for="'+id+'"[^>]*>[\\s\\S]*?</label>'))[0]
  assert.ok(row.includes('toggle-row') && row.includes('id="'+id+'"'))
}
assert.ok(html.includes('地面无格子'))
assert.doesNotMatch(html,/只有外框|查看地图|隐藏炸弹/)
const checked=el('#soundToggle')
checked.checked=false
checked.onchange()
assert.equal(saved.get('party-sound'),'off')
checked.checked=true
checked.onchange()
assert.equal(saved.get('party-sound'),'on')
assert.equal(cues.length,4)
const chinese=nodes.map(n=>n.data)
const entries=JSON.parse(languageSource.split('const english = ')[1].split('\n  let en')[0])
assert.equal(entries['地面无格子'],'No Grid')
assert.equal(entries['展示起终点 ›'],'Show Start & Finish ›')
for(const [key,value] of Object.entries(entries)){
  assert.ok(value.trim()&&!/[一-龥]/.test(value),key)
  assert.ok((appSource+html).includes(key),key)
}
for(const [,key] of appSource.matchAll(/\b(?:t|fail)\('([^']+)'\)/g))assert.ok(entries[key],key)
for(const id of ['enBtn','zhBtn','enBtn']){
  el('#'+id).onclick()
  const en=id==='enBtn'
  assert.equal(checked.checked,true)
  assert.deepEqual(nodes.map(n=>n.data),chinese.map(k=>en?(entries[k]??k):k))
  for(const [key,value] of Object.entries(entries))assert.equal(locale.t(key),en?value:key)
  for(const tool of ['mine','finish','start']){
    api.selectTool(tool)
    assert.equal(/[一-龥]/.test(el('#toolHint').textContent),!en)
  }
  api.resetChoice()
  assert.equal(el('#startGameBtn').textContent,en?'Start Game':'开始游戏')
  assert.equal(locale.t('重置四角'),en?'Reset Corners':'重置四角')
  assert.equal(locale.t('游戏音效'),en?'Game Sounds':'游戏音效')
}
console.log('PASS setup toggle only, no preview, '+Object.keys(entries).length+' translations and round-trip language changes')
global.requestAnimationFrame=()=>1
global.cancelAnimationFrame=()=>{}
el('#calibrationSvg').setPointerCapture=()=>{}
el('#setupVideo').play=async()=>{}
el('#setupVideo').videoWidth=720
el('#previewFrame').getContext=()=>({})
function pointer(type,u,v){
  const p=project(u,v)
  el('#calibrationSvg')[type]({pointerId:1,clientX:p.x*W,clientY:p.y*H})
}
function dragLine(a,b){
  pointer('pointerdown',...a)
  pointer('pointermove',...b)
  pointer('pointerup',...b)
}
function tapAt(u,v){
  const p=project(u,v)
  return cellAtCanvasTap({clientX:p.x*W,clientY:p.y*H})
}
const approx=(x,y)=>assert.ok(Math.abs(x-y)<1e-6,x+' != '+y)
Object.assign(s,{gameStatus:'setup',mapMode:'existing-grid',virtualGrid:true})
for([W,H] of [[390,740],[744,350]])for(s.rows of [3,4,5]){
  api.boardGrid()
  api.openFrame()
  el('#gridReset').onclick()
  const lines=api.boardGrid()
  assert.equal(el('#gridReset').hidden,false)
  assert.equal(tapAt(.4,.05),1)
  dragLine([1/3,.5/s.rows],[.48,.5/s.rows])
  approx(lines.x[1][0],.48);approx(lines.x[1][1],.48)
  assert.equal(tapAt(.4,.05),0)
  dragLine([.48,1],[.25,1])
  approx(lines.x[1][0],.48);approx(lines.x[1][1],.25)
  assert.equal(tapAt(.4,.95),3*s.rows-2)
  dragLine([.53,1/s.rows],[.53,1.3/s.rows])
  approx(lines.y[1][0],1.3/s.rows);approx(lines.y[1][1],1.3/s.rows)
  dragLine([0,1.3/s.rows],[0,.8/s.rows])
  approx(lines.y[1][0],.8/s.rows)
  assert.equal(tapAt(.03,1/s.rows),3)
  assert.equal(tapAt(.94,1/s.rows),2)
  dragLine([.48,0],[.95,0])
  approx(lines.x[1][0],2/3-.065)
  el('#frameDone').onclick()
  const paths=[]
  api.drawBoard({save(){},restore(){},beginPath(){},stroke(){},moveTo(x,y){paths.push([x,y])},lineTo(){}},W,H)
  const startOfVertical=project(lines.x[1][0],0)
  approx(paths[4][0],W*startOfVertical.x);approx(paths[4][1],H*startOfVertical.y)
  for(s.virtualGrid of [false,true])for(let i=0;i<s.rows*3;i++){
    const {r,c}=rc(i),p=api.cellCenter(r,c)
    assert.equal(cellAtCanvasTap({clientX:p.x*W,clientY:p.y*H}),i)
  }
  const corners=JSON.stringify(s.corners)
  api.openFrame()
  el('#gridReset').onclick()
  approx(api.boardGrid().x[1][0],1/3)
  assert.equal(JSON.stringify(s.corners),corners)
  el('#frameBack').onclick()
  approx(api.boardGrid().x[1][0],2/3-.065)
  s.mapMode='border-only'
  api.openFrame()
  assert.equal(el('#gridReset').hidden,true)
  dragLine([1/3,.5],[.45,.5])
  approx(api.boardGrid().x[1][0],1/3)
  el('#frameBack').onclick()
  s.mapMode='existing-grid'
}
console.log('PASS divider drags, tilt, clamping, projected centers and taps, drawing, reset, cancel and border-only')
const partyClips=eval(fs.readFileSync('audio-clips.js','utf8')+'\npartyClips')
assert.match(fs.readFileSync('sw.js','utf8'),/audio-clips.js/)
const audioStarts=[],direct=[]
let mode='ok',unlock,media
global.Audio=class {
  constructor(){media=this}
  play(){
    this.paused=false
    direct.push(this.src)
    if(mode==='denied')return Promise.reject(Error('blocked'))
    if(mode==='delay')return new Promise((_,reject)=>unlock=reject)
    return Promise.resolve()
  }
  pause(){this.paused=true}
}
global.AudioContext=class {
  state='suspended'
  async resume(){this.state='running'}
  decodeAudioData(bytes){assert.ok(bytes.byteLength>1000);return Promise.resolve({duration:1.2})}
  createBufferSource(){return {connect(){},stop(){},start(...args){audioStarts.push(args)}}}
}
const audioEngine=eval(fs.readFileSync('sound.js','utf8')+'\ngameSounds')
;(async()=>{
  for(const name of ['start','safe','boom','win']){
    const playing=audioEngine.play(name)
    assert.equal(direct.at(-1),partyClips[name])
    await playing
    assert.equal(media.paused,false)
  }
  assert.equal(new Set(direct).size,4)
  assert.equal(audioStarts.length,0)
  audioEngine.stop()
  assert.equal(media.paused,true)
  mode='delay'
  const late=audioEngine.play('start')
  mode='ok'
  await audioEngine.play('win')
  unlock(Error('old'))
  await late
  assert.equal(media.paused,false)
  assert.equal(audioStarts.length,0)
  mode='denied'
  await audioEngine.play('safe')
  assert.deepEqual(audioStarts,[[0,0,1.2]])
  console.log('PASS instant media play, stop, late rejection, Web Audio fallback')
})().catch(e=>{console.error(e);process.exitCode=1})
