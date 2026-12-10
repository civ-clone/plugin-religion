"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.FoundReligion = void 0;
const PlayerAction_1 = __importDefault(require("@civ-clone/core-player/PlayerAction"));
/**
 * A standing offer to found a religion, which the player takes when they choose (`perform`). What founding costs and
 *  does is the rules package's, handed in as `found`.
 *
 * It has no value: the renderer's worker matches what a page sends to the player's actions by the id of each one's
 *  value, and a new offer is made each time the actions are asked for. What it offers is in its keys instead, for the
 *  page to show: the religion, and what founding it costs.
 */
class FoundReligion extends PlayerAction_1.default {
    constructor(player, religion, cost, found) {
        super(player, undefined);
        this._cost = cost;
        this._found = found;
        this._religion = religion;
        this.addKey('religion', 'cost');
    }
    cost() {
        return this._cost;
    }
    perform() {
        this._found(this.player(), this._religion);
    }
    religion() {
        return this._religion;
    }
}
exports.FoundReligion = FoundReligion;
FoundReligion.transient = ['_found'];
exports.default = FoundReligion;
//# sourceMappingURL=FoundReligion.js.map