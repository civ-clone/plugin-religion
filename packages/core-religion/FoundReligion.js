"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.FoundReligion = void 0;
const PlayerAction_1 = __importDefault(require("@civ-clone/core-player/PlayerAction"));
/**
 * A standing offer to found a religion, `value()` the one that would be founded, which the player takes when they
 *  choose (`perform`). What founding costs and does is the rules package's, handed in as `found`.
 */
class FoundReligion extends PlayerAction_1.default {
    constructor(player, religion, found) {
        super(player, religion);
        this._found = found;
    }
    perform() {
        this._found(this.player(), this.value());
    }
}
exports.FoundReligion = FoundReligion;
FoundReligion.transient = ['_found'];
exports.default = FoundReligion;
//# sourceMappingURL=FoundReligion.js.map