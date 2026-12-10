"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.FoundPantheon = void 0;
const PlayerAction_1 = __importDefault(require("@civ-clone/core-player/PlayerAction"));
/**
 * A standing offer to found a pantheon on one of the offered beliefs, which the player takes when they choose one
 *  (`choose`). What founding it costs and does is the rules package's, handed in as `found`.
 *
 * Its value is the offer (`PantheonOffer`), whose id stays the same for as long as the beliefs and the cost do, as a
 *  `FoundReligion`'s does. The beliefs and the cost are its keys too, for the page to show.
 */
class FoundPantheon extends PlayerAction_1.default {
    constructor(player, offer, found) {
        super(player, offer);
        this._found = found;
        this.addKey('beliefs', 'cost');
    }
    beliefs() {
        return this.value().beliefs();
    }
    /** Founds the pantheon on `belief`, if it's offered: whether it was founded. */
    choose(belief) {
        return (this.value().beliefs().includes(belief) &&
            this._found(this.player(), belief));
    }
    cost() {
        return this.value().cost();
    }
}
exports.FoundPantheon = FoundPantheon;
FoundPantheon.transient = ['_found'];
exports.default = FoundPantheon;
//# sourceMappingURL=FoundPantheon.js.map