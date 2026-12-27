"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.prophetsBorn = exports.ProphetsBornRegistry = exports.ProphetsBorn = void 0;
const DataObject_1 = require("@civ-clone/core-data-object/DataObject");
const EntityRegistry_1 = require("@civ-clone/core-registry/EntityRegistry");
const Extension_1 = require("@civ-clone/core-game/Extension");
/**
 * How many Great Prophets have been born to a player: all of them, which the names given count, and those born of their
 *  faith, which make the next dearer. A save from before this has none.
 */
class ProphetsBorn extends DataObject_1.DataObject {
    constructor(player, registry, total = 0, ofFaith = 0) {
        super();
        this._ofFaith = ofFaith;
        this._player = player;
        this._prophetsBornRegistry = registry;
        this._total = total;
        this.addKey('ofFaith', 'player', 'total');
    }
    add(ofFaith) {
        this._total++;
        if (ofFaith) {
            this._ofFaith++;
        }
    }
    ofFaith() {
        return this._ofFaith;
    }
    player() {
        return this._player;
    }
    registry() {
        return this._prophetsBornRegistry;
    }
    total() {
        return this._total;
    }
}
exports.ProphetsBorn = ProphetsBorn;
ProphetsBorn.transient = ['_prophetsBornRegistry'];
class ProphetsBornRegistry extends EntityRegistry_1.EntityRegistry {
    constructor() {
        super(ProphetsBorn);
    }
    /** Counts one more born to `player`, of their faith or not. */
    add(player, ofFaith) {
        let born = this.byPlayer(player);
        if (born === null) {
            born = new ProphetsBorn(player, this);
            this.register(born);
        }
        born.add(ofFaith);
    }
    /** How many have been born of `player`'s faith. */
    ofFaith(player) {
        var _a, _b;
        return (_b = (_a = this.byPlayer(player)) === null || _a === void 0 ? void 0 : _a.ofFaith()) !== null && _b !== void 0 ? _b : 0;
    }
    /** How many have been born to everyone. */
    total() {
        return this.entries().reduce((total, born) => total + born.total(), 0);
    }
    byPlayer(player) {
        var _a;
        return (_a = this.entries().find((born) => born.player() === player)) !== null && _a !== void 0 ? _a : null;
    }
}
exports.ProphetsBornRegistry = ProphetsBornRegistry;
exports.prophetsBorn = (0, Extension_1.defineExtension)('religion:prophets-born', {
    create: () => new ProphetsBornRegistry(),
    disposition: 'state',
    collaborator: '_prophetsBornRegistry',
});
exports.default = ProphetsBorn;
//# sourceMappingURL=ProphetsBorn.js.map