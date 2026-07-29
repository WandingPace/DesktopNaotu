"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const winston_1 = require("winston");
const path_1 = require("./path");
const path_2 = require("path");
/**
 * 桌面版脑图的日志类
 */
class NaotuLogger {
    error(message, error) {
        this.logger.error(message, error);
    }
    warn(message, error) {
        this.logger.warn(message, error);
    }
    info(message, error) {
        this.logger.info(message, error || "");
    }
    debug(message, error) {
        this.logger.debug(message, error);
    }
    /**
     * 私有的构造方法
     */
    constructor() {
        let dir = path_1.getLogDirectoryPath();
        this.logger = winston_1.createLogger({
            level: "info",
            format: winston_1.format.combine(winston_1.format.timestamp({ format: "YYYY-MM-DD HH:mm:ss" }), winston_1.format.printf(info => `${info.timestamp} [${process.platform},${process.pid}] ${info.level}: ${info.message}`)),
            transports: [
                new winston_1.transports.File({
                    filename: path_2.join(dir, "naotu.err.log"),
                    level: "error"
                }),
                new winston_1.transports.File({
                    filename: path_2.join(dir, "naotu.log"),
                    maxsize: 104857600,
                    maxFiles: 50,
                    tailable: true
                })
            ]
        });
        if (process.env.NODE_ENV !== "production") {
            this.logger.add(new winston_1.transports.Console({
                format: winston_1.format.simple()
            }));
        }
    }
    /**
     * 获取日志对象
     */
    static getInstance() {
        if (!this.instance) {
            this.instance = new NaotuLogger();
        }
        return this.instance;
    }
}
/**
 * 日志对象
 */
exports.logger = NaotuLogger.getInstance();
//# sourceMappingURL=logger.js.map