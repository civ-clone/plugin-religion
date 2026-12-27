"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.unitReligions = exports.UnitReligionRegistry = exports.UnitReligion = void 0;
const DataObject_1 = require("@civ-clone/core-data-object/DataObject");
const EntityRegistry_1 = require("@civ-clone/core-registry/EntityRegistry");
const Extension_1 = require("@civ-clone/core-game/Extension");
/**
 * The religion a unit carries: what its city followed when it was made there, whoever founded that, and whoever holds
 *  the unit since (`ReligionState#religionOfUnit`).
 */
class UnitReligion extends DataObject_1.DataObject {
    constructor(unit, religion, registry) {
        super();
        this._religion = religion;
        this._unit = unit;
        this._unitReligionRegistry = registry;
        this.addKey('religion', 'unit');
    }
    registry() {
        return this._unitReligionRegistry;
    }
    religion() {
        return this._religion;
    }
    unit() {
        return this._unit;
    }
}
exports.UnitReligion = UnitReligion;
UnitReligion.transient = ['_unitReligionRegistry'];
class UnitReligionRegistry extends EntityRegistry_1.EntityRegistry {
    constructor() {
        super(UnitReligion);
    }
    /** The religion `unit` carries, if it's recorded. */
    of(unit) {
        var _a, _b;
        return ((_b = (_a = this.entries()
            .find((carried) => carried.unit() === unit)) === null || _a === void 0 ? void 0 : _a.religion()) !== null && _b !== void 0 ? _b : null);
    }
    /** `unit` carries `religion` from now on. */
    carry(unit, religion) {
        this.forget(unit);
        this.register(new UnitReligion(unit, religion, this));
    }
    forget(unit) {
        this.unregister(...this.entries().filter((carried) => carried.unit() === unit));
    }
}
exports.UnitReligionRegistry = UnitReligionRegistry;
exports.unitReligions = (0, Extension_1.defineExtension)('religion:unit-religions', {
    create: () => new UnitReligionRegistry(),
    disposition: 'state',
    collaborator: '_unitReligionRegistry',
});
exports.default = UnitReligion;
//# sourceMappingURL=UnitReligion.js.map