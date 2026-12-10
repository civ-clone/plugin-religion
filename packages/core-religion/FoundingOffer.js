"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.FoundingOffer = void 0;
const DataObject_1 = require("@civ-clone/core-data-object/DataObject");
/**
 * What a player is offered to found: a religion, at a cost, and the beliefs it may be founded with, one of which they
 *  choose (none, where a game offers no religion beliefs). It is a `FoundReligion`'s value, and its id names that
 *  offer: the rules package keeps one for as long as the religion, the cost and the beliefs stay the same, and makes
 *  another when any changes, so a client holding an older offer can tell that it has gone. Never saved: an offer is made again
 *  from the game's state when the player's actions are next asked for.
 */
class FoundingOffer extends DataObject_1.DataObject {
    constructor(religion, cost, beliefs = []) {
        super();
        this._beliefs = [...beliefs];
        this._cost = cost;
        this._religion = religion;
        this.addKey('beliefs', 'religion', 'cost');
    }
    beliefs() {
        return [...this._beliefs];
    }
    /** The offered belief named `name`, if one is: a client names its choice by the class's name, as it's sent. */
    named(name) {
        var _a;
        return (_a = this._beliefs.find((belief) => (0, DataObject_1.typeNameOf)(belief) === name)) !== null && _a !== void 0 ? _a : null;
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