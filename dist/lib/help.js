"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const define_1 = require("../define");
const electron_1 = require("electron");
const i18n_1 = require("../core/i18n");
const logger_1 = require("../core/logger");
const version_1 = require("../version");
/**
 * 退出
 *
 * Ctrl+Q
 * 行为：有未保存的数据，则提示，否则直接退出。
 */
function exitApp() {
    electron_1.remote.app.quit();
}
exports.exitApp = exitApp;
function license() {
    electron_1.remote.shell.openExternal(define_1.sLicenseUrl);
}
exports.license = license;
function about() {
    bootbox.alert({ title: i18n_1.I18n.__("sAppName"), message: define_1.sAboutText });
}
exports.about = about;
function checkVersion() {
    try {
        logger_1.logger.info("检查是否有新版本发布");
        $.get(define_1.sVersionUrl, function (data) {
            let newVer = data.substring(19, data.lastIndexOf(","));
            let oldVer = version_1.version.slice(0, 3).join(", ");
            if (newVer != oldVer) {
                bootbox.alert(i18n_1.I18n.__("sUpdateMessage"));
                electron_1.remote.shell.openExternal(define_1.sReleasesUrl);
            }
            else {
                bootbox.alert(i18n_1.I18n.__("sNoUpdatesAvailable"));
            }
        });
    }
    catch (ex) {
        logger_1.logger.error(ex);
    }
}
exports.checkVersion = checkVersion;
//# sourceMappingURL=help.js.map