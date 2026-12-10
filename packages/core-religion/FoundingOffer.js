"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.FoundingOffer = void 0;
const DataObject_1 = require("@civ-clone/core-data-object/DataObject");
/**
 * What a player is offered to found: a religion, at a cost. It is a `FoundReligion`'s value, and its id names that
 *  offer: the rules package keeps one for as long as the religion and the cost stay the same, and makes another when
 *  either changes, so a client holding an older offer can tell that it has gone. Never saved: an offer is made again
 *  from the game's state when the player's actions are next asked for.
 */
class FoundingOffer extends DataObject_1.DataObject {
    constructor(religion, cost) {
        super();
        this._cost = cost;
        this._religion = religion;
        this.addKey('religion', 'cost');
    }
    cost() {
        return this._cost;
    }
    religion() {
        return this._religion;
    }
}
exports.FoundingOffer = FoundingOffer;
exports.default = FoundingOffer;
//# sourceMappingURL=FoundingOffer.js.map