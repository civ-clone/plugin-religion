"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.FoundReligion = void 0;
const PlayerAction_1 = __importDefault(require("@civ-clone/core-player/PlayerAction"));
/**
 * A standing offer to found a religion, which the player takes when they choose (`choose`, with one of the offered
 *  beliefs, or `perform` where none are). What founding costs and does is the rules package's, handed in as `found`.
 *
 * Its value is the offer (`FoundingOffer`), whose id stays the same for as long as the religion, the cost and the beliefs
 *  do: the
 *  renderer's worker matches what a page sends to the player's actions by the id of each one's value, and a page keeps
 *  an action it was sent until one with another value replaces it. The religion, the cost and the beliefs are its keys
 *  too, for the page to show.
 */
class FoundReligion extends PlayerAction_1.default {
    constructor(player, offer, found) {
        super(player, offer);
        this._found = found;
        this.addKey('beliefs', 'religion', 'cost', 'offer');
    }
    beliefs() {
        return this.value().beliefs();
    }
    /**
     * Founds the religion with `belief`, if it's offered, or with none where none are: whether it was founded. Where
     *  beliefs are offered, one must be chosen.
     */
    choose(belief) {
        const offered = this.value().beliefs();
        if (belief === null ? offered.length > 0 : !offered.includes(belief)) {
            return false;
        }
        return this._found(this.player(), this.value().religion(), belief);
    }
    /**
     * The id of the offer (its value's), as a key of its own: a client sends it back to take this offer. The value goes
     *  to a page only as a reference, which it can't follow to an offer made since it was last sent the whole player,
     *  as one is each time another player founds, so the id goes as a plain key too.
     */
    offer() {
        return this.value().id();
    }
    cost() {
        return this.value().cost();
    }
    /** Founds it with no belief, where none is offered. */
    perform() {
        this.choose(null);
    }
    religion() {
        return this.value().religion();
    }
}
exports.FoundReligion = FoundReligion;
FoundReligion.transient = ['_found'];
exports.default = FoundReligion;
//# sourceMappingURL=FoundReligion.js.map