"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PantheonOffer = void 0;
const DataObject_1 = require("@civ-clone/core-data-object/DataObject");
/**
 * What a player is offered to found a pantheon on: the beliefs they may choose from, at a cost. It is a
 *  `FoundPantheon`'s value, and its id names that offer, as a `FoundingOffer`'s does: the rules package keeps one for as
 *  long as the beliefs and the cost stay the same. Never saved.
 */
class PantheonOffer extends DataObject_1.DataObject {
    constructor(beliefs, cost) {
        super();
        this._beliefs = [...beliefs];
        this._cost = cost;
        this.addKey('beliefs', 'cost');
    }
    beliefs() {
        return [...this._beliefs];
    }
    cost() {
        return this._cost;
    }
    /** The offered belief named `name`, if one is: a client names its choice by the class's name, as it's sent. */
    named(name) {
        var _a;
        return (_a = this._beliefs.find((belief) => (0, DataObject_1.typeNameOf)(belief) === name)) !== null && _a !== void 0 ? _a : null;
    }
}
exports.PantheonOffer = PantheonOffer;
exports.default = PantheonOffer;
//# sourceMappingURL=PantheonOffer.js.map