// Chinese is the default. All strings ship with the offline app.
const locale = (() => {
  const english = {
    "校准只用相机预览，不录像、不录音。画面在本机处理，游戏不会上传。": "Calibration uses an on-device preview. The game records no video or audio and uploads no footage during setup.",
    "本局录像": "Record This Game",
    "画面只在本机处理。游戏不会上传视频，也不采集声音。": "Video is processed on this device. The game never uploads it or captures audio.",
    "仅实时预览，保留框线和爆炸特效，不生成视频。": "Live preview with outlines and explosions. No video is saved.",
    "请先征得入镜者同意。点击下方按钮后开始录像，暂停游戏时仍会录制。": "Ask everyone in view before recording. Recording starts when you tap Play & Record and continues during pauses.",
    "只有你主动保存或分享才会导出视频。请保持应用在前台，离开结算页前保存。": "Only Save or Share exports the video. Keep the app open and save before leaving the results screen.",
    "开始游戏": "Start Game",
    "录像仍在继续": "Recording continues",
    "本局未录像": "No video recorded this round",
    "正在生成本机录像…": "Preparing video on this device…",
    "录像失败，本局没有可保存的视频。": "Recording failed. No video is available.",
    "录像只在本机，离开此页前请保存。": "Video is on this device only. Save before leaving this page.",
    "录像中断，视频可能不完整。": "Recording stopped early. The video may be incomplete.",
    "检查更新": "Check for Updates",
    "立即更新": "Update Now",
    "Party Game · 真人扫雷": "Party Game · Mine Run",
    "检查缓存中": "Checking cache",
    "真人扫雷": "Mine Run",
    "优先使用沙滩、地砖或粉笔画好的格子": "Try a grid drawn in sand or chalk, or use floor tiles.",
    "记忆闯关": "Memory Game",
    "玩家不看手机，只记住已暴露的炸弹": "Remember the revealed mines without looking at the phone.",
    "录像回放": "Replay",
    "把摄像头画面和游戏特效录在一起": "Record the camera view with game effects.",
    "地图尺寸": "Grid Size",
    "玩家人数": "Players",
    "1 行": "1 row",
    "2 行": "2 rows",
    "需要使用摄像头": "Camera required",
    "允许 Safari 使用后置摄像头": "Allow Safari to use the rear camera.",
    "返回": "Back",
    "重置四角": "Reset Corners",
    "均分格线": "Space Evenly",
    "拖绿角定外框，拖线平移，拖黄点调角度": "Drag green corners or lines. Tilt lines with yellow dots.",
    "确认范围": "Confirm",
    "🚩 起点": "🚩 Start",
    "🏁 终点": "🏁 Finish",
    "💣 炸弹": "💣 Mine",
    "✦ 随机布雷": "✦ Randomize Mines",
    "清空炸弹": "Clear Mines",
    "上一步": "Back",
    "锁定地图并继续 →": "Lock Map & Continue →",
    "准备开局": "Ready to Play",
    "地图已锁定": "Map Locked",
    "● 开始游戏并录像": "● Play & Record",
    "摄像头未启动": "Camera off",
    "Ⅱ 暂停": "Ⅱ Pause",
    "⌖ 重新校准": "⌖ Realign",
    "主持人视角：炸弹位置可见，玩家不要看屏幕。": "Host view · Mines are visible. Keep the screen hidden from players.",
    "游戏已暂停": "Paused",
    "确认摄像头重新对准现实地图后再继续。": "Check the camera alignment before resuming.",
    "继续游戏": "Resume",
    "重新校准": "Realign",
    "结束本局": "End Game",
    "游戏录像": "Game Video",
    "↓ 保存 / 分享视频": "↓ Save / Share Video",
    "返回首页": "Home",
    "起点请选择第一行": "Choose a start in the top row.",
    "起点不能与终点或炸弹重合": "Start cannot overlap a mine or the finish.",
    "终点请选择最后一行": "Choose a finish in the bottom row.",
    "终点不能与起点或炸弹重合": "Finish cannot overlap a mine or the start.",
    "起点和终点不能布雷": "Keep the start and finish clear.",
    "地图已修改，请重新检查": "Map changed. Check the path again.",
    "✕ 当前地图没有安全路线，请移除或移动炸弹。": "✕ No safe path. Move or remove mines.",
    "当前浏览器不支持摄像头访问，请使用 HTTPS 下的 Safari。": "Camera unavailable. Open the HTTPS link in Safari.",
    "无法开启摄像头": "Cannot open the camera.",
    "相机已开启": "Camera on",
    "单人挑战": "Solo Challenge",
    "第一个成功抵达终点的人获胜！": "First to the finish wins!",
    "所有玩家都已出局。": "All players are out.",
    "挑战结束": "Challenge over",
    "再试一次": "Try Again",
    "下一位玩家": "Next Player",
    "踩雷了，请回到起点": "Mine hit! Return to the start.",
    "点击位置不在地图外框内": "Tap inside the course.",
    "玩家已经在这个位置": "Already on this cell.",
    "不能重复踩已经走过的格子": "Do not revisit a cell.",
    "此浏览器不支持合成录像，将以无录像模式继续游戏": "This browser cannot record video with effects. Play continues without recording.",
    "录像中断": "Recording stopped",
    "录像启动失败，游戏仍可继续": "Recording failed. You can keep playing.",
    "地图校准失败，请重置四角": "Alignment failed. Reset the corners.",
    "请重新对准地图并拖动四角；炸弹和玩家状态不会改变": "Drag the corners to realign the course. Mines and player progress stay unchanged.",
    "没有可保存的录像": "No recording to save.",
    "Party Game 游戏录像": "Party Game replay",
    "已尝试下载录像；请检查“文件”或下载列表。": "Download requested. Check Files or Downloads for the video.",
    "请稍等，正在加载画面": "Camera loading. Please wait.",
    "请重新对准四角，避免交叉": "Realign the corners without crossing lines.",
    "点击第一行的格子设置起点。": "Tap the top row to set the start.",
    "点击最后一行的格子设置终点。": "Tap the bottom row to set the finish.",
    "拖动四角重新校准，然后点击“确认范围”": "Drag the four corners to realign, then tap Confirm.",
    "离线可用": "Offline ready",
    "游戏时长": "Duration",
    "尝试次数": "Attempts",
    "失败次数": "Failures",
    "总用时": "Duration",
    "地图四角校准": "Align the four corners",
    "现实聚会游戏": "REAL-WORLD PARTY GAME",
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
    "录制中": "REC",
    "一人拿手机当主持人，其他人凭记忆躲开炸弹，先到终点就赢。": "One host holds the phone. Players dodge mines from memory. Reach the finish first to win.",
    "第 1 步 / 共 3 步": "STEP 1 OF 3",
    "第 2 步 / 共 3 步": "STEP 2 OF 3",
    "第 3 步 / 共 3 步": "STEP 3 OF 3",
    "设置场地和规则": "Course & Rules",
    "布雷并检查路线": "Place Mines & Check the Path",
    "地图尺寸（列 × 行）": "Grid Size (columns × rows)",
    "玩家人数（不含主持人）": "Players (excluding host)",
    "只许横移、前进或向前斜跳，不走回头路。选 2 行可跳过一整排，检查路线时也会按此规则计算。": "Move sideways, forward or diagonally ahead. No backtracking. Choose 2 rows to jump over a row. The path check follows this rule.",
    "开启相机并校准 →": "Open Camera & Align →",
    "随机布雷会替换现有炸弹，保留起终点并自动检查路线。": "Random placement replaces all mines, keeps both flags and checks the path automatically.",
    "布雷后，检查是否有路可走。": "After placing mines, check the path.",
    "游戏音效": "Game Sounds",
    "逐步点落脚格，或只点炸弹和终点": "Tap each landing, or just mines and the finish",
    "主持人提前结束了本局。": "The host ended this game early.",
    "本轮结束": "Round over",
    "音效暂时不可用，游戏可继续。": "Sound unavailable. You can keep playing.",
    "请允许使用相机后重试。": "Allow camera access and try again.",
    "起终点已设好。点格子放雷，再点移除，或在下方随机布雷。": "Start and finish are set. Tap a cell to place a mine, tap again to remove it, or randomize below.",
    "玩家视角": "PLAYER VIEW",
    "记住起点和终点": "Remember the start and finish",
    "起点": "Start",
    "终点": "Finish",
    "开始新游戏": "New Game",
    "地面情况": "Ground Layout",
    "现实场地": "Playing Area",
    "无需登录 · 支持离线游玩": "No Sign-in · Offline Play",
    "地面已有格子": "Existing Grid",
    "地面无格子": "No Grid",
    "可手动调整每条格线": "Adjust each grid line",
    "对齐四角，自动生成格线": "Align four corners to generate a grid",
    "拖动四角划定场地，开局自动补格": "Drag the corners to mark the area. A grid appears in play.",
    "显示内格线（游戏和录像）": "Show Inner Grid Lines in Game & Video",
    "每步最多前进": "Max Forward Distance",
    "单人挑战 · 由主持人判定踩雷，记录第几次尝试成功通关。": "Solo Challenge · The host calls mine hits. See how many attempts it takes to win.",
    "随机布雷": "Random Placement",
    "随机布雷数量": "Mines to Place",
    "检查通关路线 →": "Check for a Safe Path →",
    "展示起终点 ›": "Show Start & Finish ›",
    "炸弹数量": "Mines",
    "玩家只能看到起终点，炸弹不会显示。": "Players see only the start and finish. Mines stay hidden.",
    "返回主持人视角": "Back to Host",
    "撤销踩雷": "Undo Hit",
    "已出局，请下一位玩家上场": "Out! Next player up",
    "查看结果": "View Results",
    "沿用地图重新设置": "Reuse Map",
    "已踩中的不同炸弹": "Unique Mines Hit"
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
      for(const [id,zh,enLabel] of [
        ['playersMinus','减少玩家人数','Fewer players'],['playersPlus','增加玩家人数','More players'],
        ['mineMinus','减少随机布雷数量','Fewer random mines'],['minePlus','增加随机布雷数量','More random mines']
      ])document.getElementById(id).setAttribute('aria-label',pick(zh,enLabel))
      document.querySelectorAll('.back').forEach(b=>b.setAttribute('aria-label',t('返回')))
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
