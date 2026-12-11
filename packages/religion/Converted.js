"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.converted = exports.ConvertedRegistry = exports.Converted = void 0;
const DataObject_1 = require("@civ-clone/core-data-object/DataObject");
const EntityRegistry_1 = require("@civ-clone/core-registry/EntityRegistry");
const Extension_1 = require("@civ-clone/core-game/Extension");
/** That `city` has followed `religion`, once: Welcome Gifts and Convert Offerings give only the first time. */
class Converted extends DataObject_1.DataObject {
    constructor(city, religion, registry) {
        super();
        this._city = city;
        this._convertedRegistry = registry;
        this._religion = religion;
        this.addKey('city', 'religion');
    }
    city() {
        return this._city;
    }
    registry() {
        return this._convertedRegistry;
    }
    religion() {
        return this._religion;
    }
}
exports.Converted = Converted;
Converted.transient = ['_convertedRegistry'];
class ConvertedRegistry extends EntityRegistry_1.EntityRegistry {
    constructor() {
        super(Converted);
    }
    /** Records that `city` follows `religion`: whether it is the first time. */
    convert(city, religion) {
        if (this.entries().some((converted) => converted.city() === city && converted.religion() === religion)) {
            return false;
        }
        this.register(new Converted(city, religion, this));
        return true;
    }
    /** Forgets `city`, destroyed. */
    forget(city) {
        this.unregister(...this.entries().filter((converted) => converted.city() === city));
    }
}
exports.ConvertedRegistry = ConvertedRegistry;
exports.converted = (0, Extension_1.defineExtension)('religion:converted', {
    create: () => new ConvertedRegistry(),
    disposition: 'state',
    collaborator: '_convertedRegistry',
});
exports.default = Converted;
//# sourceMappingURL=Converted.js.map