"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PantheonOffered = void 0;
const MandatoryPlayerAction_1 = __importDefault(require("@civ-clone/core-player/MandatoryPlayerAction"));
const OfferId_1 = __importDefault(require("./OfferId"));
/**
 * The first time a player can found a pantheon, a question they must answer before their turn ends: found it on one of
 *  the offered beliefs (`choose`), or not now (`decline`), after which it stands as a `FoundPantheon` they can take
 *  later. What founding costs and does, and what declining keeps, are the rules package's, handed in as `found` and
 *  `decline`.
 *
 * Its value is the offer's id (`OfferId`), as a `FoundPantheon`'s is, and `offer` that id too, which a client sends
 *  back to answer it. The offer itself is `offered()`.
 */
class PantheonOffered extends MandatoryPlayerAction_1.default {
    constructor(player, offer, found, decline) {
        super(player, new OfferId_1.default(offer.id()));
        this._offer = offer;
        this._decline = decline;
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
    cost() {
        return this._offer.cost();
    }
    /** Not now: the question is answered, and the offer stands for later. */
    decline() {
        this._decline(this.player());
    }
    /** The offer's id, as a key of its own: see `FoundPantheon#offer`. */
    offer() {
        return this._offer.id();
    }
    /** The offer it stands for, which stays in the game: its value is only the offer's id (`OfferId`). */
    offered() {
        return this._offer;
    }
}
exports.PantheonOffered = PantheonOffered;
PantheonOffered.transient = ['_found', '_decline', '_offer'];
exports.default = PantheonOffered;
//# sourceMappingURL=PantheonOffered.js.map