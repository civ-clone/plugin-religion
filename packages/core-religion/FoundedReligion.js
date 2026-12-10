"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.foundedReligions = exports.FoundedReligionRegistry = exports.FoundedReligion = void 0;
const DataObject_1 = require("@civ-clone/core-data-object/DataObject");
const EntityRegistry_1 = require("@civ-clone/core-registry/EntityRegistry");
const Extension_1 = require("@civ-clone/core-game/Extension");
/** A religion a player has founded: which, by whom, its holy city, and on which turn. */
class FoundedReligion extends DataObject_1.DataObject {
    constructor(religion, founder, holyCity, turn, registry) {
        super();
        this._religion = religion;
        this._founder = founder;
        this._holyCity = holyCity;
        this._turn = turn;
        this._foundedReligionRegistry = registry;
        this.addKey('founder', 'holyCity', 'religion', 'turn');
    }
    founder() {
        return this._founder;
    }
    holyCity() {
        return this._holyCity;
    }
    registry() {
        return this._foundedReligionRegistry;
    }
    religion() {
        return this._religion;
    }
    turn() {
        return this._turn;
    }
}
exports.FoundedReligion = FoundedReligion;
FoundedReligion.transient = ['_foundedReligionRegistry'];
class FoundedReligionRegistry extends EntityRegistry_1.EntityRegistry {
    constructor() {
        super(FoundedReligion);
    }
    /** The religion `player` founded, if any: a player founds one at most. */
    byFounder(player) {
        var _a;
        return ((_a = this.entries().find((founded) => founded.founder() === player)) !== null && _a !== void 0 ? _a : null);
    }
    byReligion(religion) {
        var _a;
        return ((_a = this.entries().find((founded) => founded.religion() === religion)) !== null && _a !== void 0 ? _a : null);
    }
}
exports.FoundedReligionRegistry = FoundedReligionRegistry;
/** The religions founded in a game, saved with it. */
exports.foundedReligions = (0, Extension_1.defineExtension)('core-religion:founded', {
    create: () => new FoundedReligionRegistry(),
    disposition: 'state',
    collaborator: '_foundedReligionRegistry',
});
exports.default = FoundedReligion;
//# sourceMappingURL=FoundedReligion.js.map