"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ReligionEnhancementOffered = void 0;
const MandatoryPlayerAction_1 = __importDefault(require("@civ-clone/core-player/MandatoryPlayerAction"));
/**
 * A question a religion's founder must answer before their turn ends, once a unit of theirs has set out to enhance it
 *  (`EnhanceReligion`): enhance it with the beliefs chosen (`choose`), one for each of the offer's picks, or not now
 *  (`decline`), which keeps the unit. What enhancing does, and what declining keeps, are the rules package's, handed in
 *  as `enhance` and `decline`.
 *
 * Its value is the offer, and `offer` its id, which a client sends back to answer it, as a `ReligionOffered`'s.
 */
class ReligionEnhancementOffered extends MandatoryPlayerAction_1.default {
    constructor(player, offer, enhance, decline) {
        super(player, offer);
        this._decline = decline;
        this._enhance = enhance;
        this.addKey('beliefs', 'founderBeliefs', 'followerBeliefs', 'enhancerBeliefs', 'picks', 'religion', 'offer');
    }
    beliefs() {
        return this.value().beliefs();
    }
    /**
     * Enhances the religion with `beliefs`, if they fill the offer's picks: whether it was enhanced. A single belief, or
     *  null, is a list of it, or of none.
     */
    choose(beliefs) {
        const chosen = beliefs === null ? [] : Array.isArray(beliefs) ? [...beliefs] : [beliefs];
        if (!this.value().accepts(chosen)) {
            return false;
        }
        return this._enhance(this.player(), this.value(), chosen);
    }
    /** Not now: the question is answered, and the unit is kept. */
    decline() {
        this._decline(this.player());
    }
    enhancerBeliefs() {
        return this.value().beliefsOf('enhancer');
    }
    followerBeliefs() {
        return this.value().beliefsOf('follower');
    }
    founderBeliefs() {
        return this.value().beliefsOf('founder');
    }
    /** The offer's id, as a key of its own: see `FoundReligion#offer`. */
    offer() {
        return this.value().id();
    }
    picks() {
        return this.value().picks();
    }
    /** The founded religion it would enhance, as a key of its own. */
    religion() {
        return this.value().religion();
    }
}
exports.ReligionEnhancementOffered = ReligionEnhancementOffered;
ReligionEnhancementOffered.transient = ['_enhance', '_decline'];
exports.default = ReligionEnhancementOffered;
//# sourceMappingURL=ReligionEnhancementOffered.js.map