"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
/**
 * 路径辅助类
 */
const electron_1 = require("electron");
const fs_1 = require("fs");
const path_1 = require("path");
const define_1 = require("../define");
/**
 * 获取用户目录
 */
function getUserDataDir() {
    // 默认为当前目录
    let userData = __dirname;
    try {
        // 获取用户目录
        userData = (electron_1.app || electron_1.remote.app).getPath("userData");
        // 若没有用户目录，则创建
        if (!fs_1.existsSync(userData))
            fs_1.mkdirSync(userData);
    }
    catch (error) { }
    return userData;
}
exports.getUserDataDir = getUserDataDir;
function getPath(dir, isCreate = true) {
    const userData = getUserDataDir();
    let path = path_1.join(userData, dir);
    if (!fs_1.existsSync(path) && isCreate)
        fs_1.mkdirSync(path);
    return path;
}
/**
 * 获取配置文件的路径
 */
function getConfigFilePath() {
    return getPath(define_1.sConfigFile, false);
}
exports.getConfigFilePath = getConfigFilePath;
/**
 * 获取日志目录的路径
 */
function getLogDirectoryPath() {
    return getPath(define_1.sLogsDir);
}
exports.getLogDirectoryPath = getLogDirectoryPath;
/**
 * 获取备份目录
 */
function getBackupDirectoryPath() {
    return getPath(define_1.sBackupDir);
}
exports.getBackupDirectoryPath = getBackupDirectoryPath;
//# sourceMappingURL=path.js.map