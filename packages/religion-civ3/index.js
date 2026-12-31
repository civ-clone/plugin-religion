"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerFaithPrice = void 0;
const defaultGame_1 = require("@civ-clone/core-game/defaultGame");
const registerFaithPrice_1 = __importDefault(require("./registerFaithPrice"));
exports.registerFaithPrice = registerFaithPrice_1.default;
// The plugin loader imports this for its side effects, after the add-on.
(0, registerFaithPrice_1.default)(defaultGame_1.defaultGame);
//# sourceMappingURL=index.js.map