"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : new P(function (resolve) { resolve(result.value); }).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
Object.defineProperty(exports, "__esModule", { value: true });
const child_process_1 = require("child_process");
const logger_1 = require("./logger");
/**
 * 执行命令
 * @param command 命令
 * @param args 参数
 */
function execAsync(command, ...args) {
    return __awaiter(this, void 0, void 0, function* () {
        return new Promise((resolve, reject) => {
            logger_1.logger.info(`${command} ${args}`);
            let options = { encoding: "utf8" };
            child_process_1.exec(`${command} ${args}`, options, (error, stdout, stderr) => {
                /* istanbul ignore if */
                if (error) {
                    reject(error);
                    return;
                }
                if (stderr !== "") {
                    reject(new Error(stderr));
                    return;
                }
                // Remove new line etc.
                const normalisedResult = stdout.toString().trim();
                resolve(normalisedResult);
            });
        });
    });
}
exports.default = execAsync;
//# sourceMappingURL=exec.js.map