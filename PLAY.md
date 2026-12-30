# Party Game PWA — 真人扫雷 V1.9

A zero-backend, static PWA prototype. No accounts, database, paid API, or server-side code.

## Run locally

Camera access requires a secure context (HTTPS or localhost). Opening `index.html` directly from Files may not grant camera access.

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000` on the same device. For iPhone testing, publish the folder as a static site over HTTPS (GitHub Pages is a free option), open the URL in Safari, then use Share → Add to Home Screen.

## Included in this first prototype

- Mobile-first responsive layout; portrait and landscape adapt automatically.
- Choose Existing Grid or No Grid. In No Grid mode, align the four corners to generate the grid.
- 3×3, 3×4, 3×5 board model; manual start/finish/mine placement.
- Perspective border and optional internal grid during calibration, play and recording.
- Random placement with guaranteed routes in both modes.
- Solvability validation using forward-only graph search, sideways moves and configurable 1- or 2-row forward jumps.
- Four-corner calibration and projective mapping from camera preview taps to logical cells.
- Host camera view with visible mine markers, triggered bomb markers, safe feedback, BOOM/OUT/WIN events.
- Local canvas-composited recording using MediaRecorder when the browser supports it.
- PWA manifest and service worker for offline app-shell caching.

## Known limitations — be explicit when testing

1. This prototype does **not** implement continuous visual feature tracking or native ARKit tracking. If the camera moves materially after calibration, pause and recalibrate. Small hand movement has not yet been validated on a physical iPhone.
2. iOS Safari support for `canvas.captureStream()` + `MediaRecorder`, video MIME types, and saving/sharing varies by iOS version. Test a short recording on the target iPhone before relying on it at an event. If unsupported, the game can still run but composite recording may be unavailable.
3. The app uses the calibrated quadrilateral as the logical board. For a real grid, enter the correct rows/columns and align the four corners to the outside boundary. All live overlays are drawn on the recorded canvas.
4. The current host interaction resolves the tapped location to a cell. It does not automatically detect feet or verify physical movement.
5. Video is held locally in memory until saved/shared. Very long recordings can use substantial memory; target sessions are 2–10 minutes.
6. There is no persistent cloud backup. Game settings are not uploaded anywhere.

## Safety / play notes

Use a flat, non-slippery area with enough room between cells. Avoid roads, rocks, water edges, sharp objects, and crowded spaces. The app is a game controller, not a physical safety monitor.

## V1.9 试玩
用后置镜头拍全场地，画面上方为起点侧。校准后，按相同方向在编辑器布雷。手动模式仍以逻辑格为准，地面已有格子时，拖动内格线可平移，拖黄点可调整单端，点「均分格线」只重置内格线。主持人判断实际路线，只点炸弹及终点即可。踩过的雷仍有效。出局后选择撤销或换人，撤销不能抹去已录画面。在准备开局页可选择录像，每局默认关闭。录像无声，离开结果页前请保存。请固定机位，调整方向后重新对齐。

运行 node smoke.cjs 检查坐标与轮次。测试使用模拟界面，不涉及相机及视频编码。

## V1.9
点格子放雷，再点移除。手动布雷后先检查再锁定。随机布雷会自动检查。主持人点安全格可播放通过音效，开局、换人和重试会听到 Start。在第 1 步设置场地和规则时可开关音效。开关偏好保存在本机，录像无声。
Tap a cell to add or remove a mine. Check a manual layout before locking it. Random layouts are checked automatically. With sound enabled, a safe tap plays a chime. Start plays at kickoff, handoff and retry. Recordings are silent. Game sounds can be turned on or off in step 1. Sound preference is stored locally. Embedded clips play directly on tap, with Web Audio as a fallback.

点准备页的「展示起终点」，可向玩家展示起点和终点。预览只显示格子和两面旗帜。收回设备后点「返回主持人视角」，录像选择会保留。

Tap “Show Start & Finish” on the ready screen to show players the start and finish. The preview shows only the grid and flags. Take the device back and tap “Back to Host” to return to the ready screen. The recording choice is preserved.
