"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ReligionEnhancementOffered = void 0;
const MandatoryPlayerAction_1 = __importDefault(require("@civ-clone/core-player/MandatoryPlayerAction"));
const OfferId_1 = __importDefault(require("./OfferId"));
/**
 * A question a religion's founder must answer before their turn ends, once a unit of theirs has set out to enhance it
 *  (`EnhanceReligion`): enhance it with the beliefs chosen (`choose`), one for each of the offer's picks, or not now
 *  (`decline`), which keeps the unit. What enhancing does, and what declining keeps, are the rules package's, handed in
 *  as `enhance` and `decline`.
 *
 * Its value is the offer's id (`OfferId`), and `offer` that id too, which a client sends back to answer it, as a
 *  `ReligionOffered`'s. The offer itself is `offered()`.
 */
class ReligionEnhancementOffered extends MandatoryPlayerAction_1.default {
    constructor(player, offer, enhance, decline) {
        super(player, new OfferId_1.default(offer.id()));
        this._offer = offer;
        this._decline = decline;
        this._enhance = enhance;
        this.addKey('beliefs', 'founderBeliefs', 'followerBeliefs', 'enhancerBeliefs', 'picks', 'religionType', 'offer');
    }
    beliefs() {
        return this._offer.beliefs();
    }
    /**
     * Enhances the religion with `beliefs`, if they fill the offer's picks: whether it was enhanced. A single belief, or
     *  null, is a list of it, or of none.
     */
    choose(beliefs) {
        const chosen = beliefs === null ? [] : Array.isArray(beliefs) ? [...beliefs] : [beliefs];
        if (!this._offer.accepts(chosen)) {
            return false;
        }
        return this._enhance(this.player(), this._offer, chosen);
    }
    /** Not now: the question is answered, and the unit is kept. */
    decline() {
        this._decline(this.player());
    }
    enhancerBeliefs() {
        return this._offer.beliefsOf('enhancer');
    }
    followerBeliefs() {
        return this._offer.beliefsOf('follower');
    }
    founderBeliefs() {
        return this._offer.beliefsOf('founder');
    }
    /** The offer's id, as a key of its own: see `FoundReligion#offer`. */
    offer() {
        return this._offer.id();
    }
    picks() {
        return this._offer.picks();
    }
    /** The founded religion it would enhance. */
    religion() {
        return this._offer.religion();
    }
    /**
     * Which religion that is, as a key of its own: a class, which a client is sent by its name, where the founded
     *  religion would be a reference to something it is never sent.
     */
    religionType() {
        return this._offer.religion().religion();
    }
    /** The offer it stands for, which stays in the game: its value is only the offer's id (`OfferId`). */
    offered() {
        return this._offer;
    }
}
exports.ReligionEnhancementOffered = ReligionEnhancementOffered;
ReligionEnhancementOffered.transient = ['_enhance', '_decline', '_offer'];
exports.default = ReligionEnhancementOffered;
//# sourceMappingURL=ReligionEnhancementOffered.js.map