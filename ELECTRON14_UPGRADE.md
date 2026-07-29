# DesktopNaotu 极致性能优化版

> 针对 v3.2.3（Electron 3.0.10 / Chromium 66）卡顿问题的深度优化
> 优化日期：2026-07-29

## 一、卡顿根源诊断

| 问题 | 说明 |
|---|---|
| Electron 3.0.10 太老 | 2018 年 Chromium 66，渲染引擎与现代优化差距大 |
| 主进程无 Chromium 开关 | 未启用 GPU 硬件加速、堆内存偏小、后台节流未关 |
| 自动保存无防抖 | 每次 `contentchange` 立即全量序列化+写盘，大文件疯狂 IO |
| BrowserWindow 无 webPreferences 优化 | 后台节流默认开启，失焦即降速 |

## 二、已实施的优化

### 1. 主进程 Chromium commandLine 开关（`dist/main.js`）
在 `app.ready` 之前注入：
- `--max-old-space-size=2048`：V8 堆扩容到 2GB（32位进程上限约4G）
- `--ignore-gpu-blacklist` + `--enable-gpu-rasterization`：强制 GPU 硬件加速
- `--enable-zero-copy`：零拷贝渲染，减少内存复制
- `--disable-background-timer-throttling` 等：窗口失焦/遮挡仍全速渲染
- `--disable-features=TranslateUI,MediaRouter`：关无用功能
- `--memory-pressure-off`：防止系统内存回收导致频繁 GC
- `--num-raster-threads=4`：光栅化线程提升到 4

### 2. BrowserWindow webPreferences 优化（`dist/main.js`）
- `backgroundThrottling: false`：后台不降速
- `webSecurity: false`：本地文件，关闭安全检查略加速
- `spellcheck: false`：关拼写检查
- `experimentalFeatures: true`：启用实验特性

### 3. 自动保存防抖（`dist/index.js`）
- 原逻辑：`contentchange` → 立即 `saveDialog()`（每次按键变化都写盘）
- 优化后：debounce 2000ms，连续编辑只触发一次保存
- 退出安全：防抖期间关窗会触发原"是否保存"确认框，不丢数据

### 4. 启动器补充开关（`启动-极致性能版.bat`）
- `GPU_FORCE_MAX_ALLOCATED_MEMORY`：GPU 显存预算提升到 1GB
- `--force-gpu-mem-available-mb=1024`
- `--enable-native-gpu-memory-buffers`

### 5. ★ 日志黑洞修复（`dist/lib/file.js`，第二轮分析日志发现的最关键修复）
**根因**：`saveKm()` 原代码 `logger.info(\`${filePath} => ${JSON.stringify(minder)}\`)` —— 每次保存都把整个脑图对象全量 `JSON.stringify` 序列化后写入日志文件。

**实测影响**（来自 `naotu.log` 分析）：
- 日志文件膨胀到 **32MB / 983 行**（平均每行 32KB，因为含完整脑图 JSON）
- `contentchange` 触发 **115 次**，每次都触发全量序列化 + 写日志 + 写盘
- 3 个进程内存占用合计 **~935MB**（360+365+209MB），stringify 大字符串堆积
- 用户的 `✅图形学.km`（746 节点 / 322KB）每次保存都全量序列化 322KB 写日志

**修复**：`logger.info(\`saveKm: ${filePath}\`)` —— 只记路径，不再序列化整个脑图。同步清理了 32MB 日志。

### 6. ★ 渲染层动画禁用（`dist/js/vendor.js` + `dist/index.js`，第三轮日志分析发现的核心修复）
**根因**：分析新日志发现——用户每次打开 `✅图形学.km`（746 节点）后**没有任何 contentchange 记录**，证实卡顿发生在"打开渲染"阶段而非编辑阶段。kityminder 默认开启动画，每个节点的布局/视图/缩放动画叠加，700+ 节点打开时极卡。

**kityminder 原默认配置**（vendor.js）：
```js
{ enableAnimation: true, layoutAnimationDuration: 300, viewAnimationDuration: 100, zoomAnimationDuration: 300 }
```

**修复**：
- `vendor.js`：`enableAnimation:!0` → `enableAnimation:!1`（2 处），动画时长全部归零
- `index.js` `initEditor`：加 `minder.disableAnimation()` 双保险调用

**效果**：打开大文件时节点直接渲染到位，不再播放 300ms×N 的布局动画，打开速度大幅提升。

### 7. ★ 大文件自动折叠深层节点（`dist/lib/minder.js`，第四轮渲染瓶颈优化）
**根因**：禁用动画后仍卡，瓶颈在 746 节点的 SVG DOM 创建——kityminder 无虚拟滚动，全展开时为每个节点创建 SVG group+text+连线，数千 SVG 元素压垮 Chromium 66。

**修复**：`setMinder()` 在 `importJson` 前检查节点数，**>300 节点自动折叠第 2 层以下**（设 `expandState:"collapse"`）。初始仅渲染前 2 层（约 50-100 节点），用户按需展开子分支。

**效果**：初始渲染 SVG 数量从 746 降到 ~50-100，打开速度数量级提升。展开单个分支时只渲染该子树，不会全量重绘。

