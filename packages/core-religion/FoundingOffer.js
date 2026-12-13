"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.FoundingOffer = void 0;
const DataObject_1 = require("@civ-clone/core-data-object/DataObject");
const Belief_1 = require("./Belief");
/**
 * What a player is offered to found: the religions they may choose from, at a cost, and the beliefs it may be founded
 *  with, one of each kind offered (`picks`), as Civilization V founds with a founder and a follower belief; none,
 *  where a game offers no religion beliefs, and one where they have no kind, as before beliefs had kinds. It is a `FoundReligion`'s value,
 *  and its id names that offer: the rules package keeps one for as long as the religions, the cost and the beliefs
 *  stay the same, and makes another when any changes, so a client holding an older offer can tell that it has gone.
 *  Never saved: an offer is made again from the game's state when the player's actions are next asked for.
 */
class FoundingOffer extends DataObject_1.DataObject {
    /**
     * `religions` may be one religion, as an offer was before a player chose among them, but not none: with no religion
     *  left there's nothing to found, and no offer.
     */
    constructor(religions, cost, beliefs = []) {
        super();
        this._beliefs = [...beliefs];
        this._cost = cost;
        this._religions = Array.isArray(religions) ? [...religions] : [religions];
        if (this._religions.length === 0) {
            throw new TypeError('A founding offer needs a religion to found.');
        }
        // One of each kind offered, in the order a religion takes them, then one of no kind.
        this._picks = (0, Belief_1.foundingPicks)(this._beliefs);
        this.addKey('beliefs', 'religions', 'cost', 'picks');
    }
    /** Whether `chosen` is one belief of each kind offered, each one it offers. */
    accepts(chosen) {
        return (0, Belief_1.fillsPicks)(this._picks, this._beliefs, chosen);
    }
    /** Every belief offered, of every kind. */
    beliefs() {
        return [...this._beliefs];
    }
    /** The beliefs offered of `kind`, or of none for null. */
    beliefsOf(kind) {
        return this._beliefs.filter((belief) => (0, Belief_1.kindOf)(belief) === kind);
    }
    /** The founder beliefs offered. */
    founderBeliefs() {
        return this.beliefsOf('founder');
    }
    /** The follower beliefs offered. */
    followerBeliefs() {
        return this.beliefsOf('follower');
    }
    /** The kinds of belief a religion founded now is founded with, one of each: none where no belief is offered. */
    picks() {
        return [...this._picks];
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