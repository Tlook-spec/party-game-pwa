(() => {
  'use strict';
  const $ = (s, root=document) => root.querySelector(s);
  const $$ = (s, root=document) => [...root.querySelectorAll(s)];
  const {t,pick}=locale
  let offlineReady=false
  const state = {
    rows:3, cols:3, mapMode:'existing-grid', virtualGrid:true, failures:0, attempt:1, players:4, maxJump:2, discussion:true,
    start:0, finish:8, mines:new Set(), triggered:new Set(), tool:'start', corners:[{x:.12,y:.14},{x:.88,y:.14},{x:.88,y:.86},{x:.12,y:.86}],
    stream:null, recorder:null, chunks:[], recordingBlob:null, recordingUrl:null, recordingStarted:0, elapsedTimer:null,
    events:[], playerStates:[], currentPlayer:0, playerPositions:[], playerVisited:[], finishing:false, gameStatus:'setup', homography:null, validation:null, lastEvent:null,
    canvas:null, ctx:null, raf:null, flashUntil:0, flashText:'', safeUntil:0, gameStartedAt:0, cameraReady:false, locked:false
  };
  const screens=['homeScreen','setupScreen','minesScreen','readyScreen','liveScreen','pausedScreen','resultScreen'];
  function showScreen(id){document.body.classList.toggle('live',id==='liveScreen');document.body.classList.toggle('recal',id==='setupScreen'&&state.gameStatus==='paused');if(id==='homeScreen')release();screens.forEach(x=>$('#'+x).classList.toggle('active',x===id));window.scrollTo(0,0);}
  function toast(msg){const el=$('#toast');el.textContent=msg;el.classList.add('show');setTimeout(()=>el.classList.remove('show'),2300);}
  function log(type,payload={}){state.events.push({type,at:Date.now(),player:state.currentPlayer+1,...payload});}
  function idx(r,c){return r*state.cols+c;} function rc(i){return {r:Math.floor(i/state.cols),c:i%state.cols};}
  function updateSetupGrid(){const g=$('#setupGridSvg');g.innerHTML='';if(!state.virtualGrid)return;
    state.homography=getHomography();
    if(!state.homography)return;
    function line(a,b){
      const l=document.createElementNS('http://www.w3.org/2000/svg','line');
      for(const [k,v] of Object.entries({x1:a.x*1000,y1:a.y*700,x2:b.x*1000,y2:b.y*700,stroke:'#b9f36a','stroke-width':3}))l.setAttribute(k,v);
      g.append(l)
    }
    for(let r=1;r<state.rows;r++)line(project(0,r/state.rows),project(1,r/state.rows))
    for(let c=1;c<3;c++)line(project(c/3,0),project(c/3,1))
  }
  function renderEditor(){const el=$('#mapEditor');el.style.gridTemplateColumns=`repeat(${state.cols},1fr)`;el.innerHTML='';for(let i=0;i<state.rows*state.cols;i++){const b=document.createElement('button');b.className='cell';b.dataset.cell=i;const r=rc(i);if(i===state.start){b.textContent='🚩';b.classList.add('start')}else if(i===state.finish){b.textContent='🏁';b.classList.add('finish')}else if(state.triggered.has(i)){b.textContent='💥';b.classList.add('triggered')}else if(state.mines.has(i)){b.textContent='💣';b.classList.add('mine')}else b.textContent='·';b.addEventListener('click',()=>editCell(i));el.append(b)}$('#mineCount').textContent=state.mines.size||'0';$('#randomHint').textContent=(state.mapMode==='existing-grid'||state.virtualGrid)?t('已有明确格线：可以手工布雷或随机布雷。'):t('没有内部格线：只能手工布雷；随机布雷已关闭。');$('#randomMinesBtn').disabled=!(state.mapMode==='existing-grid'||state.virtualGrid);}
  function editCell(i){if(state.tool==='start'){if(rc(i).r!==0){toast(t('起点请选择第一行'));return}if(state.mines.has(i)||i===state.finish){toast(t('起点不能与终点或炸弹重合'));return}state.start=i}
    else if(state.tool==='finish'){if(rc(i).r!==state.rows-1){toast(t('终点请选择最后一行'));return}if(state.mines.has(i)||i===state.start){toast(t('终点不能与起点或炸弹重合'));return}state.finish=i}
    else if(state.tool==='mine'){if(i===state.start||i===state.finish){toast(t('起点和终点不能布雷'));return}state.mines.has(i)?state.mines.delete(i):state.mines.add(i)}
    else {if(i===state.start)state.start=-1;else if(i===state.finish)state.finish=-1;else state.mines.delete(i)}
    state.validation=null;$('#readyBtn').disabled=true;$('#validationResult').className='validation-result';$('#validationResult').textContent=t('地图已修改，请重新检查');renderEditor();}
  function neighbors(i){const {r,c}=rc(i),out=[];for(const dc of [-1,1]){const nc=c+dc;if(nc>=0&&nc<state.cols)out.push(idx(r,nc))}for(let dr=1;dr<=state.maxJump;dr++){for(let dc=-dr;dc<=dr;dc++){const nr=r+dr,nc=c+dc;if(nr<state.rows&&nc>=0&&nc<state.cols)out.push(idx(nr,nc));}}return out;}
  function findPath(){if(state.start<0||state.finish<0)return null;const q=[[state.start]],seen=new Set([state.start]);while(q.length){const path=q.shift(),last=path[path.length-1];if(last===state.finish)return path;for(const n of neighbors(last)){if(!seen.has(n)&&!state.mines.has(n)){seen.add(n);q.push([...path,n])}}}return null;}
  function validate(){const path=findPath();state.validation=path;const box=$('#validationResult');if(path){box.className='validation-result ok';box.textContent=pick(`✓ 路线检查通过。找到一条 ${path.length-1} 步的安全路线。`,`✓ Safe path found. Moves: ${path.length-1}.`);$('#readyBtn').disabled=false;return true}else{box.className='validation-result bad';box.textContent=t('✕ 当前地图没有安全路线，请移除或移动炸弹。');$('#readyBtn').disabled=true;return false}}
  function randomMines(){if(!(state.mapMode==='existing-grid'||state.virtualGrid)){toast(t('没有明确格线时只能手工布雷'));return}const original=state.mines;const count=Math.min(Number($('#mineCount').textContent)||3,state.rows*state.cols-2);const eligible=Array.from({length:state.rows*state.cols},(_,i)=>i).filter(i=>i!==state.start&&i!==state.finish);let chosen=null;for(let attempt=0;attempt<600;attempt++){const shuffled=[...eligible].sort(()=>Math.random()-.5);const mines=new Set(shuffled.slice(0,count));state.mines=mines;if(findPath()){chosen=mines;break}}if(!chosen){state.mines=original;toast(t('无法生成可通关地图，请减少炸弹数量'));return}state.mines=chosen;state.validation=null;$('#readyBtn').disabled=true;renderEditor();validate();toast(t('已生成可通关雷区'));}
  // Projective transform: map normalized board coordinates to the calibrated camera quadrilateral.
  function solveLinear(A,b){const n=b.length;A=A.map((r,i)=>[...r,b[i]]);for(let i=0;i<n;i++){let max=i;for(let j=i+1;j<n;j++)if(Math.abs(A[j][i])>Math.abs(A[max][i]))max=j;[A[i],A[max]]=[A[max],A[i]];const p=A[i][i];if(Math.abs(p)<1e-10)return null;for(let k=i;k<=n;k++)A[i][k]/=p;for(let j=0;j<n;j++){if(j===i)continue;const f=A[j][i];for(let k=i;k<=n;k++)A[j][k]-=f*A[i][k]}}return A.map(r=>r[n]);}
  function getHomography(){
    if(state.corners.some((a,i,p)=>{
      const b=p[(i+1)%4],c=p[(i+2)%4];
      return (b.x-a.x)*(c.y-b.y)-(b.y-a.y)*(c.x-b.x)<.015
    }))return null;
const src=[[0,0],[1,0],[1,1],[0,1]],dst=state.corners;const A=[],b=[];for(let i=0;i<4;i++){const [x,y]=src[i],{x:u,y:v}=dst[i];A.push([x,y,1,0,0,0,-u*x,-u*y]);b.push(u);A.push([0,0,0,x,y,1,-v*x,-v*y]);b.push(v)}const h=solveLinear(A,b);return h?[...h,1]:null;}
  function project(u,v){const h=state.homography;if(!h)return{x:u,y:v};const d=h[6]*u+h[7]*v+1;return{x:(h[0]*u+h[1]*v+h[2])/d,y:(h[3]*u+h[4]*v+h[5])/d};}
  function inversePoint(px,py){const p=state.corners; // inverse homography by solving destination->unit square
    const src=p.map(q=>[q.x,q.y]),dst=[{x:0,y:0},{x:1,y:0},{x:1,y:1},{x:0,y:1}],A=[],b=[];for(let i=0;i<4;i++){const [x,y]=src[i],{x:u,y:v}=dst[i];A.push([x,y,1,0,0,0,-u*x,-u*y]);b.push(u);A.push([0,0,0,x,y,1,-v*x,-v*y]);b.push(v)}const h=solveLinear(A,b);if(!h)return null;const d=h[6]*px+h[7]*py+1;if(Math.abs(d)<1e-8)return null;return{x:(h[0]*px+h[1]*py+h[2])/d,y:(h[3]*px+h[4]*py+h[5])/d};}
  function updateCornersSvg(){const pts=state.corners.map(p=>`${p.x*1000},${p.y*700}`).join(' ');$('#calibrationPoly').setAttribute('points',pts);$$('#calibrationHandles circle').forEach((c,i)=>{c.setAttribute('cx',state.corners[i].x*1000);c.setAttribute('cy',state.corners[i].y*700)});updateSetupGrid();}
  let dragCorner=-1;const svg=$('#calibrationSvg');svg.addEventListener('pointerdown',e=>{const c=e.target.closest('circle[data-corner]');if(!c)return;dragCorner=Number(c.dataset.corner);svg.setPointerCapture(e.pointerId)});svg.addEventListener('pointermove',e=>{if(dragCorner<0)return;const r=svg.getBoundingClientRect();state.corners[dragCorner]={x:Math.max(0,Math.min(1,(e.clientX-r.left)/r.width)),y:Math.max(0,Math.min(1,(e.clientY-r.top)/r.height))};updateCornersSvg()});svg.addEventListener('pointerup',()=>dragCorner=-1);svg.addEventListener('pointercancel',()=>dragCorner=-1);
  async function startCamera(){try{if(!navigator.mediaDevices?.getUserMedia)throw new Error(t('当前浏览器不支持摄像头访问，请使用 HTTPS 下的 Safari。'));if(state.stream)state.stream.getTracks().forEach(t=>t.stop());state.stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'},width:{ideal:1280},height:{ideal:720}},audio:false});$('#setupVideo').srcObject=state.stream;$('#liveVideo').srcObject=state.stream;await $('#setupVideo').play();$('#setupPlaceholder').style.display='none';$('#livePlaceholder').style.display='none';state.cameraReady=true;openFrame();}catch(e){toast(e.message||t('无法开启摄像头'));}}
  // Preview and recording share the same centre crop, independent of CSS video letterboxing.
  function crop(sw,sh,w,h){
    const scale=Math.max(w/sw,h/sh),cw=w/scale,ch=h/scale
    return [(sw-cw)/2,(sh-ch)/2,cw,ch]
  }
  function paint(ctx,v,w,h){
    if(v.readyState<2||!v.videoWidth||!v.videoHeight)return
    ctx.drawImage(v,...crop(v.videoWidth,v.videoHeight,w,h),0,0,w,h)
  }
  let previewLoop=0,editing=false,previousCorners
  function drawPreview(){
    const stage=$('#setupStage'),v=$('#setupVideo'),c=$('#previewFrame')
    if(editing && stage.clientWidth && stage.clientHeight){
      const ratio=state.gameStatus==='paused'?state.canvas.width/state.canvas.height:stage.clientWidth/stage.clientHeight
      const w=2*Math.round(640*Math.min(1,ratio)),h=2*Math.round(640*Math.min(1,1/ratio))
      if(c.width!==w||c.height!==h){c.width=w;c.height=h}
      // Preserve round handles and consistent touch targets for both orientations.

      $$('#calibrationHandles circle').forEach((dot,i)=>{
        const x=state.corners[i].x*1000,y=state.corners[i].y*700
        dot.setAttribute('transform','translate('+x+' '+y+') scale('+(1000/stage.clientWidth)+' '+(700/stage.clientHeight)+') translate('+(-x)+' '+(-y)+')')
      })
    }
    paint(c.getContext('2d'),v,c.width,c.height)
    previewLoop=requestAnimationFrame(drawPreview)
  }
  function openFrame(){
    if(editing)return
    editing=true;previousCorners=state.corners.map(p=>({...p}))
    document.body.classList.add('framing')
    const stage=$('#setupStage')
    if(state.gameStatus==='paused'){
      const fit=()=>{
        const parent=stage.parentNode,bar=$('#frameTools')
        const css=getComputedStyle(parent)
        const wide=matchMedia('(orientation:landscape)').matches
        const width=parent.clientWidth-parseFloat(css.paddingLeft)-parseFloat(css.paddingRight)-(wide?112:0)
        const height=parent.clientHeight-parseFloat(css.paddingTop)-parseFloat(css.paddingBottom)-(wide?0:bar.offsetHeight+8)
        const ratio=state.canvas.width/state.canvas.height
        stage.style.maxWidth=Math.min(width,height*ratio)+'px'
        stage.style.maxHeight=Math.min(height,width/ratio)+'px'
      }
      state.fit=fit;window.addEventListener('resize',fit);requestAnimationFrame(()=>{if(editing)fit()})
    }
    $('#frameTools').hidden=false;$('#frameBack').hidden=state.gameStatus==='paused'
    $('#previewFrame').hidden=false;$('#cameraBadge').textContent=t('拖动四角 · 起点在上方')
    $('#setupVideo').play().catch(()=>{})
    updateCornersSvg();cancelAnimationFrame(previewLoop);drawPreview()
  }
  function closeFrame(){
    if(state.fit){window.removeEventListener('resize',state.fit);state.fit=null}
    $('#setupStage').style.maxWidth='';$('#setupStage').style.maxHeight=''
    editing=false;document.body.classList.remove('framing')
    $('#frameTools').hidden=true;$('#cameraBadge').textContent=t('相机已开启')
    const c=$('#previewFrame')
    $('#setupStage').style.aspectRatio=c.width+'/'+c.height
    $$('#calibrationHandles circle').forEach(dot=>dot.removeAttribute('transform'))
  }
  function setupCanvas(){
    const c=$('#liveCanvas'),preview=$('#previewFrame')
    c.width=preview.width;c.height=preview.height;c.style.aspectRatio=c.width+'/'+c.height
    state.canvas=c;state.ctx=c.getContext('2d')
  }
  function drawBoard(ctx,w,h){
    function segment(u,v,x,y){
      const a=project(u,v),b=project(x,y)
      ctx.moveTo(a.x*w,a.y*h);ctx.lineTo(b.x*w,b.y*h)
    }
    function stroke(width,alpha){
      ctx.lineWidth=width+2;ctx.strokeStyle='rgba(0,0,0,.55)';ctx.stroke()
      ctx.lineWidth=width;ctx.strokeStyle='rgba(196,255,109,'+alpha+')';ctx.stroke()
    }
    const unit=Math.max(1.5,Math.min(w,h)/360)
    ctx.save();ctx.beginPath()
    segment(0,0,1,0);segment(1,0,1,1);segment(1,1,0,1);segment(0,1,0,0)
    stroke(1.8*unit,.98)
    if(state.virtualGrid){
      ctx.beginPath()
      for(let i=1;i<state.rows;i++)segment(0,i/state.rows,1,i/state.rows)
      for(let i=1;i<state.cols;i++)segment(i/state.cols,0,i/state.cols,1)
      stroke(unit,.82)
    }
    ctx.restore()
  }
  function drawLive(){if(!state.ctx)return;const c=state.canvas,ctx=state.ctx,v=$('#liveVideo'),w=c.width,h=c.height;if(v.readyState>=2){paint(ctx,v,w,h)}else{ctx.fillStyle='#101827';ctx.fillRect(0,0,w,h)}
    drawBoard(ctx,w,h)
    // Overlay mine icons in host view; they are not shown on the real ground or to players.
    for(const i of [state.start,state.finish,...state.mines]){const {r,c:col}=rc(i),p=project((col+.5)/state.cols,(r+.5)/state.rows),x=p.x*w,y=p.y*h;ctx.save();ctx.font=`${Math.max(26,Math.min(w,h)*.055)}px system-ui`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.shadowColor='#000';ctx.shadowBlur=10;ctx.fillText(i===state.start?"🚩":i===state.finish?"🏁":state.triggered.has(i)?'💥':'💣',x,y);ctx.restore()}
    ctx.save()
    ctx.font='bold '+Math.round(Math.min(w,h)*.047)+'px system-ui'
    ctx.fillStyle='#fff';ctx.shadowColor='#000';ctx.shadowBlur=7
    ctx.fillText(state.players===1?soloStatus():'P'+(state.currentPlayer+1)+'  '+pick(({playing:'挑战中',out:'出局',winner:'获胜'})[state.playerStates[state.currentPlayer]],state.playerStates[state.currentPlayer].toUpperCase()),w*.03,h*.07,w*.94)
    if(state.finishing){ctx.textAlign='center';ctx.fillText($('#resultTitle').textContent+(state.players===1?'':'  ·  '+state.triggered.size+' 💥'),w/2,h*.88)}
    ctx.restore()
    if(state.flashUntil>Date.now()){ctx.save();ctx.fillStyle='rgba(255,50,50,.2)';ctx.fillRect(0,0,w,h);ctx.font=`900 ${Math.max(48,w*.12)}px system-ui`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.shadowColor='#a71920';ctx.shadowBlur=24;ctx.fillStyle='#fff';ctx.fillText(state.flashText,w/2,h/2);ctx.restore()}
    if(state.safeUntil>Date.now()){ctx.save();ctx.font=`900 ${Math.max(30,w*.07)}px system-ui`;ctx.textAlign='center';ctx.fillStyle='#b9f36a';ctx.fillText(t('安全 ✓'),w/2,h*.18);ctx.restore()}
    if(state.gameStatus==='paused'){ctx.fillStyle='#0009';ctx.fillRect(0,0,w,h);ctx.fillStyle='#fff';ctx.font=`bold ${Math.max(30,w*.06)}px system-ui`;ctx.textAlign='center';ctx.fillText(t('暂停中'),w/2,h/2)}
    state.raf=requestAnimationFrame(drawLive)}
  function cellAtCanvasTap(e){const rect=$('#liveCanvas').getBoundingClientRect();const x=(e.clientX-rect.left)/rect.width,y=(e.clientY-rect.top)/rect.height;const uv=inversePoint(x,y);if(!uv||uv.x<0||uv.x>=1||uv.y<0||uv.y>=1)return null;const col=Math.floor(uv.x*state.cols),r=Math.floor(uv.y*state.rows);return idx(r,col)}
  function flash(text){state.flashText=text;state.flashUntil=Date.now()+800;const el=$('#eventFlash');$('#eventFlashText').textContent=text;el.classList.remove('show');void el.offsetWidth;el.classList.add('show');setTimeout(()=>el.classList.remove('show'),700)}
  function soloStatus(){return pick('第 '+state.attempt+' 次挑战 · 失败 '+state.failures+' 次',`Try ${state.attempt} · Failures ${state.failures}`)}
  function renderPlayers(){const strip=$('#playerStrip');strip.innerHTML='';
    if(state.players===1){
      strip.textContent=soloStatus()
      return
    }
    state.playerStates.forEach((p,i)=>{const s=document.createElement('span');s.className='player-chip'+(i===state.currentPlayer?' current':'')+(p==='out'?' out':'');s.textContent=`P${i+1} ${p==='out'?t('出局'):p==='winner'?t('获胜'):i===state.currentPlayer?t('当前'):t('等待')}`;strip.append(s)})}
  function updateLivePlayer(){const p=state.currentPlayer+1;$('#livePlayer').textContent=state.players===1?t('单人挑战'):pick(`玩家 ${p}`,`PLAYER ${p}`);renderPlayers()}
  function nextPlayer(){
    if(state.players===1){
      state.attempt=state.failures+1
      state.playerPositions[0]=state.start;state.playerVisited[0]=new Set([state.start])
      state.playerStates[0]='playing';state.flashUntil=state.safeUntil=0
      log('Retry',{attempt:state.attempt});updateLivePlayer();return
    }
    let n=state.currentPlayer+1;while(n<state.playerStates.length&&state.playerStates[n]!=='waiting')n++;if(n>=state.playerStates.length){finishGame(null);return}state.currentPlayer=n;state.playerStates[n]='playing';state.playerPositions[n]=state.start;state.playerVisited[n]=new Set([state.start]);updateLivePlayer();log('PlayerStart')}
  function finishGame(winner){if(state.finishing)return;state.finishing=true;state.gameStatus='finished';log(winner!==null?'Winner':'GameEnd',{winner:winner!==null?winner+1:null});const duration=Math.max(0,Math.round((Date.now()-state.gameStartedAt)/1000));$('#resultEmoji').textContent=winner!==null?'🏆':'🎮';$('#resultTitle').textContent=winner!==null?pick(`玩家 ${winner+1} 获胜！`,`PLAYER ${winner+1} WIN!`):t('游戏结束');$('#resultSubtitle').textContent=winner!==null?t('第一个成功抵达终点的人获胜！'):t('所有玩家都已出局。');$('#resultSummary').innerHTML=`<div><b>${state.playerStates.length}</b><small>${t('玩家人数')}</small></div><div><b>${state.triggered.size}</b><small>${t('触发炸弹')}</small></div><div><b>${Math.floor(duration/60)}:${String(duration%60).padStart(2,'0')}</b><small>${t('游戏时长')}</small></div>`;if(state.players===1){
      const won=winner!==null
      $('#resultTitle').textContent=won?pick('第 '+state.attempt+' 次通关成功',`Won on try ${state.attempt}!`):t('挑战结束')
      $('#resultSubtitle').textContent=pick('共尝试 '+state.attempt+' 次，踩雷失败 '+state.failures+' 次',`Attempts: ${state.attempt} · Failures: ${state.failures}`)
      $('#resultSummary').innerHTML=`<div><b>${state.attempt}</b><small>${t('尝试次数')}</small></div><div><b>${state.failures}</b><small>${t('失败次数')}</small></div><div><b>${duration}s</b><small>${t('总用时')}</small></div>`
      try{localStorage.setItem('party-solo-last',JSON.stringify({won,attempt:state.attempt,failures:state.failures,duration}))}catch{}
    }
    setTimeout(()=>{if(state.recorder&&state.recorder.state!=='inactive')state.recorder.stop();if(state.raf)cancelAnimationFrame(state.raf);if(state.elapsedTimer)clearInterval(state.elapsedTimer);release();showScreen('resultScreen')},1300);}
  function outControls(out){
    $('#pauseBtn').textContent=out?t('撤销误点'):t('Ⅱ 暂停')
    $('#recalibrateBtn').textContent=out?(state.players===1?t('再试一次'):state.currentPlayer+1===state.players?t('结束本轮'):t('下一位玩家')):t('重新校准')
    $('#tapTip').textContent=out?(state.players===1?t('踩雷了，请回到起点'):t('已出局 · 请交接')):t('点击炸弹或终点，安全步可省略')
  }
  function handleTap(e){if(state.gameStatus!=='playing')return;const i=cellAtCanvasTap(e);if(i===null){toast(t('点击位置不在地图外框内'));return}const {r,c}=rc(i);const current=state.playerPositions[state.currentPlayer];if(i===current){toast(t('玩家已经在这个位置'));return}if(!state.mines.has(i)&&i!==state.finish&&!neighbors(current).includes(i)){toast(pick('这一步不符合规则：不能回到前面的行，最多向前跨 '+state.maxJump+' 行',`No backtracking. Max rows per jump: ${state.maxJump}.`));return}if(state.playerVisited[state.currentPlayer]?.has(i)){toast(t('不能重复踩已经走过的格子'));return}log('HostCellSelected',{row:r,col:c});if(state.mines.has(i)){state.gameStatus='out';state.safeUntil=0;state.failures++;state.wasHit=state.triggered.has(i);state.hit=i;state.triggered.add(i);state.playerStates[state.currentPlayer]='out';log('MineTriggered',{row:r,col:c});log('PlayerOut',{row:r,col:c});flash('BOOM!');toast(state.players===1?pick('失败 '+state.failures+' 次',`Failures: ${state.failures}`):pick(`玩家 ${state.currentPlayer+1} 出局`,`Player ${state.currentPlayer+1} OUT`));renderPlayers();outControls(true)}else if(i===state.finish){state.playerStates[state.currentPlayer]='winner';state.playerPositions[state.currentPlayer]=i;flash(t('胜利！'));finishGame(state.currentPlayer)}else{state.playerPositions[state.currentPlayer]=i;state.playerVisited[state.currentPlayer].add(i);state.safeUntil=Date.now()+650;toast(t('安全 ✓'));}}
  function recordingChoice() {
    const enabled=$('#recordToggle').checked
    $('#previewOnly').hidden=enabled
    $('#recordInfoOn').hidden=!enabled
    $('#startGameBtn').textContent=t(enabled?'● 开始游戏并录像':'开始游戏')
  }
  function resetChoice(){
    $('#recordToggle').checked=false
    recordingChoice()
  }
  $('#recordToggle').onchange=recordingChoice
  function indicator(active, interrupted=false){
    $('#recDot').hidden=!active
    $('#pauseRecording').hidden=!active
    $('#recStatus').textContent=t(active?'录制中':interrupted?'录像中断':'未录制')
  }
  function discardClip(){
    const previous=state.recorder
    state.recorder=null
    if(previous?.state==='recording')previous.stop()
    if(state.recordingUrl)URL.revokeObjectURL(state.recordingUrl)
    state.recordingUrl=null
    state.recordingBlob=null
    state.chunks=[]
    const video=$('#recordedPreview')
    video.pause();video.removeAttribute('src');video.load()
    video.hidden=true
    $('#saveVideoBtn').hidden=true
    $('#recordingMessage').textContent=''
    $('#clipPanel').hidden=true
    $('#noClip').hidden=false
    indicator(false)
  }
  function beginCapture(){
    const enabled=$('#recordToggle').checked
    discardClip()
    if(!enabled)return
    $('#noClip').hidden=true
    $('#clipPanel').hidden=false
    const message=$('#recordingMessage')
    const canvas=$('#liveCanvas')
    function fail(reason){
      indicator(false)
      toast(t(reason))
      message.textContent=t('录像失败，本局没有可保存的视频。')
    }
    if(!canvas.captureStream||!window.MediaRecorder){
      fail('此浏览器不支持合成录像，将以无录像模式继续游戏')
      return
    }
    let stream
    const stopTracks=()=>stream?.getTracks().forEach(track=>track.stop())
    try{
      stream=canvas.captureStream(25)
      const mime=['video/mp4;codecs=h264','video/mp4','video/webm;codecs=vp9','video/webm;codecs=vp8','video/webm']
        .find(m=>MediaRecorder.isTypeSupported?.(m))
      const rec=new MediaRecorder(stream,mime?{mimeType:mime,videoBitsPerSecond:3500000}:undefined)
      state.recorder=rec
      const parts=[]
      let interrupted=false
      rec.onerror=()=>{
        if(state.recorder!==rec)return
        interrupted=true
        indicator(false,true)
        message.textContent=t('录像中断')
        toast(t('录像中断'))
      }
      rec.ondataavailable=e=>{
        if(state.recorder===rec && e.data?.size)parts.push(e.data)
      }
      rec.onstop=()=>{
        stopTracks()
        if(state.recorder!==rec)return
        interrupted=interrupted||!state.finishing
        indicator(false,interrupted)
        if(!parts.length){fail('录像失败，本局没有可保存的视频。');return}
        const type=rec.mimeType||parts[0].type||'video/webm'
        state.recordingBlob=new Blob(parts,{type})
        parts.length=0
        state.recordingUrl=URL.createObjectURL(state.recordingBlob)
        const preview=$('#recordedPreview')
        preview.src=state.recordingUrl
        preview.hidden=false
        $('#saveVideoBtn').hidden=false
        message.textContent=(interrupted?t('录像中断，视频可能不完整。')+' ':'')+t('录像只在本机，离开此页前请保存。')
      }
      rec.start(1000)
      message.textContent=t('正在生成本机录像…')
      indicator(true)
    }catch{
      state.recorder=null
      stopTracks()
      fail('录像启动失败，游戏仍可继续')
    }
  }
  function release(){
    cancelAnimationFrame(previewLoop);$('#previewFrame').hidden=true;state.stream?.getTracks().forEach(t=>t.stop());state.stream=null;state.cameraReady=false
    $('#setupPlaceholder').style.display='';$('#cameraBadge').textContent=t('相机未开启')
  }
  async function beginGame(){
    if(state.gameStatus==='playing')return
    state.failures=0;state.attempt=1;outControls(false)
    if(!state.cameraReady){showScreen('setupScreen');await startCamera();return}state.homography=getHomography();if(!state.homography){toast(t('地图校准失败，请重置四角'));return}setupCanvas();state.triggered.clear();state.playerStates=Array.from({length:state.players},(_,i)=>i===0?'playing':'waiting');state.playerPositions=Array.from({length:state.players},()=>state.start);state.playerVisited=Array.from({length:state.players},()=>new Set([state.start]));state.finishing=false;state.currentPlayer=0;state.events=[];state.gameStatus='playing';state.gameStartedAt=Date.now();log('GameStart');showScreen('liveScreen');$('#liveVideo').play().catch(()=>{});drawLive();beginCapture();updateLivePlayer();state.elapsedTimer=setInterval(()=>{const s=Math.floor((Date.now()-state.gameStartedAt)/1000);$('#elapsed').textContent=`${String(Math.floor(s/60)).padStart(2,'0')}:${String(s%60).padStart(2,'0')}`},500);$('#liveCanvas').removeEventListener('pointerup',handleTap);$('#liveCanvas').addEventListener('pointerup',handleTap);}
  function pauseGame(){if(state.gameStatus!=='playing')return;state.gameStatus='paused';log('GamePaused');showScreen('pausedScreen')}
  function resumeGame(){if(state.gameStatus!=='paused')return;state.gameStatus='playing';log('GameResumed');showScreen('liveScreen');$('#liveVideo').play().catch(()=>{});$('#liveCanvas').removeEventListener('pointerup',handleTap);$('#liveCanvas').addEventListener('pointerup',handleTap);}
  function doRecalibrate(){if(state.gameStatus==='playing'){state.gameStatus='paused';log('GamePaused')}showScreen('setupScreen');$('#toMinesBtn').textContent=t('返回游戏（保留当前进度）');$('#toMinesBtn').dataset.recal='1';openFrame();toast(t('请重新对准地图并拖动四角；炸弹和玩家状态不会改变'))}
  function saveVideo(){if(!state.recordingBlob){toast(t('没有可保存的录像'));return}const file=new File([state.recordingBlob],`party-game-${Date.now()}.${state.recordingBlob.type.includes('mp4')?'mp4':'webm'}`,{type:state.recordingBlob.type});if(navigator.canShare?.({files:[file]})&&navigator.share){navigator.share({files:[file],title:t('Party Game 游戏录像')}).catch(()=>{})}else{const a=document.createElement('a');a.href=state.recordingUrl;a.download=file.name;document.body.append(a);a.click();a.remove();toast(t('已尝试下载录像；请检查“文件”或下载列表。'))}}
  // UI wiring
  $('#newGameBtn').onclick=()=>{
    $('#readyBtn').disabled=true
    $('#validationResult').className='validation-result'
    $('#validationResult').textContent=t('尚未检查地图')
    $('.tool-segment button').click()
    setPlayers(state.players)
    state.mines.clear();state.triggered.clear();state.start=0;state.finish=state.rows*state.cols-1;state.validation=null;showScreen('setupScreen');renderEditor();updateCornersSvg()};$$('[data-back]').forEach(b=>b.onclick=()=>{showScreen(b.dataset.back);if(b.dataset.back==='setupScreen'&&state.cameraReady)openFrame()});
  $$('#mapModeChoices .choice').forEach(b=>b.onclick=()=>{ $$('#mapModeChoices .choice').forEach(x=>x.classList.toggle('selected',x===b));state.mapMode=b.dataset.mode;state.virtualGrid=state.mapMode==='existing-grid';$('#virtualGridToggle').checked=state.virtualGrid;updateSetupGrid();renderEditor()});
  $$('#sizeChoices button').forEach(b=>b.onclick=()=>{$$('#sizeChoices button').forEach(x=>x.classList.toggle('selected',x===b));const [c,r]=b.dataset.size.split('x').map(Number);state.cols=c;state.rows=r;state.start=0;state.finish=state.rows*state.cols-1;state.mines.clear();state.validation=null;renderEditor();updateSetupGrid()});
  $('#virtualGridToggle').onchange=e=>{state.virtualGrid=e.target.checked;updateSetupGrid();renderEditor()};function setPlayers(n){
    state.players=Math.max(1,Math.min(8,n))
    $('#playersCount').textContent=state.players
    $('#playersMinus').disabled=state.players===1;$('#playersPlus').disabled=state.players===8
    $('#playerLabel').textContent=state.players===1?t('单人挑战'):t('玩家人数')
    $('#discussionRow').hidden=state.players===1;$('#soloHint').hidden=state.players!==1
    if(state.players===1)try{
      const last=JSON.parse(localStorage.getItem('party-solo-last'))
      if(last)$('#soloHint').textContent=pick('踩雷后可继续挑战。上次'+(last.won?'第 '+last.attempt+' 次成功':'未通关')+'，失败 '+last.failures+' 次。','Retry after each hit. Last game: '+(last.won?'won on try '+last.attempt:'unfinished')+' · Failures: '+last.failures)
    }catch{}
  }
  $('#playersMinus').onclick=()=>setPlayers(state.players-1)
  $('#playersPlus').onclick=()=>setPlayers(state.players+1)
  $$('#jumpChoices button').forEach(b=>b.onclick=()=>{$$('#jumpChoices button').forEach(x=>x.classList.toggle('selected',x===b));state.maxJump=Number(b.dataset.jump)});$('#discussionToggle').onchange=e=>state.discussion=e.target.checked;
  $('#cameraStartBtn').onclick=()=>state.cameraReady?openFrame():startCamera()
  $('#frameReset').onclick=()=>$('#resetCornersBtn').click()
  $('#frameBack').onclick=()=>{state.corners=previousCorners;closeFrame();updateCornersSvg()}
  $('#frameDone').onclick=()=>{
    if(!$('#setupVideo').videoWidth)return toast(t('请稍等，正在加载画面'))
    if(!getHomography())return toast(t('请重新对准四角，避免交叉'))
    closeFrame();$('#toMinesBtn').click()
  }
  $('#resetCornersBtn').onclick=()=>{state.corners=[{x:.12,y:.14},{x:.88,y:.14},{x:.88,y:.86},{x:.12,y:.86}];updateCornersSvg()};
  $('#toMinesBtn').onclick=()=>{if(!getHomography())return toast(t('请重新对准四角，避免交叉'));if($('#toMinesBtn').dataset.recal==='1'){cancelAnimationFrame(previewLoop);state.homography=getHomography();$('#toMinesBtn').dataset.recal='';$('#toMinesBtn').textContent=t('下一步：设置炸弹 →');resumeGame();return}if(!state.cameraReady){startCamera();return}state.homography=getHomography();cancelAnimationFrame(previewLoop);showScreen('minesScreen');renderEditor()};
  $$('.tool-segment button').forEach(b=>b.onclick=()=>{$$('.tool-segment button').forEach(x=>x.classList.toggle('selected',x===b));state.tool=b.dataset.tool;$('#toolHint').textContent=({start:t('点击第一行的格子设置起点。'),finish:t('点击最后一行的格子设置终点。'),mine:t('点击格子添加或移除炸弹。'),erase:t('点击格子清除该位置的设置。')})[state.tool]});
  $('#mineMinus').onclick=()=>{$('#mineCount').textContent=Math.max(1,(Number($('#mineCount').textContent)||3)-1)};$('#minePlus').onclick=()=>{$('#mineCount').textContent=Math.min(state.rows*state.cols-2,(Number($('#mineCount').textContent)||3)+1)};$('#randomMinesBtn').onclick=randomMines;$('#clearMinesBtn').onclick=()=>{state.mines.clear();state.validation=null;$('#readyBtn').disabled=true;renderEditor()};$('#validateBtn').onclick=validate;
  $('#readyBtn').onclick=()=>{if(!validate())return;state.locked=true;$('#readySummary').innerHTML=`<div><b>${state.rows}×${state.cols}</b><small>${t('地图尺寸')}</small></div><div><b>${state.mines.size}</b><small>${t('隐藏炸弹')}</small></div><div><b>${state.players}</b><small>${t('玩家人数')}</small></div>`;resetChoice();showScreen('readyScreen')};
  $('#startGameBtn').onclick=beginGame;$('#pauseBtn').onclick=()=>{
    if(state.gameStatus!=='out')return pauseGame()
    state.failures--;if(!state.wasHit)state.triggered.delete(state.hit)
    state.playerStates[state.currentPlayer]='playing'; state.gameStatus='playing';state.flashUntil=0;log('Undo');renderPlayers();outControls(false)
  }
  $('#resumeBtn').onclick=resumeGame
  $('#recalibrateBtn').onclick=()=>{
    if(state.gameStatus!=='out')return doRecalibrate()
    outControls(false);state.gameStatus='playing';nextPlayer()
  };
$('#pausedRecalibrateBtn').onclick=()=>{showScreen('setupScreen');$('#toMinesBtn').textContent=t('返回游戏（保留当前进度）');$('#toMinesBtn').dataset.recal='1';openFrame();toast(t('拖动四角重新校准，然后点击“确认范围”'))};$('#endGameBtn').onclick=()=>finishGame(null);$('#pausedEndBtn').onclick=()=>finishGame(null);$('#saveVideoBtn').onclick=saveVideo;$('#newRoundBtn').onclick=()=>{discardClip();resetChoice();state.triggered.clear();state.playerStates=[];state.gameStatus='setup';showScreen('setupScreen')};$('#homeBtn').onclick=()=>{discardClip();resetChoice();showScreen('homeScreen')};
  // Keep app awake while playing where supported.
  let wakeLock=null;document.addEventListener('visibilitychange',async()=>{if(document.visibilityState==='visible'&&state.gameStatus==='playing'&&navigator.wakeLock){try{wakeLock=await navigator.wakeLock.request('screen')}catch{}}});
  matchMedia('(orientation:landscape)').addEventListener('change',()=>{if(state.gameStatus==='playing')doRecalibrate()});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pauseGame()})
  let refreshUpdates
  locale.init(()=>{
    refreshUpdates?.()
    setPlayers(state.players)
    renderEditor()
    $('#offlinePill').textContent=t(offlineReady?'离线可用':'检查缓存中')
    $('#toolHint').textContent=t('先点击一个格子设置起点。起点默认在第一行。')
    $('#validationResult').textContent=t('尚未检查地图')
    $('#cameraBadge').textContent=t('相机未开启')
    $('#toast').classList.remove('show')
  })
  updateCornersSvg();renderEditor()
  if(typeof setupUpdates==='function')refreshUpdates=setupUpdates({
    pick,
    onCacheReady(){offlineReady=true;$('#offlinePill').textContent=t('离线可用')},
    canReload:()=>!state.stream && (!state.recorder||state.recorder.state==='inactive')
  })
  window.addEventListener('beforeunload',()=>{if(state.stream)state.stream.getTracks().forEach(t=>t.stop());if(state.raf)cancelAnimationFrame(state.raf)});
})();
