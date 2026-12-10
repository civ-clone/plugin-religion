"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ReligionOffered = void 0;
const MandatoryPlayerAction_1 = __importDefault(require("@civ-clone/core-player/MandatoryPlayerAction"));
/**
 * The first time a player can found a religion, a question they must answer before their turn ends: found it (`choose`,
 *  with one of the offered beliefs, or none where none are), or not now (`decline`), after which it stands as a
 *  `FoundReligion` they can take later. What founding costs and does, and what declining keeps, are the rules
 *  package's, handed in as `found` and `decline`.
 *
 * Its value is the offer, as a `FoundReligion`'s is, and `offer` its id, which a client sends back to answer it.
 */
class ReligionOffered extends MandatoryPlayerAction_1.default {
    constructor(player, offer, found, decline) {
        super(player, offer);
        this._decline = decline;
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
    cost() {
        return this.value().cost();
    }
    /** Not now: the question is answered, and the offer stands for later. */
    decline() {
        this._decline(this.player());
    }
    /** The offer's id, as a key of its own: see `FoundReligion#offer`. */
    offer() {
        return this.value().id();
    }
    religion() {
        return this.value().religion();
    }
}
exports.ReligionOffered = ReligionOffered;
ReligionOffered.transient = ['_found', '_decline'];
exports.default = ReligionOffered;
//# sourceMappingURL=ReligionOffered.js.map