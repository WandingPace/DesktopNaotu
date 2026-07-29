"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const conf_1 = require("./conf");
const path_1 = require("path");
const io_1 = require("./io");
const define_1 = require("../define");
const fs_1 = require("fs");
/**
 * 国际化接口
 */
var I18n;
(function (I18n) {
    /**
     * 应该显示什么语言
     */
    function getLang() {
        let locale = conf_1.naotuConf.getModel().locale || "en";
        return locale.replace("-", "_");
    }
    I18n.getLang = getLang;
    /**
     * 已加载语言的资源
     */
    let loadedLanguage;
    /**
     * 对应语言的内容
     * @param phrase 编码
     */
    function __(phrase) {
        if (!loadedLanguage) {
            let path = path_1.join(__dirname, define_1.sLocaleDir, getLang() + ".json");
            if (!fs_1.existsSync(path)) {
                path = path_1.join(__dirname, define_1.sLocaleDir, "en.json");
            }
            loadedLanguage = io_1.readJson(path);
        }
        let translation = loadedLanguage[phrase];
        if (translation === undefined) {
            translation = phrase;
        }
        return translation;
    }
    I18n.__ = __;
})(I18n = exports.I18n || (exports.I18n = {}));
//# sourceMappingURL=i18n.js.map