"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.heldBeliefs = exports.HeldBeliefRegistry = exports.HeldBelief = void 0;
const DataObject_1 = require("@civ-clone/core-data-object/DataObject");
const EntityRegistry_1 = require("@civ-clone/core-registry/EntityRegistry");
const Extension_1 = require("@civ-clone/core-game/Extension");
/**
 * A belief a founded religion holds, chosen when it was founded. Kept beside the religion, not on it, so that a save
 *  made before religions held beliefs loads as it was.
 */
class HeldBelief extends DataObject_1.DataObject {
    constructor(religion, belief, registry) {
        super();
        this._religion = religion;
        this._belief = belief;
        this._heldBeliefRegistry = registry;
        this.addKey('belief', 'religion');
    }
    belief() {
        return this._belief;
    }
    registry() {
        return this._heldBeliefRegistry;
    }
    religion() {
        return this._religion;
    }
}
exports.HeldBelief = HeldBelief;
HeldBelief.transient = ['_heldBeliefRegistry'];
class HeldBeliefRegistry extends EntityRegistry_1.EntityRegistry {
    constructor() {
        super(HeldBelief);
    }
    /** The beliefs `religion` holds. */
    byReligion(religion) {
        return this.entries()
            .filter((held) => held.religion() === religion)
            .map((held) => held.belief());
    }
    /** Whether any religion holds `belief`. */
    isHeld(belief) {
        return this.entries().some((held) => held.belief() === belief);
    }
    /** Whether `religion` holds `belief`: false for no religion. */
    holds(religion, belief) {
        return (religion !== null &&
            this.entries().some((held) => held.religion() === religion && held.belief() === belief));
    }
}
exports.HeldBeliefRegistry = HeldBeliefRegistry;
/** The beliefs each founded religion holds, saved with the game. */
exports.heldBeliefs = (0, Extension_1.defineExtension)('core-religion:held-beliefs', {
    create: () => new HeldBeliefRegistry(),
    disposition: 'state',
    collaborator: '_heldBeliefRegistry',
});
exports.default = HeldBelief;
//# sourceMappingURL=HeldBelief.js.map