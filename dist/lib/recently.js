"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const conf_1 = require("../core/conf");
const menu_1 = require("./menu");
const logger_1 = require("../core/logger");
const file_1 = require("./file");
const moment = require("moment");
/**
 * 打开一个最近打开的文件
 * @param menuItem
 */
function openRecently(menuItem) {
    file_1.openKm(menuItem.label);
}
exports.openRecently = openRecently;
/**
 * 保存一个文件打开记录
 * @param filePath 文件路径
 */
function addRecentlyRecord(filePath) {
    try {
        let time = moment().format("YYYY-MM-DD HH:mm:ss");
        // 获取配置文件
        let confObj = conf_1.naotuConf.getModel();
        let list = confObj.recently;
        // 查重
        let items = [], selected = null;
        if (list) {
            for (let i = 0; i < list.length; i++) {
                let item = list[i];
                if (item.path == filePath) {
                    selected = item;
                }
                else {
                    items.push(item);
                }
            }
        }
        if (selected == null) {
            // 添加到第一项目
            items.splice(0, 0, { time: time, path: filePath });
        }
        else {
            // 在原来的清单中，则更新
            selected.time = time;
            items.splice(0, 0, selected);
        }
        confObj.recently = items;
        // 保存配置文件
        conf_1.naotuConf.save(confObj);
        // 重新显示菜单
        menu_1.naotuMenu.render();
    }
    catch (ex) {
        logger_1.logger.error(ex);
    }
}
exports.addRecentlyRecord = addRecentlyRecord;
/**
 * 清除最近打开的文件记录
 */
function clearRecently() {
    try {
        // 获取配置文件
        let confObj = conf_1.naotuConf.getModel();
        // 清空历史记录的列表
        confObj.recently = [];
        // 保存配置文件
        conf_1.naotuConf.save(confObj);
        // 重新显示菜单
        menu_1.naotuMenu.render();
    }
    catch (ex) {
        logger_1.logger.error(ex);
    }
}
exports.clearRecently = clearRecently;
/**
 * 切换自动保存状态
 * @param menuItem
 */
function autoSave(menuItem) {
    try {
        // 获取配置文件
        let confObj = conf_1.naotuConf.getModel();
        // 修改自动保存状态
        confObj.isAutoSave = menuItem.checked;
        // 保存配置文件
        conf_1.naotuConf.save(confObj);
    }
    catch (ex) {
        logger_1.logger.error(ex);
    }
}
exports.autoSave = autoSave;
//# sourceMappingURL=recently.js.map