"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
// 配置文件辅助类
const path_1 = require("./path");
const fs_1 = require("fs");
const electron_1 = require("electron");
const io_1 = require("./io");
const define_1 = require("../define");
const logger_1 = require("./logger");
/**
 * 配置文件的模板
 */
class NaotuConfig {
    //#endregion
    //#region methods
    constructor(locale, defSavePath, isAutoSave, recentMaxNum, recently, version) {
        this.locale = locale;
        this.defSavePath = defSavePath;
        this.isAutoSave = isAutoSave;
        this.recentMaxNum = recentMaxNum;
        this.recently = recently;
        this.version = version;
    }
    /**
     * 序列化成字符串
     * @param confModel 配置文件对象
     */
    static Serialization(confModel) {
        let confJson = JSON.stringify(confModel);
        return confJson;
    }
    /**
     * 反序列化成对象
     * @param confText 配置文件字符串
     */
    static Deserialization(confText) {
        const confJson = JSON.parse(confText);
        let lang = confJson.locale;
        let defSavePath = confJson.defSavePath;
        let isAutoSave = confJson.isAutoSave;
        let recentMaxNum = confJson.recentMaxNum;
        let recently = confJson.recently;
        let version = confJson.version;
        return new NaotuConfig(lang, defSavePath, isAutoSave, recentMaxNum, recently, version);
    }
}
/**
 * 配置文件实现类
 */
class DesktopConfig {
    constructor() {
        this.configPath = path_1.getConfigFilePath();
        logger_1.logger.info(`init DesktopConfig. path is "${this.configPath}"`);
    }
    create() {
        logger_1.logger.info(`create DesktopConfig. path is "${this.configPath}"`);
        let config = this.getTemplate();
        this.save(config);
    }
    upgrade() {
        logger_1.logger.info(`upgrade DesktopConfig. path is "${this.configPath}"`);
        this.checkFile();
        let oldModel = this.getModel();
        let newModel = this.getTemplate();
        // 升级配置
        if (oldModel.version !== newModel.version) {
            if (oldModel.isAutoSave)
                newModel.isAutoSave = oldModel.isAutoSave;
            if (oldModel.locale)
                newModel.locale = oldModel.locale;
            if (oldModel.defSavePath)
                newModel.defSavePath = oldModel.defSavePath;
            if (oldModel.recentMaxNum)
                newModel.recentMaxNum = oldModel.recentMaxNum;
            if (oldModel.recently)
                newModel.recently = oldModel.recently;
            this.save(newModel);
        }
    }
    getTemplate() {
        let locale = electron_1.app.getLocale();
        const lang = locale || "en";
        return new NaotuConfig(lang, path_1.getBackupDirectoryPath(), true, 5, [], define_1.sConfigVersion);
    }
    getModel() {
        this.checkFile();
        let data = io_1.readText(this.configPath);
        let model = NaotuConfig.Deserialization(data);
        return model;
    }
    checkFile() {
        if (!fs_1.existsSync(this.configPath)) {
            this.create();
        }
    }
    save(config) {
        let data = NaotuConfig.Serialization(config);
        io_1.writeText(this.configPath, data);
        logger_1.logger.info(`save DesktopConfig. path is "${this.configPath}", content is "${data}".`);
    }
}
exports.naotuConf = new DesktopConfig();
//# sourceMappingURL=conf.js.map