"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const base_1 = require("./base");
const i18n_1 = require("../core/i18n");
const electron_1 = require("electron");
const electron_2 = require("./electron");
const path_1 = require("path");
const conf_1 = require("../core/conf");
const path_2 = require("../core/path");
const fs_1 = require("fs");
const logger_1 = require("../core/logger");
function setMinder(json) {
    var t0 = Date.now();
    // 极致性能优化：大文件(>300节点)自动折叠第2层以下节点，大幅减少初始渲染SVG数量
    // 746节点全展开渲染数千SVG元素导致卡顿，折叠后初始仅渲染前2层(约50-100节点)
    if (json && json.root) {
        var nodeCount = 0;
        (function count(n) { if (!n) return; nodeCount++; (n.children || []).forEach(function (c) { count(c); }); })(json.root);
        if (nodeCount > 300) {
            (function fold(n, d) {
                if (!n) return;
                if (d >= 2 && n.children && n.children.length) n.expandState = "collapse";
                if (n.children) n.children.forEach(function (c) { fold(c, d + 1); });
            })(json.root, 0);
            logger_1.logger.info("[PERF] 节点数" + nodeCount + ">300，已自动折叠第2层以下节点");
        }
        else {
            logger_1.logger.info("[PERF] 节点数" + nodeCount + "，无需折叠");
        }
    }
    editor.minder.importJson(json);
    var t1 = Date.now();
    logger_1.logger.info("[PERF] importJson 同步耗时: " + (t1 - t0) + "ms");
    // importJson 触发布局，SVG 绘制是异步的，分层测量渲染完成
    setTimeout(function () {
        logger_1.logger.info("[PERF] 渲染机会(setTimeout0): " + (Date.now() - t0) + "ms");
    }, 0);
    setTimeout(function () {
        logger_1.logger.info("[PERF] 渲染机会(setTimeout200): " + (Date.now() - t0) + "ms");
    }, 200);
    setTimeout(function () {
        logger_1.logger.info("[PERF] 渲染机会(setTimeout1000): " + (Date.now() - t0) + "ms");
    }, 1000);
}
exports.setMinder = setMinder;
function getMinder() {
    return editor.minder.exportJson();
}
exports.getMinder = getMinder;
/**
 * 检查是不是空白的数据
 */
function hasData() {
    let nodes = editor.minder.getAllNode().length;
    let rootText = editor.minder.getRoot().data.text;
    return nodes != 1 || rootText != i18n_1.I18n.__("sMainTopic");
}
exports.hasData = hasData;
/**
 * 初始化根节点
 */
function initRoot() {
    base_1.naotuBase.setCurrentKm(null);
    let appInstance = electron_2.getAppInstance();
    if (appInstance) {
        appInstance.setTitle(i18n_1.I18n.__("sAppName"));
    }
    setMinder({
        root: { data: { text: i18n_1.I18n.__("sMainTopic") } },
        template: "filetree",
        theme: "fresh-blue"
    });
    editor.minder.select(minder.getRoot(), true);
}
exports.initRoot = initRoot;
/**
 * 获取一个默认路径
 */
function getDefaultPath(path) {
    // 使用`中心主题`做文件名
    let rootText = editor.minder.getRoot().data.text;
    // 如果没有配置默认路径，就用备份目录
    let dir = conf_1.naotuConf.getModel().defSavePath || path_2.getBackupDirectoryPath();
    // 如果指定了，就用指定的路径
    if (path)
        dir = path;
    let counter = 0;
    let filePath = path_1.join(dir, `${rootText}.km`);
    do {
        filePath = path_1.join(dir, `${rootText}${counter++ || ""}.km`);
    } while (fs_1.existsSync(filePath));
    return filePath;
}
exports.getDefaultPath = getDefaultPath;
/**
 * 设置选择菜单触发
 * @param isSelected
 */
function onSelectedNodeItem(isSelected) {
    try {
        let menu = electron_1.remote.Menu.getApplicationMenu();
        // 对编辑菜单进行管理
        if (menu) {
            let editItems = menu.items[1].submenu.items;
            editItems[3].enabled = editItems[4].enabled = editItems[5].enabled = isSelected;
        }
    }
    catch (ex) {
        logger_1.logger.error(ex);
    }
}
exports.onSelectedNodeItem = onSelectedNodeItem;
//# sourceMappingURL=minder.js.map