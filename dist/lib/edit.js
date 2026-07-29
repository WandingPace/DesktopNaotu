"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
/**
 * 重做
 *
 * 快捷键：Ctrl + Y
 * 行为：恢复上一次撤销
 */
function redo() {
    editor.history.redo();
}
exports.redo = redo;
/**
 * 撤销
 *
 * 快捷键：Ctrl + Z
 * 行为：撤销上一步操作
 */
function undo() {
    editor.history.undo();
}
exports.undo = undo;
//# sourceMappingURL=edit.js.map