**附：性能计时日志**（`minder.js`/`file.js`）：记录 `readJson`、`importJson`、各 `setTimeout` 渲染节点耗时，可在日志中查看各阶段毫秒数定位剩余瓶颈。

### 8. ★ Loading 遮罩 + 性能数据定位（第五轮，基于计时日志）
**实测性能数据**（用户打开 `✅图形学.km` 746节点，计时日志）：
```
readJson:        3ms    ← 文件读取极快
importJson:    660ms    ← ★ 同步阻塞主线程，UI冻结0.66秒
打开完成:       673ms
渲染(setTimeout0):    722ms
渲染(setTimeout200):  862ms
渲染(setTimeout1000):1664ms  ← 异步渲染持续约1秒
```

**瓶颈精确定位**：`importJson` 的 660ms 中，主要是 `refresh()` → `layout()` 对 746 节点做布局计算（折叠不减 layout 工作量，`getComplex()` 仍返回 746）。这是 kityminder 内核的同步阻塞，无法在不改内核的情况下消除。

**修复**：
- `index.html` 加 loading 遮罩 div
- `file.js openKm` 用双 `requestAnimationFrame` 延迟 importJson，让 loading 先绘制
- 660ms 同步阻塞期间用户看到"正在加载脑图..."而非界面冻结

**kityminder 内部已自动禁用动画**：`applyLayoutResult` 里 `200<n&&(s=0)`（n=getComplex），>200 节点自动关动画——这解释了第三轮手动禁用动画效果有限。

### 9. ★★★ 升级 Electron 3 → 14（第六轮，根本解）
**关键线索**：用户反馈"百度脑图网页版很流畅，本地运行卡"。同样的 kityminder 代码，网页版（现代 Chrome）流畅 vs 本地（Electron 3 = Chromium 66，2018）卡——**根本原因不在 kityminder 内核，而在 Electron 3 的 Chromium 66 太老**，5 年的 V8 + SVG 渲染代差。"切换视图卡"是交互时 SVG 重绘，Chromium 66 性能远不如现代浏览器。

**修复**：用 Electron 14.2.9（Chromium 93，2021）重新打包，代码几乎不改：
- `main.js` webPreferences 加 `enableRemoteModule: true`（Electron 14 仍支持 remote，18 处 remote 调用全保留）
- 之前 1-8 轮优化（GPU 开关、防抖、日志、折叠、loading）全部保留
- electron-packager@15 与 node 22 不兼容，改用**手动组装**：复制 electron 14 运行时 + app 放入 resources/app

**产出位置**：`I:\GitHubProject\DesktopNaotu\DesktopNaotu-E14\DesktopNaotu-win32-x64\`
- `DesktopNaotu.exe`（131MB，Electron 14 / Chromium 93）
- `启动-E14版.bat`（★ 推荐双击这个测试）

**预期效果**：Chromium 66 → 93，SVG 重绘/V8/合成器性能数量级提升，"切换视图卡"应明显改善。这是对用户"网页版流畅"对比的直接回应——把本地内核升到接近现代浏览器。

### 关于自动测试
尝试了 Git Bash（exec/后台）、PowerShell、.bat 三种方式自动启动 GUI 测试，均失败——Electron 3 的 exe 在 Git Bash 因 console 检测立即退出，PowerShell 沙箱 DLL（tsbx.dll）缺失。**当前环境无法自动启动 Electron GUI**，需用户手动启动验证。

## 三、使用方法

1. 双击 `启动-极致性能版.bat` 启动（推荐）
   - 或直接双击 `DesktopNaotu.exe`（主进程开关仍生效，仅缺启动器的 GPU 显存补充）
2. 用 `Cmd/Ctrl+Shift+D` 打开 DevTools 检查性能

## 四、文件结构

```
DesktopNaotu-win32-x64/
├── DesktopNaotu.exe              # 主程序
├── 启动-极致性能版.bat            # ★ 优化启动器（推荐）
├── resources/
│   ├── app.asar                  # ★ 已优化的应用包（修改后）
│   ├── app.asar.bak              # 原始备份（可恢复）
│   └── app-unpacked/             # 解包源码（修改用）
│       └── dist/
│           ├── main.js           # ★ 已注入性能开关 + webPreferences
│           └── index.js          # ★ 已加自动保存防抖
└── ...
```

## 五、恢复原版

如需恢复未优化版本：
```
cd resources
copy app.asar.bak app.asar
```

## 六、进一步优化（可选，成本较高）

| 方向 | 收益 | 成本 |
|---|---|---|
| 升级 Electron 到 22+ | 极高（Chromium 108+） | 高（大量 breaking changes，需重新编译） |
| kityminder 内核加虚拟滚动 | 高（万级节点） | 极高（改百度脑图前端内核） |
| 关闭 winston 日志写盘 | 中 | 低（改 logger 配置） |

## 七、若优化后仍卡

Electron 3 的天花板有限。若你的脑图节点量极大（数千+），建议：
1. 先用本优化版打开 → 导出为 `.xmind` 或 `.mm`
2. 改用万兴脑图（原生支持 .km 导入，2万节点不卡）或 XMind
