"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const recently_1 = require("./recently");
/**
 * 当做状态机类用
 */
class NaotuBase {
    getCurrentKm() {
        return this._kmPath;
    }
    setCurrentKm(value) {
        this._kmPath = value;
        // 记录到配置文件中
        if (value)
            recently_1.addRecentlyRecord(value);
    }
    getState() {
        return this._state;
    }
    setState(str) {
        this._state = str;
    }
    /**
     * 保存时调用
     */
    OnSaved() {
        this._savedNum = this._changedNum;
    }
    /**
     * 修改时调用
     */
    OnEdited() {
        this._changedNum++;
    }
    /**
     * 是否保存了
     */
    HasSaved() {
        // 修改的序号 与 保存的序号一致
        return this._changedNum === this._savedNum;
    }
    /**
     * 私有的构造方法
     */
    constructor() {
        this._state = "none";
        this._kmPath = null;
        this._changedNum = 0;
        this._savedNum = 0;
    }
    /**
     * 获取日志对象
     */
    static getInstance() {
        if (!this.instance) {
            this.instance = new NaotuBase();
        }
        return this.instance;
    }
}
exports.naotuBase = NaotuBase.getInstance();
//# sourceMappingURL=base.js.map