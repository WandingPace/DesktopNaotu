"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const electron_1 = require("electron");
const i18n_1 = require("../core/i18n");
const base_1 = require("./base");
const logger_1 = require("../core/logger");
function monitorExitRequest() {
    logger_1.logger.info(`invoke monitorExitRequest()`);
    // 监听与主进程的通信
    electron_1.ipcRenderer.on("action", (event, arg) => {
        switch (arg) {
            case "exit":
                if (base_1.naotuBase.HasSaved()) {
                    electron_1.ipcRenderer.sendSync("reqaction", "exit");
                }
                else {
                    // 退出提示
                    bootbox.confirm(i18n_1.I18n.__("sExitTip"), (result) => {
                        if (result) {
                            electron_1.ipcRenderer.sendSync("reqaction", "exit");
                        }
                    });
                }
                break;
        }
    });
}
exports.monitorExitRequest = monitorExitRequest;
//# sourceMappingURL=exit.js.map