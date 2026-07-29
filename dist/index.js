"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
// --> ipcRender 渲染线程的入口
const logger_1 = require("./core/logger");
const i18n_1 = require("./core/i18n");
const menu_1 = require("./lib/menu");
const conf_1 = require("./core/conf");
const file_1 = require("./lib/file");
const dialog_1 = require("./lib/dialog");
const exit_1 = require("./lib/exit");
const base_1 = require("./lib/base");
const minder_1 = require("./lib/minder");
const electron_1 = require("electron");
// 进入即记录日志
logger_1.logger.info("ipcRender init");
// 初始化渲染菜单
menu_1.naotuMenu.render();
// 开启拖动打开文件的功能
file_1.openFileByDrop();
// 监听退出请求
exit_1.monitorExitRequest();
angular
    .module("kityminderDemo", ["kityminderEditor"])
    .config(function (configProvider) {
    configProvider.set("lang", i18n_1.I18n.getLang());
    // configProvider.set('imageUpload', '../server/imageUpload.php');
})
    .controller("MainController", function ($scope, $modal) {
    $scope.initEditor = function (editor, minder) {
        editor = editor;
        minder = minder;
        // 极致性能优化 - 禁用 kityminder 动画，大文件打开/编辑流畅度大幅提升
        try { if (minder && minder.disableAnimation) minder.disableAnimation(); } catch (e) { }
    };
});
$(function () {
    if (minder != null) {
        // 极致性能优化 - 自动保存防抖
        // 原实现：每次 contentchange 立即 saveDialog，大文件频繁全量序列化+写盘导致卡顿
        // 优化：debounce 2000ms，连续编辑只触发一次保存
        let autoSaveTimer = null;
        const AUTO_SAVE_DELAY = 2000;
        function debouncedAutoSave() {
            if (autoSaveTimer) clearTimeout(autoSaveTimer);
            autoSaveTimer = setTimeout(function () {
                autoSaveTimer = null;
                if (conf_1.naotuConf.getModel().isAutoSave) {
                    dialog_1.saveDialog();
                }
            }, AUTO_SAVE_DELAY);
        }
        // auto saving
        minder.on("contentchange", function (argv) {
            // 操作完成之后才触发事件
            if (base_1.naotuBase.getState() == "none") {
                logger_1.logger.info(`invoked contentchange()`);
                base_1.naotuBase.OnEdited();
                // 防抖保存（替代原来的立即保存）
                debouncedAutoSave();
            }
        });
        minder.on("selectionchange", function () {
            let node = minder.getSelectedNode();
            // 修改菜单的状态
            minder_1.onSelectedNodeItem(!!node);
        });
        // 通过参数打开文件
        // 此方法需要放在注册 contentchange 事件之后。
        let argv = electron_1.remote.process.argv;
        logger_1.logger.info(`remote.process.argv: ${argv}`);
        // 优先用环境变量打开（绕过 Electron 3 把 argv 非选项参数当脚本执行的 bug）
        let envFile = electron_1.remote.process.env.NAOTU_OPEN_FILE;
        if (envFile) {
            logger_1.logger.info(`[PERF] 从环境变量打开: ${envFile}`);
            file_1.openKm(envFile);
        } else {
            for (let ai = 1; ai < argv.length; ai++) {
                let p = argv[ai];
                if (typeof p === "string" && p.toLowerCase().indexOf(".km") > -1 && p.indexOf("--") !== 0) {
                    file_1.openKm(p);
                    break;
                }
            }
        }
    }
});
function openUrl(url) {
    require("electron").shell.openExternal(url);
}
//# sourceMappingURL=index.js.map