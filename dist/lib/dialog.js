"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const electron_1 = require("electron");
const define_1 = require("../define");
const base_1 = require("./base");
const file_1 = require("./file");
const conf_1 = require("../core/conf");
const path_1 = require("path");
const path_2 = require("../core/path");
const i18n_1 = require("../core/i18n");
const logger_1 = require("../core/logger");
const window_1 = require("./window");
const minder_1 = require("./minder");
/**
 * 打开脑图文件
 *
 * 快捷键：Ctrl + O
 * 行为：弹出打开对话框，并在新窗口中载入选择的文件
 */
function openDialog() {
    if (base_1.naotuBase.HasSaved()) {
        // 已经保存了，本窗口打开
        electron_1.remote.dialog.showOpenDialog({ filters: [{ name: define_1.sExportTitle, extensions: define_1.arrExtensions }] }, fileNames => {
            if (!fileNames)
                return;
            file_1.openKm(fileNames[0]);
        });
    }
    else {
        bootbox.alert(i18n_1.I18n.__("sSaveTip"));
    }
}
exports.openDialog = openDialog;
/**
 * 保存脑图文件
 *
 * 快捷键：Ctrl + S
 * 行为：新建文件=另存为；老文件=保存修改
 */
function saveDialog() {
    let path = base_1.naotuBase.getCurrentKm();
    if (path) {
        file_1.saveKm(path);
    }
    else {
        let conf = conf_1.naotuConf.getModel();
        if (conf.isAutoSave) {
            // 如果开启了自动保存，就获取一个路径，直接保存
            file_1.saveKm(minder_1.getDefaultPath());
        }
        else {
            // 否则，调用另存为
            saveAsDialog();
        }
    }
}
exports.saveDialog = saveDialog;
/**
 * 另存为脑图
 *
 * 快捷键：Ctrl + Shift + S
 * 行为：弹出保存对话框，选择保存路径及文件名后，保存当前文件
 */
function saveAsDialog() {
    let newPath = path_1.join(path_2.getUserDataDir(), `${minder.getRoot().data.text}.km`);
    // 如果有，通过当前文件路径，生成一个新的文件路径
    let srcPath = base_1.naotuBase.getCurrentKm();
    if (srcPath) {
        let rootPath = srcPath.replace(path_1.basename(srcPath), "");
        newPath = minder_1.getDefaultPath(rootPath); // 生成一个文件的地址
    }
    electron_1.remote.dialog.showSaveDialog({
        title: i18n_1.I18n.__("sSaveKm"),
        defaultPath: newPath,
        filters: [{ name: define_1.sExportTitle, extensions: define_1.arrExtensions }]
    }, filePath => {
        if (!filePath)
            return; // cancel save
        file_1.saveKm(filePath);
        base_1.naotuBase.setCurrentKm(filePath);
    });
}
exports.saveAsDialog = saveAsDialog;
/**
 * 重选自动保存的目录
 */
function setSavePath() {
    try {
        let conf = conf_1.naotuConf.getModel();
        electron_1.remote.dialog.showOpenDialog({ properties: ["openDirectory"], defaultPath: conf.defSavePath }, fileNames => {
            if (fileNames) {
                // 更新配置文件
                conf.defSavePath = fileNames[0];
                conf_1.naotuConf.save(conf);
            }
        });
    }
    catch (ex) {
        logger_1.logger.error(ex);
    }
}
exports.setSavePath = setSavePath;
/**
 * 导出文件
 */
function exportDialog() {
    // 目录应该为当前文件的目录
    let newPath = path_1.join(path_2.getUserDataDir(), minder.getRoot().data.text);
    // 如果有，通过当前文件路径，生成一个新的文件路径
    let srcPath = base_1.naotuBase.getCurrentKm();
    if (srcPath) {
        let rootPath = srcPath.replace(path_1.basename(srcPath), "");
        newPath = minder_1.getDefaultPath(rootPath); // 生成一个文件的地址
    }
    let filters = [];
    let pool = kityminder.data.getRegisterProtocol();
    for (let name in pool) {
        // 目前导出 md 文件有问题，暂时跳过
        if (name === "markdown")
            continue;
        if (pool.hasOwnProperty(name) && pool[name].encode) {
            filters.push({
                name: pool[name].fileDescription,
                extensions: [pool[name].fileExtension.replace(".", "")]
            });
        }
    }
    electron_1.remote.dialog.showSaveDialog({
        title: i18n_1.I18n.__("sExportKm"),
        defaultPath: newPath,
        filters: filters
    }, function (fileName) {
        if (!fileName)
            return; // cancel export
        let ext = fileName.toLowerCase().substring(fileName.lastIndexOf("."));
        let protocol = null;
        let pool = kityminder.data.getRegisterProtocol();
        for (let name in pool) {
            if (pool.hasOwnProperty(name) && pool[name].encode) {
                if (pool[name].fileExtension === ext) {
                    protocol = pool[name];
                    break;
                }
            }
        }
        window_1.exportFile(protocol, fileName);
    });
}
exports.exportDialog = exportDialog;
//# sourceMappingURL=dialog.js.map