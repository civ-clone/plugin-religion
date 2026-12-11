"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.FoundPantheon = void 0;
const OfferId_1 = __importDefault(require("./OfferId"));
const PlayerAction_1 = __importDefault(require("@civ-clone/core-player/PlayerAction"));
/**
 * A standing offer to found a pantheon on one of the offered beliefs, which the player takes when they choose one
 *  (`choose`). What founding it costs and does is the rules package's, handed in as `found`.
 *
 * Its value is the offer's id (`OfferId`), sent to a client as `{ offer }`, which stays the same for as long as the
 *  beliefs and the cost do, as a `FoundReligion`'s does; the offer itself is `offered()`, and stays in the game. The
 *  beliefs and the cost are its keys too, for the page to show.
 */
class FoundPantheon extends PlayerAction_1.default {
    constructor(player, offer, found) {
        super(player, new OfferId_1.default(offer.id()));
        this._offer = offer;
        this._found = found;
        this.addKey('beliefs', 'cost', 'offer');
    }
    beliefs() {
        return this._offer.beliefs();
    }
    /** Founds the pantheon on `belief`, if it's offered: whether it was founded. */
    choose(belief) {
        return (this._offer.beliefs().includes(belief) &&
            this._found(this.player(), belief));
    }
    /**
     * The id of the offer, as a key of its own, which its value (`OfferId`, sent as `{ offer }`) holds too: a client sends
     *  it back to take this offer.
     */
    offer() {
        return this._offer.id();
    }
    cost() {
        return this._offer.cost();
    }
    /** The offer it stands for, which stays in the game: its value is only the offer's id (`OfferId`). */
    offered() {
        return this._offer;
    }
}
exports.FoundPantheon = FoundPantheon;
FoundPantheon.transient = ['_found', '_offer'];
exports.default = FoundPantheon;
//# sourceMappingURL=FoundPantheon.js.map