const assert=require('node:assert/strict'),fs=require('node:fs')
const elements={}
function el(s){return elements[s]??={style:{},dataset:{},classList:{toggle(){},remove(){},add(){}},append(){},addEventListener(){},setAttribute(){},querySelector:el,querySelectorAll:()=>[],getBoundingClientRect:()=>({width:W,height:H,left:0,top:0})}}
let W,H,api;global.window=global;global.document=el('doc');global.matchMedia=()=>document;global.addEventListener=()=>{};global.scrollTo=()=>{};global.setTimeout=()=>{}
document.createElement=el;document.createElementNS=(_,tag)=>el(tag)
global.navigator??={}
eval(fs.readFileSync('app.js','utf8').replace('  // UI wiring','  api={state,rc,findPath,getHomography,project,cellAtCanvasTap,handleTap,crop,drawBoard};\n  // UI wiring'))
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
handleTap(point(s.finish));assert.equal(s.playerStates[2],'winner')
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
