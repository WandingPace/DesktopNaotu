"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const logger_1 = require("../core/logger");
const i18n_1 = require("../core/i18n");
const fs_1 = require("fs");
const io_1 = require("../core/io");
const base_1 = require("./base");
const electron_1 = require("./electron");
const minder_1 = require("./minder");
/**
 * 打开一个脑图文件
 * @param filePath 文件路径
 */
function openKm(filePath) {
    try {
        var t0 = Date.now();
        logger_1.logger.info("[PERF] openKm 开始: " + filePath);
        if (!fs_1.existsSync(filePath))
            throw new Error("file not found, " + filePath);
        base_1.naotuBase.setState("opening");
        base_1.naotuBase.setCurrentKm(filePath);
        var t1 = Date.now();
        var json = io_1.readJson(filePath);
        var t2 = Date.now();
        logger_1.logger.info("[PERF] readJson 耗时: " + (t2 - t1) + "ms (文件" + Math.round(require("fs").statSync(filePath).size / 1024) + "KB)");
        var doImport = function () {
            var ti = Date.now();
            minder_1.setMinder(json);
            logger_1.logger.info("[PERF] setMinder(含importJson) 耗时: " + (Date.now() - ti) + "ms");
            var ld = document.getElementById("perf-loading");
            if (ld) ld.style.display = "none";
            electron_1.showFileName(filePath);
            base_1.naotuBase.setState("none");
            logger_1.logger.info("[PERF] openKm 完成: 总耗时 " + (Date.now() - t0) + "ms");
        };
        // 极致性能优化：loading 遮罩 + 双 RAF 让遮罩先绘制，再执行同步 importJson(660ms阻塞期间用户看到加载提示而非冻结)
        var loading = document.getElementById("perf-loading");
        if (loading) {
            loading.style.display = "flex";
            requestAnimationFrame(function () { requestAnimationFrame(doImport); });
        } else {
            doImport();
        }
    }
    catch (error) {
        logger_1.logger.error("openKm error, ", error);
    }
}
exports.openKm = openKm;
/**
 * 保存一个脑图文件
 * @param filePath 文件路径
 */
function saveKm(filePath) {
    try {
        var minder = minder_1.getMinder();
        // 极致性能优化 - 不再全量序列化到日志
        // 原代码: logger.info(`${filePath} => ${JSON.stringify(minder)}`)
        // 每次保存把整个脑图(数百KB)序列化并写入日志，是32MB日志与卡顿的元凶
        logger_1.logger.info(`saveKm: ${filePath}`);
        base_1.naotuBase.setState("saving");
        base_1.naotuBase.setCurrentKm(filePath);
        io_1.writeJson(filePath, minder);
        electron_1.showFileName(filePath);
        base_1.naotuBase.OnSaved();
        base_1.naotuBase.setState("none");
    }
    catch (error) {
        logger_1.logger.error("saveKm error, ", error);
    }
}
exports.saveKm = saveKm;
/**
 * 拖拽打开文件
 */
function openFileByDrop() {
    logger_1.logger.info("Start drag and drop Open File.");
    let body = document.body;
    body.ondrop = e => {
        e.preventDefault();
        if (e.dataTransfer) {
            let file = e.dataTransfer.files[0];
            if (!file.name.toLowerCase().endsWith(".km")) {
                bootbox.alert(i18n_1.I18n.__("sLoadedError"));
                return false;
            }
            openKm(file.path);
        }
        return false;
    };
    body.ondragover = body.ondragleave = body.ondragend = function () {
        return false;
    };
}
exports.openFileByDrop = openFileByDrop;
//# sourceMappingURL=file.js.map