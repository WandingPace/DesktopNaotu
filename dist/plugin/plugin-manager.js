"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
/**
 * 插件管理器
 */
class PluginManager {
    constructor() {
        this._plugins = {};
    }
    // new Dictionary
    loadPlugin(plugin) {
        let key = plugin.name;
        // ContainsKey
        if (this._plugins.hasOwnProperty(key)) {
            return;
        }
        // load
        this._plugins[key] = plugin;
    }
    unloadPlugin(name) {
        // ContainsKey
        if (this._plugins.hasOwnProperty(name)) {
            delete this._plugins[name];
        }
    }
    unloadAllPlugins() {
        for (let prop in this._plugins) {
            if (this._plugins.hasOwnProperty(prop)) {
                delete this._plugins[prop];
            }
        }
    }
    runPlugins() {
        for (let prop in this._plugins) {
            if (this._plugins.hasOwnProperty(prop)) {
                let item = this._plugins[prop];
                switch (item.source) {
                    case "id":
                        // TODO: 应用市场
                        break;
                    case "url":
                        // TODO: url
                        break;
                    case "file":
                        // TODO: 本地文件
                        require(item.path);
                        break;
                }
            }
        }
    }
}
exports.PluginManager = PluginManager;
//# sourceMappingURL=plugin-manager.js.map