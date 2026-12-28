const assert=require('node:assert/strict'),fs=require('node:fs')
const elements={}
function el(s){return elements[s]??={style:{},dataset:{},classList:{toggle(){},remove(){},add(){}},append(){},addEventListener(){},setAttribute(){},querySelector:el,querySelectorAll:()=>[],getBoundingClientRect:()=>({width:W,height:H,left:0,top:0})}}
let W,H,api;global.window=global;global.document=el('doc');global.matchMedia=()=>document;global.addEventListener=()=>{};global.scrollTo=()=>{};global.setTimeout=()=>{}
document.createElement=el
global.navigator??={}
eval(fs.readFileSync('app.js','utf8').replace('  // UI wiring','  api={state,rc,findPath,getHomography,project,cellAtCanvasTap,handleTap};\n  // UI wiring'))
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
