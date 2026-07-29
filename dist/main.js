"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : new P(function (resolve) { resolve(result.value); }).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
Object.defineProperty(exports, "__esModule", { value: true });
// --> ipcMain 主线程使用的代码
const electron_1 = require("electron");

// ============================================================
// 极致性能优化 - Chromium commandLine switches
// 必须在 app.ready 之前注入
// ============================================================
(function applyPerfSwitches() {
    const cmd = electron_1.app.commandLine;
    // 1. V8 堆内存扩容（默认偏低，大导图需更多）—— 32位进程上限约4G
    cmd.appendSwitch('js-flags', '--max-old-space-size=2048 --expose-gc=true');
    // 2. 强制 GPU 硬件加速（绕过黑名单，老 Electron 尤其需要）
    cmd.appendSwitch('ignore-gpu-blacklist');
    cmd.appendSwitch('enable-gpu-rasterization');
    cmd.appendSwitch('enable-zero-copy');
    cmd.appendSwitch('disable-software-rasterizer');
    // 3. 禁用后台节流 —— 窗口失焦/被遮挡时仍全速渲染
    cmd.appendSwitch('disable-background-timer-throttling');
    cmd.appendSwitch('disable-backgrounding-occluded-windows');
    cmd.appendSwitch('disable-renderer-backgrounding');
    // 4. 关闭无用功能，减少进程开销
    cmd.appendSwitch('disable-features', 'TranslateUI,MediaRouter');
    cmd.appendSwitch('disable-plugins');
    cmd.appendSwitch('disable-print-preview');
    // 5. 内存压力处理（防止系统回收导致频繁 GC 卡顿）
    cmd.appendSwitch('memory-pressure-off');
    // 6. 平滑滚动 + 光栅化线程数提升
    cmd.appendSwitch('enable-smooth-scrolling');
    cmd.appendSwitch('num-raster-threads', '4');
})();

const logger_1 = require("./core/logger");
const conf_1 = require("./core/conf");
const define_1 = require("./define");
// Main Method
(() => {
    let safeExit = false;
    // 开始记录日志
    logger_1.logger.info(`app start.`);
    // Keep a global reference of the window object, if you don't, the window will
    // be closed automatically when the JavaScript object is garbage collected.
    let mainWindow;
    const isDevMode = process.execPath.match(/[\\/]electron/);
    process.on('unhandledRejection', error => {
        logger_1.logger.error('unhandledRejection');
    });
    // main.ts启动顺序为：读取系统参数（如系统类型、系统语言）、读取用户设置、初始化插件模块、载入系统插件、载入用户插件、启动主界面、载入菜单栏、其他
    const createWindow = () => __awaiter(this, void 0, void 0, function* () {
        // 隐藏菜单栏
        electron_1.Menu.setApplicationMenu(null);
        // 初始化和更新配置文件
        conf_1.naotuConf.upgrade();
        // Create the browser window.
        mainWindow = new electron_1.BrowserWindow({
            minWidth: 700,
            minHeight: 700,
            width: 1000,
            height: 800,
            fullscreenable: true,
            show: false,
            backgroundColor: "#fbfbfb",
            // 极致性能优化 - webPreferences
            webPreferences: {
                backgroundThrottling: false, // 后台不降速，保持全速渲染
                nodeIntegration: true,       // 渲染层使用 remote（index.js 依赖）
                enableRemoteModule: true,    // Electron 14 启用 remote（兼容旧代码，18处remote调用）
                contextIsolation: false,     // Electron 14 默认 true 会导致 require 不可用，必须 false
                sandbox: false,              // Electron 14 默认 sandbox 限制 nodeIntegration，必须 false
                webSecurity: false,          // 本地文件，关闭安全检查略加速
                images: true,
                webgl: true,
                experimentalFeatures: true,
                // 关闭拼写检查等无用功能
                spellcheck: false
            }
        });
        // and load the index.html of the app.
        logger_1.logger.info(`open url ${define_1.sIndexUrl} `);
        mainWindow.loadURL(define_1.sIndexUrl);
        electron_1.globalShortcut.register("CmdOrCtrl+Shift+D", () => {
            if (mainWindow) {
                // Open the DevTools.
                mainWindow.webContents.toggleDevTools();
            }
        });
        // Emitted when the window is closed.
        mainWindow.on("closed", () => {
            // Dereference the window object, usually you would store windows
            // in an array if your app supports multi windows, this is the time
            // when you should delete the corresponding element.
            mainWindow = null;
        });
        mainWindow.on("ready-to-show", () => {
            if (mainWindow) {
                mainWindow.show();
                mainWindow.focus();
            }
        });
        mainWindow.on("close", e => {
            if (!safeExit) {
                if (mainWindow) {
                    // 从主进程发送消息给渲染进程
                    mainWindow.webContents.send("action", "exit");
                }
                e.preventDefault();
            }
        });
    });
    // This method will be called when Electron has finished
    // initialization and is ready to create browser windows.
    // Some APIs can only be used after this event occurs.
    electron_1.app.on("ready", createWindow);
    // Quit when all windows are closed.
    electron_1.app.on("window-all-closed", () => {
        if (mainWindow) {
            if (isDevMode) {
                electron_1.globalShortcut.unregisterAll();
            }
            // On OS X it is common for applications and their menu bar
            // to stay active until the user quits explicitly with Cmd + Q
            if (process.platform !== "darwin") {
                electron_1.app.quit();
            }
        }
        return false;
    });
    electron_1.app.on("activate", () => {
        // On OS X it's common to re-create a window in the app when the
        // dock icon is clicked and there are no other windows open.
        if (mainWindow === null) {
            createWindow();
        }
    });
    // In this file you can include the rest of your app's specific main process
    // code. You can also put them in separate files and import them here.
    // global.sharedObject = { prop1: process.argv };
    logger_1.logger.info(`process.argv: ${process.argv}`);
    // 监听与渲染进程的通信
    electron_1.ipcMain.on("reqaction", (event, arg) => {
        switch (arg) {
            case "exit":
                logger_1.logger.info("app exit successfully!");
                safeExit = true;
                electron_1.app.quit(); //退出程序
                break;
        }
    });
})();
//# sourceMappingURL=main.js.map