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
 * Its value is the offer (`FoundingOffer`), whose id stays the same for as long as the religion and the cost do: the
 *  renderer's worker matches what a page sends to the player's actions by the id of each one's value, and a page keeps
 *  an action it was sent until one with another value replaces it. The religion and the cost are its keys too, for the
 *  page to show.
 */
class FoundReligion extends PlayerAction_1.default {
    constructor(player, offer, found) {
        super(player, offer);
        this._found = found;
        this.addKey('religion', 'cost');
    }
    cost() {
        return this.value().cost();
    }
    perform() {
        this._found(this.player(), this.value().religion());
    }
    religion() {
        return this.value().religion();
    }
}
exports.FoundReligion = FoundReligion;
FoundReligion.transient = ['_found'];
exports.default = FoundReligion;
//# sourceMappingURL=FoundReligion.js.map