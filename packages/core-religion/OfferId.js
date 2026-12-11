"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.OfferId = void 0;
/**
 * What a founding, pantheon or enhancement question stands for, as its value: the id of its offer, and no more. Not a
 *  `DataObject`, so a client is sent it as it is (`{ offer }`), rather than as a reference to an offer it is never sent,
 *  and what the offer holds (a founded religion, a unit) stays in the game. A client names the question by this id
 *  (`id()`), which changes whenever the offer does, so one held since is refused.
 */
class OfferId {
    constructor(offer) {
        this.offer = offer;
    }
    id() {
        return this.offer;
    }
    /** As a client's key for the question, which changes with the offer. */
    toJSON() {
        return this.offer;
    }
}
exports.OfferId = OfferId;
exports.default = OfferId;
//# sourceMappingURL=OfferId.js.map