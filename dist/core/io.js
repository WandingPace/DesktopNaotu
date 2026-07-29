"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const fs_1 = require("fs");
//#region 1. read file
function readJson(path) {
    return JSON.parse(readText(path));
}
exports.readJson = readJson;
function readText(path) {
    if (!fs_1.existsSync(path))
        throw `the file "${path}" is not found.`;
    return fs_1.readFileSync(path, "utf8");
}
exports.readText = readText;
//#endregion
//#region 2. write file
function writeJson(path, json) {
    writeText(path, JSON.stringify(json));
}
exports.writeJson = writeJson;
function writeText(path, text) {
    fs_1.writeFileSync(path, text, { encoding: "utf8" });
}
exports.writeText = writeText;
function writeBuffer(path, data) {
    fs_1.writeFileSync(path, data);
}
exports.writeBuffer = writeBuffer;
//#endregion
/**
 * 复制文件
 * @param src 源文件
 * @param dst 目标文件
 */
function copy(src, dst) {
    fs_1.writeFileSync(dst, fs_1.readFileSync(src));
}
exports.copy = copy;
function copyByStream(src, dst) {
    fs_1.createReadStream(src).pipe(fs_1.createWriteStream(dst));
}
exports.copyByStream = copyByStream;
//# sourceMappingURL=io.js.map