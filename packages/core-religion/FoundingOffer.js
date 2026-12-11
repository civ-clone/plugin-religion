"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.FoundingOffer = void 0;
const DataObject_1 = require("@civ-clone/core-data-object/DataObject");
/**
 * What a player is offered to found: the religions they may choose from, at a cost, and the beliefs it may be founded
 *  with, one of which they choose too (none, where a game offers no religion beliefs). It is a `FoundReligion`'s value,
 *  and its id names that offer: the rules package keeps one for as long as the religions, the cost and the beliefs
 *  stay the same, and makes another when any changes, so a client holding an older offer can tell that it has gone.
 *  Never saved: an offer is made again from the game's state when the player's actions are next asked for.
 */
class FoundingOffer extends DataObject_1.DataObject {
    /** `religions` may be one religion, as an offer was before a player chose among them. */
    constructor(religions, cost, beliefs = []) {
        super();
        this._beliefs = [...beliefs];
        this._cost = cost;
        this._religions = Array.isArray(religions) ? [...religions] : [religions];
        this.addKey('beliefs', 'religions', 'cost');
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
    /**
     * The first religion offered, which a choice that names none founds.
     *
     * @deprecated Offers hold every religion left: see `religions`.
     */
    religion() {
        return this._religions[0];
    }
    /** The offered religion named `name`, if one is: a client names its choice by the class's name, as it's sent. */
    religionNamed(name) {
        var _a;
        return ((_a = this._religions.find((religion) => (0, DataObject_1.typeNameOf)(religion) === name)) !== null && _a !== void 0 ? _a : null);
    }
    /** The religions the player may choose from: every one not yet founded, in the order the game has them. */
    religions() {
        return [...this._religions];
    }
}
exports.FoundingOffer = FoundingOffer;
exports.default = FoundingOffer;
//# sourceMappingURL=FoundingOffer.js.map