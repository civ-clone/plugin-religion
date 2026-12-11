"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.cityPressures = exports.CityPressureRegistry = exports.CityPressure = void 0;
const DataObject_1 = require("@civ-clone/core-data-object/DataObject");
const EntityRegistry_1 = require("@civ-clone/core-registry/EntityRegistry");
const Extension_1 = require("@civ-clone/core-game/Extension");
/**
 * How strongly a religion presses on a city: what the city's followers are worked out from (`followers`). A rules
 *  package decides what adds to it: a holy city, its neighbours, a missionary.
 */
class CityPressure extends DataObject_1.DataObject {
    constructor(city, religion, registry, value = 0) {
        super();
        this._city = city;
        this._religion = religion;
        this._cityPressureRegistry = registry;
        this._value = value;
        this.addKey('city', 'religion', 'value');
    }
    add(value) {
        this._value += value;
    }
    city() {
        return this._city;
    }
    registry() {
        return this._cityPressureRegistry;
    }
    religion() {
        return this._religion;
    }
    value() {
        return this._value;
    }
}
exports.CityPressure = CityPressure;
CityPressure.transient = ['_cityPressureRegistry'];
class CityPressureRegistry extends EntityRegistry_1.EntityRegistry {
    constructor() {
        super(CityPressure);
        // Each city's pressures: a pressure's city never changes.
        this._byCity = this.index((pressure) => pressure.city());
    }
    /** Every religion's pressure on `city`, strongest first: none for a city no religion has reached. */
    forCity(city) {
        return this._byCity.get(city).sort((a, b) => b.value() - a.value());
    }
    /** Adds `value` to `religion`'s pressure on `city`, made the first time it has any. */
    add(city, religion, value) {
        const existing = this._byCity
            .get(city)
            .find((pressure) => pressure.religion() === religion);
        if (existing) {
            existing.add(value);
            return existing;
        }
        const pressure = new CityPressure(city, religion, this, value);
        this.register(pressure);
        return pressure;
    }
    /** Forgets every religion's pressure on `city`: for a city that is no more. */
    forget(city) {
        this.forCity(city).forEach((pressure) => this.unregister(pressure));
    }
}
exports.CityPressureRegistry = CityPressureRegistry;
/** Each religion's pressure on each city, saved with the game. */
exports.cityPressures = (0, Extension_1.defineExtension)('core-religion:pressure', {
    create: () => new CityPressureRegistry(),
    disposition: 'state',
    collaborator: '_cityPressureRegistry',
});
exports.default = CityPressure;
//# sourceMappingURL=CityPressure.js.map