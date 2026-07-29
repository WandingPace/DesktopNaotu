"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const electron_1 = require("electron");
const i18n_1 = require("../core/i18n");
/**
 * 获取当前活动的浏览器实例
 * - 会出现多个窗口的情况
 */
function getAppInstance() {
    return electron_1.remote.BrowserWindow.getFocusedWindow();
}
exports.getAppInstance = getAppInstance;
/**
 * 显示文件名称到标题
 * @param fileName 文件路径
 */
function showFileName(fileName) {
    let title = "";
    if (fileName) {
        let index = fileName.lastIndexOf("/");
        if (fileName.lastIndexOf("\\") > -1)
            index = fileName.lastIndexOf("\\");
        title = fileName.substring(index + 1) + " - ";
    }
    let appInstance = getAppInstance();
    if (appInstance) {
        appInstance.setTitle(title + i18n_1.I18n.__("sAppName"));
    }
}
exports.showFileName = showFileName;
//# sourceMappingURL=electron.js.map