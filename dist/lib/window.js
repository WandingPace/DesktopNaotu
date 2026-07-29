"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const electron_1 = require("electron");
const i18n_1 = require("../core/i18n");
const base_1 = require("./base");
const io_1 = require("../core/io");
const exec_1 = require("../core/exec");
const logger_1 = require("../core/logger");
const minder_1 = require("./minder");
const electron_2 = require("./electron");
const path_1 = require("path");
//#region 3. 窗口对话框相关
/**
 * 新建文件
 *
 * 快捷键：Ctrl + N
 * 行为：新窗口打开一个空白文档
 */
function newDialog() {
    // 获取当前执行程序的路径
    let appPath = process.execPath;
    let command = "";
    switch (process.platform) {
        case "win32":
            command = "start " + appPath;
            break;
        case "darwin":
            // TODO： 待验证
            command = appPath;
            break;
        default:
        case "linux":
            // TODO： 待验证
            command = appPath;
            break;
    }
    // 执行打开该文件的命令
    exec_1.default(command, "")
        .then(output => {
        logger_1.logger.info(output);
    })
        .catch(err => {
        logger_1.logger.error("asyncExec err: ", err);
    });
}
exports.newDialog = newDialog;
function doCloseFile() {
    base_1.naotuBase.setState("closing");
    // 若已保存，则直接初始化
    minder_1.initRoot();
    electron_2.showFileName("");
    logger_1.logger.info(`关闭文件: "${base_1.naotuBase.getCurrentKm()}"`);
    base_1.naotuBase.setState("none");
}
/**
 * 关闭文件
 *
 * 快捷键：Ctrl + W
 * 行为：关闭当前文件，如文件有修改，则提示是否保存
 */
function closeFile() {
    // 如果关闭成功，也触发一次保存事件
    if (base_1.naotuBase.HasSaved()) {
        doCloseFile();
    }
    else {
        bootbox.confirm({
            message: i18n_1.I18n.__("sCloseTip"),
            callback: (result) => {
                if (result) {
                    doCloseFile();
                }
            }
        });
    }
}
exports.closeFile = closeFile;
/**
 * 生成副本
 *
 * Ctrl+Shift+N
 * 复制一个副本，在新窗口打开
 */
function cloneFile() {
    // 创建一个新文件，并在新窗口打开它
    let srcPath = base_1.naotuBase.getCurrentKm();
    if (srcPath) {
        let rootPath = srcPath.replace(path_1.basename(srcPath), "");
        let dstKmPath = minder_1.getDefaultPath(rootPath); // 生成一个文件的地址
        io_1.copy(srcPath, dstKmPath); // 复制一份
        // 获取当前执行程序的路径
        let appPath = process.execPath;
        let command = "";
        switch (process.platform) {
            case "win32":
                command = "start " + appPath;
                break;
            case "darwin":
                // TODO： 待验证
                command = appPath;
                break;
            default:
            case "linux":
                // TODO： 待验证
                command = appPath;
                break;
        }
        // 执行打开该文件的命令
        exec_1.default(command, dstKmPath)
            .then(output => {
            logger_1.logger.info(output);
        })
            .catch(err => {
            logger_1.logger.error("asyncExec err: ", err);
        });
    }
    else {
        new Error("No files are currently open.");
    }
}
exports.cloneFile = cloneFile;
// /**
//  * 打开新窗口
//  * tag: absolete
//  */
// export function openWindow() {
//   let newWin: Electron.BrowserWindow | null;
//   newWin = new remote.BrowserWindow({
//     minWidth: 700,
//     minHeight: 700,
//     width: 1000,
//     height: 800,
//     fullscreenable: true,
//     show: false,
//     backgroundColor: "#fbfbfb"
//   });
//   newWin.on("close", function() {
//     if (newWin) newWin = null;
//   });
//   logger.info(`open new window '${sIndexUrl}' `);
//   newWin.loadURL(sIndexUrl);
//   newWin.show();
// }
/**
 * 在文件夹中打开文件
 */
function openFileInFolder() {
    let path = base_1.naotuBase.getCurrentKm();
    if (path) {
        electron_1.remote.shell.showItemInFolder(path);
    }
    else {
        bootbox.alert(i18n_1.I18n.__("sNoOpenFile"));
    }
}
exports.openFileInFolder = openFileInFolder;
// inner function.
function exportFile(protocol, filename) {
    let options = {
        download: true,
        filename: filename
    };
    minder.exportData(protocol.name, options).then(function (data) {
        switch (protocol.dataType) {
            case "text":
                io_1.writeText(filename, data);
                break;
            case "base64":
                let base64Data = data.replace(/^data:image\/\w+;base64,/, "");
                let dataBuffer = new Buffer(base64Data, "base64");
                io_1.writeBuffer(filename, dataBuffer);
                break;
            case "blob":
                break;
        }
        return null;
    });
}
exports.exportFile = exportFile;
/**
 * 行为：将当前窗口最大化
 */
function maxwin() {
    let appInstance = electron_2.getAppInstance();
    if (appInstance) {
        appInstance.maximize();
    }
}
exports.maxwin = maxwin;
/**
 * 行为：将当前窗口最小化
 */
function minwin() {
    let appInstance = electron_2.getAppInstance();
    if (appInstance) {
        appInstance.minimize();
    }
}
exports.minwin = minwin;
//#endregion
//# sourceMappingURL=window.js.map