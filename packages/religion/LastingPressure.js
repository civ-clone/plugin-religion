"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.lastingPressures = exports.LastingPressureRegistry = exports.LastingPressure = void 0;
const DataObject_1 = require("@civ-clone/core-data-object/DataObject");
const EntityRegistry_1 = require("@civ-clone/core-registry/EntityRegistry");
const Extension_1 = require("@civ-clone/core-game/Extension");
/**
 * How much of a religion's pressure on a city doesn't fade (`PRESSURE_FADE`): what Missionaries and Great Prophets have
 *  spread there. A save from before this has none, so what they spread then fades as the rest does.
 */
class LastingPressure extends DataObject_1.DataObject {
    constructor(city, religion, registry, value = 0) {
        super();
        this._city = city;
        this._religion = religion;
        this._lastingPressureRegistry = registry;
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
        return this._lastingPressureRegistry;
    }
    religion() {
        return this._religion;
    }
    value() {
        return this._value;
    }
}
exports.LastingPressure = LastingPressure;
LastingPressure.transient = ['_lastingPressureRegistry'];
class LastingPressureRegistry extends EntityRegistry_1.EntityRegistry {
    constructor() {
        super(LastingPressure);
    }
    /** How much of `religion`'s pressure on `city` lasts: none, unless something has spread it there. */
    of(city, religion) {
        var _a, _b;
        return ((_b = (_a = this.entries()
            .find((lasting) => lasting.city() === city && lasting.religion() === religion)) === null || _a === void 0 ? void 0 : _a.value()) !== null && _b !== void 0 ? _b : 0);
    }
    /** Adds `value` to how much of `religion`'s pressure on `city` lasts. */
    add(city, religion, value) {
        const existing = this.entries().find((lasting) => lasting.city() === city && lasting.religion() === religion);
        if (existing) {
            existing.add(value);
            return;
        }
        this.register(new LastingPressure(city, religion, this, value));
    }
    /** Forgets what lasts in `city`: for a city that is no more. */
    forget(city) {
        this.unregister(...this.entries().filter((lasting) => lasting.city() === city));
    }
}
exports.LastingPressureRegistry = LastingPressureRegistry;
exports.lastingPressures = (0, Extension_1.defineExtension)('religion:lasting-pressure', {
    create: () => new LastingPressureRegistry(),
    disposition: 'state',
    collaborator: '_lastingPressureRegistry',
});
exports.default = LastingPressure;
//# sourceMappingURL=LastingPressure.js.map