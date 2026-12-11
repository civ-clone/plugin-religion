"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ReligionOffered = void 0;
const MandatoryPlayerAction_1 = __importDefault(require("@civ-clone/core-player/MandatoryPlayerAction"));
const OfferId_1 = __importDefault(require("./OfferId"));
/**
 * The first time a player can found a religion, a question they must answer before their turn ends: found one (`choose`,
 *  with one of the offered religions and one of the offered beliefs of each kind, or none where none are), or not now (`decline`), after which it stands as a
 *  `FoundReligion` they can take later. What founding costs and does, and what declining keeps, are the rules
 *  package's, handed in as `found` and `decline`.
 *
 * Its value is the offer's id (`OfferId`), as a `FoundReligion`'s is, and `offer` that id too, which a client sends
 *  back to answer it. The offer itself is `offered()`.
 */
class ReligionOffered extends MandatoryPlayerAction_1.default {
    constructor(player, offer, found, decline) {
        super(player, new OfferId_1.default(offer.id()));
        this._offer = offer;
        this._decline = decline;
        this._found = found;
        this.addKey('beliefs', 'founderBeliefs', 'followerBeliefs', 'picks', 'religions', 'cost', 'offer');
    }
    beliefs() {
        return this._offer.beliefs();
    }
    /**
     * Founds `religion`, one of those offered, with `beliefs`, one of each kind offered (`picks`), or with none where none
     *  are: whether it was founded. A single belief, or null, is taken as a list of it, or of none, as a choice was made
     *  before beliefs had kinds. With no religion named, the first offered.
     */
    choose(beliefs, religion = this._offer.religion()) {
        const chosen = beliefs === null ? [] : Array.isArray(beliefs) ? [...beliefs] : [beliefs];
        if (!this._offer.religions().includes(religion) ||
            !this._offer.accepts(chosen)) {
            return false;
        }
        return this._found(this.player(), religion, chosen);
    }
    /** The founder beliefs offered, as a key of their own, for a client to show apart. */
    founderBeliefs() {
        return this._offer.founderBeliefs();
    }
    /** The follower beliefs offered, as a key of their own. */
    followerBeliefs() {
        return this._offer.followerBeliefs();
    }
    /** The kinds of belief chosen, one of each. */
    picks() {
        return this._offer.picks();
    }
    cost() {
        return this._offer.cost();
    }
    /** Not now: the question is answered, and the offer stands for later. */
    decline() {
        this._decline(this.player());
    }
    /** The offer's id, as a key of its own: see `FoundReligion#offer`. */
    offer() {
        return this._offer.id();
    }
    /**
     * The first religion offered.
     *
     * @deprecated The player chooses among every religion offered: see `religions`.
     */
    religion() {
        return this._offer.religion();
    }
    /**
     * The religions the player may choose from, as a key of its own, as `offer` is: the page can't follow the value to an
     *  offer made since it was last sent the whole player.
     */
    religions() {
        return this._offer.religions();
    }
    /** The offer it stands for, which stays in the game: its value is only the offer's id (`OfferId`). */
    offered() {
        return this._offer;
    }
}
exports.ReligionOffered = ReligionOffered;
ReligionOffered.transient = ['_found', '_decline', '_offer'];
exports.default = ReligionOffered;
//# sourceMappingURL=ReligionOffered.js.map