"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const i18n_1 = require("../core/i18n");
const electron_1 = require("electron");
const conf_1 = require("../core/conf");
const recently_1 = require("./recently");
const dialog_1 = require("./dialog");
const window_1 = require("./window");
const help_1 = require("./help");
const edit_1 = require("./edit");
const shortcut_1 = require("../ui/shortcut");
class NaotuMenu {
    constructor() { }
    render() {
        const template = new Array();
        let recentListMenu = new Array();
        let conf = conf_1.naotuConf.getModel();
        if (conf.recently) {
            let maxNum = conf.recentMaxNum || 5;
            // 最近打开文件列表
            for (let i = 0; i < Math.min(conf.recently.length, maxNum); i++) {
                const item = conf.recently[i];
                recentListMenu.push({
                    label: item.path,
                    click: recently_1.openRecently
                });
            }
            // 加入清除菜单
            recentListMenu.push({ type: "separator" });
            recentListMenu.push({
                label: i18n_1.I18n.__("miClearRecent"),
                click: recently_1.clearRecently
            });
        }
        // 文件
        template.push({
            label: i18n_1.I18n.__("mFile"),
            submenu: [
                {
                    label: i18n_1.I18n.__("miNewFile"),
                    accelerator: "CmdOrCtrl+N",
                    click: window_1.newDialog
                },
                {
                    label: i18n_1.I18n.__("miOpenFile"),
                    accelerator: "CmdOrCtrl+O",
                    click: dialog_1.openDialog
                },
                {
                    label: i18n_1.I18n.__("miCloseFile"),
                    accelerator: "CmdOrCtrl+W",
                    click: window_1.closeFile
                },
                {
                    label: i18n_1.I18n.__("miCloneFile"),
                    accelerator: "CmdOrCtrl+Shift+N",
                    click: window_1.cloneFile
                },
                { type: "separator" },
                {
                    label: i18n_1.I18n.__("miOpenFolder"),
                    accelerator: "CmdOrCtrl+Shift+O",
                    click: window_1.openFileInFolder
                },
                {
                    label: i18n_1.I18n.__("miOpenRecent"),
                    submenu: recentListMenu
                },
                { type: "separator" },
                {
                    label: i18n_1.I18n.__("miSave"),
                    accelerator: "CmdOrCtrl+S",
                    click: dialog_1.saveDialog
                },
                {
                    label: i18n_1.I18n.__("miSaveAs"),
                    accelerator: "CmdOrCtrl+Shift+S",
                    click: dialog_1.saveAsDialog
                },
                {
                    label: i18n_1.I18n.__("miExport"),
                    accelerator: "CmdOrCtrl+E",
                    click: dialog_1.exportDialog
                },
                { type: "separator" },
                {
                    label: i18n_1.I18n.__("miAutoSave"),
                    type: "checkbox",
                    // 基于配置文件
                    checked: conf.isAutoSave,
                    click: recently_1.autoSave
                },
                {
                    label: i18n_1.I18n.__("miSavePath"),
                    accelerator: "CmdOrCtrl+R",
                    click: dialog_1.setSavePath
                },
                { type: "separator" },
                {
                    label: i18n_1.I18n.__("miExit"),
                    accelerator: "CmdOrCtrl+Q",
                    click: help_1.exitApp
                }
            ]
        });
        // 编辑
        template.push({
            label: i18n_1.I18n.__("mEdit"),
            submenu: [
                {
                    label: i18n_1.I18n.__("miUndo"),
                    accelerator: "CmdOrCtrl+Z",
                    click: edit_1.undo
                },
                {
                    label: i18n_1.I18n.__("miRedo"),
                    accelerator: "CmdOrCtrl+Y",
                    click: edit_1.redo
                },
                { type: "separator" },
                {
                    label: i18n_1.I18n.__("miCut"),
                    accelerator: "CmdOrCtrl+X",
                    role: "cut"
                },
                {
                    label: i18n_1.I18n.__("miCopy"),
                    accelerator: "CmdOrCtrl+C",
                    role: "copy"
                },
                {
                    label: i18n_1.I18n.__("miPaste"),
                    accelerator: "CmdOrCtrl+V",
                    role: "paste"
                }
            ]
        });
        // 窗口
        template.push({
            label: i18n_1.I18n.__("mWindow"),
            submenu: [
                {
                    label: i18n_1.I18n.__("miMaxWin"),
                    click: window_1.maxwin
                },
                {
                    label: i18n_1.I18n.__("miMinWin"),
                    click: window_1.minwin
                }
            ]
        });
        // 帮助
        template.push({
            label: i18n_1.I18n.__("mHelp"),
            submenu: [
                {
                    label: i18n_1.I18n.__("miShortcut"),
                    accelerator: "CmdOrCtrl+/",
                    click: shortcut_1.shortcutDialog
                },
                { type: "separator" },
                { label: i18n_1.I18n.__("miBackup"), click: help_1.license },
                { label: i18n_1.I18n.__("miCheckVer"), click: help_1.checkVersion },
                { type: "separator" },
                { label: i18n_1.I18n.__("miAbout"), click: help_1.about } // 关于
            ]
        });
        // 加载配置文件 -> 加载菜单模板 -> 基于设置对菜单进行更新 -> 显示菜单
        let menu = electron_1.remote.Menu.buildFromTemplate(template);
        electron_1.remote.Menu.setApplicationMenu(menu);
    }
}
exports.naotuMenu = new NaotuMenu();
//# sourceMappingURL=menu.js.map