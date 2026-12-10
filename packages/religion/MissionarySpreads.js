"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.missionarySpreads = exports.MissionarySpreadsRegistry = exports.MissionarySpreads = void 0;
const DataObject_1 = require("@civ-clone/core-data-object/DataObject");
const EntityRegistry_1 = require("@civ-clone/core-registry/EntityRegistry");
const Extension_1 = require("@civ-clone/core-game/Extension");
/** How many times a missionary has spread its religion: it is used up after as many as its player may (`ReligionState#missionarySpreads`). */
class MissionarySpreads extends DataObject_1.DataObject {
    constructor(unit, registry, used = 0) {
        super();
        this._missionarySpreadsRegistry = registry;
        this._unit = unit;
        this._used = used;
        this.addKey('unit', 'used');
    }
    registry() {
        return this._missionarySpreadsRegistry;
    }
    unit() {
        return this._unit;
    }
    use() {
        return ++this._used;
    }
    used() {
        return this._used;
    }
}
exports.MissionarySpreads = MissionarySpreads;
MissionarySpreads.transient = ['_missionarySpreadsRegistry'];
class MissionarySpreadsRegistry extends EntityRegistry_1.EntityRegistry {
    constructor() {
        super(MissionarySpreads);
    }
    forUnit(unit) {
        const existing = this.entries().find((spreads) => spreads.unit() === unit);
        if (existing) {
            return existing;
        }
        const spreads = new MissionarySpreads(unit, this);
        this.register(spreads);
        return spreads;
    }
}
exports.MissionarySpreadsRegistry = MissionarySpreadsRegistry;
exports.missionarySpreads = (0, Extension_1.defineExtension)('religion:missionary-spreads', {
    create: () => new MissionarySpreadsRegistry(),
    disposition: 'state',
    collaborator: '_missionarySpreadsRegistry',
});
exports.default = MissionarySpreads;
//# sourceMappingURL=MissionarySpreads.js.map