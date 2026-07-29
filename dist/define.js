"use strict";
/**
 * 定义项目中用到的字符串
 */
Object.defineProperty(exports, "__esModule", { value: true });
//#region 1. 不容易变化的部分
const version_1 = require("./version");
const path_1 = require("path");
/**
 * 文件备份的路径
 */
exports.sBackupDir = "/backup";
/**
 * 多语言文件目录
 */
exports.sLocaleDir = "../locale";
/**
 * 日志目录
 */
exports.sLogsDir = "/logs";
/**
 * 配置文件名称
 */
exports.sConfigFile = "/naotu.config.json";
/**
 * 首页的路径
 */
exports.sIndexUrl = path_1.join(`file://${__dirname}`, "/index.html");
/**
 * 许可证的地址
 */
exports.sLicenseUrl = "https://github.com/NaoTu/DesktopNaotu/blob/master/doc/Help.md";
/**
 * 检查更新的地址
 */
exports.sVersionUrl = "https://raw.githubusercontent.com/NaoTu/DesktopNaotu/master/app/src/version.ts";
/**
 * 项目 release 地址
 */
exports.sReleasesUrl = "https://github.com/NaoTu/DesktopNaotu/releases";
/**
 * 导出窗口的标题
 */
exports.sExportTitle = "KityMinder";
//#endregion
//#region 2. 可能变化的部分
/**
 * 关于的内容
 */
exports.sAboutText = `
Copyright (c) 2019 Jack <br><br>
Version: v${version_1.version.join(".")}<br><br>
Thanks: 
<a href='javascript:void(0);' onclick='openUrl("https://inaotu.org/");'>爱脑图(iNaotu)</a> |
<a href='javascript:void(0);' onclick='openUrl("https://github.com/NaoTu/DesktopNaotu");'>iNaotu Team.</a>`;
/**
 * 当前配置文件的版本
 */
exports.sConfigVersion = "v0.1";
/**
 * 支持的扩展名
 */
exports.arrExtensions = ["km"];
//#endregion
//# sourceMappingURL=define.js.map