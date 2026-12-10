"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.cityMajorities = exports.CityMajorityRegistry = exports.CityMajority = void 0;
const DataObject_1 = require("@civ-clone/core-data-object/DataObject");
const EntityRegistry_1 = require("@civ-clone/core-registry/EntityRegistry");
const Extension_1 = require("@civ-clone/core-game/Extension");
/**
 * The religion a city was last known to follow, or none: what a change is measured against, so one that comes about
 *  between looks (a city growing or shrinking) is still seen as one, when it is next looked at.
 */
class CityMajority extends DataObject_1.DataObject {
    constructor(city, religion, registry) {
        super();
        this._city = city;
        this._cityMajorityRegistry = registry;
        this._religion = religion;
        this.addKey('city', 'religion');
    }
    city() {
        return this._city;
    }
    registry() {
        return this._cityMajorityRegistry;
    }
    religion() {
        return this._religion;
    }
    set(religion) {
        this._religion = religion;
    }
}
exports.CityMajority = CityMajority;
CityMajority.transient = ['_cityMajorityRegistry'];
class CityMajorityRegistry extends EntityRegistry_1.EntityRegistry {
    constructor() {
        super(CityMajority);
    }
    /** The religion `city` was last known to follow. */
    forCity(city) {
        var _a, _b;
        return ((_b = (_a = this.entries()
            .find((majority) => majority.city() === city)) === null || _a === void 0 ? void 0 : _a.religion()) !== null && _b !== void 0 ? _b : null);
    }
    /** Records what `city` follows now, and returns what it was last known to follow. */
    record(city, religion) {
        const existing = this.entries().find((majority) => majority.city() === city);
        if (existing === undefined) {
            if (religion !== null) {
                this.register(new CityMajority(city, religion, this));
            }
            return null;
        }
        const previous = existing.religion();
        existing.set(religion);
        return previous;
    }
}
exports.CityMajorityRegistry = CityMajorityRegistry;
/** What each city was last known to follow, saved with the game. */
exports.cityMajorities = (0, Extension_1.defineExtension)('core-religion:majorities', {
    create: () => new CityMajorityRegistry(),
    disposition: 'state',
    collaborator: '_cityMajorityRegistry',
});
exports.default = CityMajority;
//# sourceMappingURL=CityMajority.js.map