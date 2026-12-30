// Chinese is the default. All strings ship with the offline app.
const locale = (() => {
  const english = {
    "校准只用相机预览，不录像、不录音。画面在本机处理，游戏不会上传。": "Calibration uses a live preview only. No recording, audio or uploads.",
    "本局录像": "Record this round",
    "画面只在本机处理。游戏不会上传视频，也不采集声音。": "Video stays on this device. The game never uploads it or captures audio.",
    "仅实时预览，保留框线和爆炸特效，不生成视频。": "Live preview with grid and effects. No video file will be created.",
    "请先征得入镜者同意。点击下方按钮后开始录像，暂停游戏时仍会录制。": "Ask everyone in view before recording. Recording starts when you tap Play & record and continues during pauses.",
    "只有你主动保存或分享才会导出视频。请保持应用在前台，离开结算页前保存。": "Only Save or Share exports the video. Keep the app open and save before leaving the results screen.",
    "开始游戏": "Play without recording",
    "录像仍在继续": "Recording continues",
    "本局未录像": "No video recorded this round",
    "正在生成本机录像…": "Preparing video on this device…",
    "录像失败，本局没有可保存的视频。": "Recording failed. No video is available.",
    "录像只在本机，离开此页前请保存。": "Video is on this device only. Save before leaving this page.",
    "录像中断，视频可能不完整。": "Recording stopped early. The video may be incomplete.",
    "检查更新": "Check for updates",
    "立即更新": "Update now",
    "Party Game · 真人扫雷": "Party Game · Mine Run",
    "检查缓存中": "Checking cache",
    "真人扫雷": "Mine Run",
    "现实世界是游戏场地。你负责主持、布雷和记录精彩瞬间。": "Turn the floor into a minefield. Place the mines, host the game and capture the highlights.",
    "创建新游戏": "New game",
    "现实格子": "Real grids",
    "优先使用沙滩、地砖或粉笔画好的格子": "Play on sand, tiles or a chalk grid.",
    "记忆闯关": "Memory game",
    "玩家不看手机，只记住已暴露的炸弹": "Watch each turn and remember the mines. No peeking at the screen!",
    "录像回放": "Replay",
    "把摄像头画面和游戏特效录在一起": "Record the action with effects included.",
    "无需账号 · 无需后端 · 游戏数据保存在本机": "No account needed · Data stays on this device",
    "创建真人扫雷": "Set up Mine Run",
    "1 场地": "1 Field",
    "2 规则": "2 Rules",
    "3 布雷": "3 Mines",
    "现实场地": "Playing area",
    "已有完整格子": "Existing grid",
    "沙滩 / 地砖 / 粉笔格": "Sand, tiles or chalk",
    "只有外框": "Border only",
    "内部没有格线": "No inner lines",
    "地图尺寸": "Grid size",
    "显示内部格线（含录像）": "Grid lines in play and video",
    "玩家人数": "Players",
    "最大向前跳跃": "Max forward jump",
    "1 行": "1 row",
    "2 行": "2 rows",
    "单人挑战 · 同一张地图可反复尝试。每次踩雷计一次失败，直到通关。": "Solo challenge · Retry the same course until you win. Each mine hit counts as one failure.",
    "玩家之间可以讨论": "Allow hints",
    "玩家只知道起点和终点。允许横移、前进和向前斜跳；不能回到已经经过的行。整排炸弹可以存在，但必须能通过跨行跳跃抵达终点。": "Show players only the start and finish. Move sideways, forward or diagonally forward. No backtracking. A full row of mines is allowed if players can jump over it.",
    "摄像头与地图校准": "Camera & alignment",
    "点击全屏校准，拖动四角框住场地。画面上方为起点侧，校准后请固定手机。": "Tap Full screen and drag the four corners around the course. Start at the top of the screen. Keep the phone still.",
    "需要使用摄像头": "Camera required",
    "允许 Safari 使用后置摄像头": "Allow Safari to use the rear camera.",
    "返回": "Back",
    "重置四角": "Reset",
    "确认范围": "Confirm",
    "全屏校准": "Full screen",
    "使用四角手动校准和暂停后重新校准；暂不具备 ARKit 级别的自动地面追踪。设备明显移动后请重新校准。轻微手抖的自动补偿将在后续版本验证。": "The camera does not track the ground automatically. If the phone moves, pause and realign the corners.",
    "取消": "Cancel",
    "下一步：设置炸弹 →": "Place mines →",
    "设置起点、终点和炸弹": "Start, finish & mines",
    "设置工具": "Tools",
    "🚩 起点": "🚩 Start",
    "🏁 终点": "🏁 Finish",
    "💣 炸弹": "💣 Mine",
    "橡皮擦": "Erase",
    "先点击一个格子设置起点。起点默认在第一行。": "Tap a cell in the top row to set the start.",
    "💣 未触发": "💣 Hidden",
    "💥 已触发": "💥 Hit",
    "布雷方式": "Place mines",
    "✦ 随机布雷": "✦ Randomize",
    "清空炸弹": "Clear mines",
    "随机布雷仅在有明确格线（现实格线或辅助格线）时开放。": "Random placement requires a real grid or visible grid lines.",
    "随机炸弹数量": "Mines to place",
    "检查地图是否可通关": "Check for a safe path",
    "尚未检查地图": "Path not checked yet",
    "上一步": "Back",
    "锁定地图并继续 →": "Lock & continue →",
    "准备开局": "Ready to play",
    "地图已锁定": "Course locked",
    "请确认现实中的起点和终点标记清楚。玩家不要查看主持人屏幕。": "Mark the start and finish on the ground. Keep the host screen hidden from players.",
    "● 开始游戏并录像": "● Play & record",
    "摄像头未启动": "Camera off",
    "点击炸弹或终点": "Tap a mine or the finish",
    "Ⅱ 暂停": "Ⅱ Pause",
    "⌖ 重新校准": "⌖ Realign",
    "结束": "End",
    "主持人视角：炸弹位置可见，玩家不要看屏幕。": "Host view · Keep the screen hidden from players.",
    "游戏已暂停": "Paused",
    "确认摄像头重新对准现实地图后再继续。": "Check the camera alignment before resuming.",
    "继续游戏": "Resume",
    "重新校准": "Realign",
    "结束本局": "End game",
    "精彩的一局！": "Great round!",
    "游戏录像": "Game video",
    "↓ 保存 / 分享视频": "↓ Save / Share",
    "再玩一局": "Play again",
    "返回首页": "Home",
    "已有明确格线：可以手工布雷或随机布雷。": "Place mines by hand or randomize them.",
    "没有内部格线：只能手工布雷；随机布雷已关闭。": "No grid lines. Place mines by hand.",
    "起点请选择第一行": "Choose a start in the top row.",
    "起点不能与终点或炸弹重合": "Start cannot overlap a mine or the finish.",
    "终点请选择最后一行": "Choose a finish in the bottom row.",
    "终点不能与起点或炸弹重合": "Finish cannot overlap a mine or the start.",
    "起点和终点不能布雷": "Keep the start and finish clear.",
    "地图已修改，请重新检查": "Course changed. Check the path again.",
    "✕ 当前地图没有安全路线，请移除或移动炸弹。": "✕ No safe path. Move or remove mines.",
    "没有明确格线时只能手工布雷": "Place mines manually without grid lines.",
    "无法生成可通关地图，请减少炸弹数量": "No safe path found. Try fewer mines.",
    "已生成可通关雷区": "Course ready with a safe path.",
    "当前浏览器不支持摄像头访问，请使用 HTTPS 下的 Safari。": "Camera unavailable. Open the HTTPS link in Safari.",
    "无法开启摄像头": "Cannot open camera. Check camera permissions.",
    "拖动四角 · 起点在上方": "Drag corners · Start at top",
    "相机已开启": "Camera on",
    "单人挑战": "Solo challenge",
    "第一个成功抵达终点的人获胜！": "First to the finish wins!",
    "所有玩家都已出局。": "All players are out.",
    "挑战结束": "Challenge over",
    "撤销误点": "Undo hit",
    "再试一次": "Try again",
    "结束本轮": "Finish round",
    "下一位玩家": "Next player",
    "踩雷了，请回到起点": "Mine hit! Return to the start.",
    "已出局 · 请交接": "Out! Pass to the next player.",
    "点击炸弹或终点，安全步可省略": "Tap mines or finish. Skip safe steps.",
    "点击位置不在地图外框内": "Tap inside the course.",
    "玩家已经在这个位置": "Already on this cell.",
    "不能重复踩已经走过的格子": "Do not revisit a cell.",
    "此浏览器不支持合成录像，将以无录像模式继续游戏": "Recording unavailable. Play will continue.",
    "录像中断": "Recording stopped",
    "录像启动失败，游戏仍可继续": "Recording failed. You can keep playing.",
    "地图校准失败，请重置四角": "Alignment failed. Reset the corners.",
    "返回游戏（保留当前进度）": "Return to game",
    "请重新对准地图并拖动四角；炸弹和玩家状态不会改变": "Drag the corners to realign. Progress is saved.",
    "没有可保存的录像": "No recording to save.",
    "Party Game 游戏录像": "Party Game replay",
    "已尝试下载录像；请检查“文件”或下载列表。": "Check Files or Downloads for your video.",
    "请稍等，正在加载画面": "Camera loading. Please wait.",
    "请重新对准四角，避免交叉": "Realign the corners without crossing lines.",
    "点击第一行的格子设置起点。": "Tap the top row to set the start.",
    "点击最后一行的格子设置终点。": "Tap the bottom row to set the finish.",
    "点击格子添加或移除炸弹。": "Tap a cell to add or remove a mine.",
    "点击格子清除该位置的设置。": "Tap a cell to clear it.",
    "拖动四角重新校准，然后点击“确认范围”": "Realign the corners and tap Confirm.",
    "离线可用": "Offline ready",
    "触发炸弹": "Mines hit",
    "游戏时长": "Duration",
    "尝试次数": "Attempts",
    "失败次数": "Failures",
    "总用时": "Time",
    "隐藏炸弹": "Mines",
    "地图四角校准": "Align the four corners",
    "现实聚会游戏": "REAL-WORLD PARTY GAME",
    "游戏设置": "GAME SETUP",
    "布置雷区": "MINEFIELD",
    "准备就绪": "READY TO PLAY",
    "主持人视角": "LIVE HOST VIEW",
    "本局结束": "GAME FINISHED",
    "相机未开启": "CAMERA OFF",
    "暂停中": "PAUSED",
    "安全 ✓": "SAFE ✓",
    "胜利！": "WIN!",
    "未录制": "NO REC",
    "游戏结束": "GAME OVER",
    "出局": "OUT",
    "获胜": "WIN",
    "当前": "NOW",
    "等待": "WAIT",
    "录制中": "REC"
}
  let en = false
  try { en = localStorage.getItem('party-language') === 'en' } catch {}
  const pick = (zh, englishText) => en ? englishText : zh
  const t = key => pick(key, english[key] ?? key)
  function init(onChange) {
    const zhButton = document.getElementById('zhBtn')
    const enButton = document.getElementById('enBtn')
    const labels = []
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
    while (walker.nextNode()) {
      const node = walker.currentNode
      const key = node.data.trim()
      if (Object.hasOwnProperty.call(english,key)) labels.push([node,node.data,key])
    }
    function render() {
      document.documentElement.lang = en ? 'en' : 'zh-CN'
      document.title = t('Party Game · 真人扫雷')
      zhButton.setAttribute('aria-pressed', String(!en))
      enButton.setAttribute('aria-pressed', String(en))
      for (const [node,original,key] of labels) node.data = original.replace(key,t(key))
      document.getElementById('calibrationSvg').setAttribute('aria-label',t('地图四角校准'))
    }
    function select(value) {
      if (value === en) return
      en = value
      try { localStorage.setItem('party-language',en?'en':'zh-CN') } catch {}
      render()
      onChange()
    }
    zhButton.onclick = () => select(false)
    enButton.onclick = () => select(true)
    render()
  }
  return {init,t,pick}
})()
