"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.faithBought = exports.FaithBoughtRegistry = exports.FaithBought = void 0;
const DataObject_1 = require("@civ-clone/core-data-object/DataObject");
const EntityRegistry_1 = require("@civ-clone/core-registry/EntityRegistry");
const Extension_1 = require("@civ-clone/core-game/Extension");
/**
 * That `improvement` was bought with faith: it sells for nothing, so faith can't be turned into gold. Saved with the
 *  game, and forgotten once the improvement is destroyed, sold or not.
 */
class FaithBought extends DataObject_1.DataObject {
    constructor(improvement, registry) {
        super();
        this._faithBoughtRegistry = registry;
        this._improvement = improvement;
        this.addKey('improvement');
    }
    improvement() {
        return this._improvement;
    }
    registry() {
        return this._faithBoughtRegistry;
    }
}
exports.FaithBought = FaithBought;
FaithBought.transient = ['_faithBoughtRegistry'];
class FaithBoughtRegistry extends EntityRegistry_1.EntityRegistry {
    constructor() {
        super(FaithBought);
        // The record of each improvement: an improvement's never changes.
        this._byImprovement = this.index((bought) => bought.improvement());
    }
    /** Records that `improvement` was bought with faith. */
    add(improvement) {
        if (!this.has(improvement)) {
            this.register(new FaithBought(improvement, this));
        }
    }
    /** Forgets `improvement`, destroyed. */
    forget(improvement) {
        this.unregister(...this._byImprovement.get(improvement));
    }
    /** Whether `improvement` was bought with faith. */
    has(improvement) {
        return this._byImprovement.get(improvement).length > 0;
    }
}
exports.FaithBoughtRegistry = FaithBoughtRegistry;
exports.faithBought = (0, Extension_1.defineExtension)('religion:faith-bought', {
    create: () => new FaithBoughtRegistry(),
    disposition: 'state',
    collaborator: '_faithBoughtRegistry',
});
exports.default = FaithBought;
//# sourceMappingURL=FaithBought.js.map