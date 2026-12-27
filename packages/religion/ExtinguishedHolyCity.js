"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.extinguishedHolyCities = exports.ExtinguishedHolyCityRegistry = exports.ExtinguishedHolyCity = void 0;
const DataObject_1 = require("@civ-clone/core-data-object/DataObject");
const EntityRegistry_1 = require("@civ-clone/core-registry/EntityRegistry");
const Extension_1 = require("@civ-clone/core-game/Extension");
/**
 * A religion that has no holy city any more: the city it was founded in (`FoundedReligion#holyCity`) is an ordinary one,
 *  for good, and on which turn that was. The religion carries on elsewhere.
 */
class ExtinguishedHolyCity extends DataObject_1.DataObject {
    constructor(religion, turn, registry) {
        super();
        this._religion = religion;
        this._turn = turn;
        this._extinguishedHolyCityRegistry = registry;
        this.addKey('religion', 'turn');
    }
    registry() {
        return this._extinguishedHolyCityRegistry;
    }
    religion() {
        return this._religion;
    }
    turn() {
        return this._turn;
    }
}
exports.ExtinguishedHolyCity = ExtinguishedHolyCity;
ExtinguishedHolyCity.transient = ['_extinguishedHolyCityRegistry'];
class ExtinguishedHolyCityRegistry extends EntityRegistry_1.EntityRegistry {
    constructor() {
        super(ExtinguishedHolyCity);
    }
    has(religion) {
        return this.entries().some((ended) => ended.religion() === religion);
    }
}
exports.ExtinguishedHolyCityRegistry = ExtinguishedHolyCityRegistry;
exports.extinguishedHolyCities = (0, Extension_1.defineExtension)('religion:extinguished-holy-cities', {
    create: () => new ExtinguishedHolyCityRegistry(),
    disposition: 'state',
    collaborator: '_extinguishedHolyCityRegistry',
});
exports.default = ExtinguishedHolyCity;
//# sourceMappingURL=ExtinguishedHolyCity.js.map