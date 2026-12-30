# party-game-pwa

真人扫雷 · iPhone 主持人版 V1.9

[打开游戏](https://tlook-spec.github.io/party-game-pwa/)
首页选择中文或 English，语言偏好与最近的单人挑战成绩保存在本机。

Choose English on the home screen. The language setting and latest solo result are saved on this device. Keep the phone steady, frame the course with the start at the top, and tap mines or the finish to call each turn.

- 固定机位，点开启相机并校准。拖动四角框住场地，起点侧在画面上方。相机取景会居中裁剪，校准后保持机位与方向。
- 主持人画面和录像保留外框。已有格子时可拖动格线平移，拖动黄点调整一端。点「均分格线」可保留四角并重置内格线。关闭游戏和录像格线不影响校准和落点判定。选择「地面无格子」时对齐四角，游戏和录像自动补格。两种场地都支持随机布雷。
- 人数减到 1 即单人挑战。踩雷后点「再试一次」，同一颗雷可重复触发。误触可撤销。开启录像后连续录到通关或手动结束。只在本机保留最近一局单人统计。
- 由主持人确认真实落点。点击雷或终点，安全步可省略。在准备开局页可选择录像，每局默认关闭。录像无声，在手机上合成，离开结果页前请保存。

Pages 发布目录为 main 分支根目录。无需构建。运行 node smoke.cjs 检查模拟点按、取景裁剪、框线与轮次。

## 更新与隐私 / Updates and privacy
联网启动或返回前台时自动检查更新。回到首页可手动检查并应用更新。请在离开结算页前保存录像。
The home screen offers manual updates. Save your video before leaving the results screen.
The app requests camera access only for alignment and play. Silent recordings stay in memory until exported. Language and the most recent solo result are stored locally. The app has no analytics or video upload endpoint. GitHub Pages logs visitor IPs. Only film and share with permission.

For releases, bump the worker VERSION and HTML data-version together, and update the versioned asset URLs in both files. Run node smoke.cjs and node updates.test.cjs.

## V1.9
点格子放雷，再点移除。手动布雷后先检查再锁定。随机布雷会自动检查。主持人点安全格可播放通过音效，开局、换人和重试会听到 Start。在第 1 步设置场地和规则时可开关音效。开关偏好保存在本机，录像无声。
Tap a cell to add or remove a mine. Check a manual layout before locking it. Random layouts are checked automatically. With sound enabled, a safe tap plays a chime. Start plays at kickoff, handoff and retry. Recordings are silent. Game sounds can be turned on or off in step 1. Sound preference is stored locally. Embedded clips play directly on tap, with Web Audio as a fallback.

点准备页的「展示起终点」，可向玩家展示起点和终点。预览只显示格子和两面旗帜。收回设备后点「返回主持人视角」，录像选择会保留。

Tap “Show Start & Finish” on the ready screen to show players the start and finish. The preview shows only the grid and flags. Take the device back and tap “Back to Host” to return to the ready screen. The recording choice is preserved.
