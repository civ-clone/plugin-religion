"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.EnhancementOffer = void 0;
const Belief_1 = require("./Belief");
const DataObject_1 = require("@civ-clone/core-data-object/DataObject");
/**
 * What a religion's founder is offered to enhance it with, by the unit that would be used up doing so: the beliefs no
 *  religion holds yet, and what it is to take of them (`picks`), which is what completes its set, as Civilization V's
 *  has a founder, two follower and an enhancer belief. It is a `ReligionEnhancementOffered`'s value, and its id names
 *  that offer, as a `FoundingOffer`'s does. Never saved.
 */
class EnhancementOffer extends DataObject_1.DataObject {
    constructor(religion, unit, beliefs, picks) {
        super();
        this._religion = religion;
        this._unit = unit;
        this._beliefs = [...beliefs];
        this._picks = [...picks];
        this.addKey('beliefs', 'picks', 'religion', 'unit');
    }
    /** Whether `chosen` fills the picks from the beliefs offered: as many of each kind as offered, if fewer. */
    accepts(chosen) {
        return (0, Belief_1.fillsPicks)(this._picks, this._beliefs, chosen);
    }
    beliefs() {
        return [...this._beliefs];
    }
    /** The beliefs offered of `kind`. */
    beliefsOf(kind) {
        return this._beliefs.filter((belief) => (0, Belief_1.kindOf)(belief) === kind);
    }
    /** The offered belief named `name`, if one is: a client names its choice by the class's name, as it's sent. */
    named(name) {
        var _a;
        return (_a = this._beliefs.find((belief) => (0, DataObject_1.typeNameOf)(belief) === name)) !== null && _a !== void 0 ? _a : null;
    }
    /** The kind of each belief to take, one each: a kind twice is two of it. */
    picks() {
        return [...this._picks];
    }
    religion() {
        return this._religion;
    }
    /** The unit enhancing it, used up when it is. */
    unit() {
        return this._unit;
    }
}
exports.EnhancementOffer = EnhancementOffer;
exports.default = EnhancementOffer;
//# sourceMappingURL=EnhancementOffer.js.map