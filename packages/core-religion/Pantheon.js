"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.pantheons = exports.PantheonRegistry = exports.Pantheon = void 0;
const DataObject_1 = require("@civ-clone/core-data-object/DataObject");
const EntityRegistry_1 = require("@civ-clone/core-registry/EntityRegistry");
const Extension_1 = require("@civ-clone/core-game/Extension");
/** A player's pantheon: the belief they founded it on, and on which turn. A player has one at most. */
class Pantheon extends DataObject_1.DataObject {
    constructor(player, belief, turn, registry) {
        super();
        this._player = player;
        this._belief = belief;
        this._turn = turn;
        this._pantheonRegistry = registry;
        this.addKey('belief', 'player', 'turn');
    }
    belief() {
        return this._belief;
    }
    player() {
        return this._player;
    }
    registry() {
        return this._pantheonRegistry;
    }
    turn() {
        return this._turn;
    }
}
exports.Pantheon = Pantheon;
Pantheon.transient = ['_pantheonRegistry'];
class PantheonRegistry extends EntityRegistry_1.EntityRegistry {
    constructor() {
        super(Pantheon);
    }
    /** The belief `player`'s pantheon holds, if they have one. */
    beliefOf(player) {
        var _a, _b;
        return (_b = (_a = this.byPlayer(player)) === null || _a === void 0 ? void 0 : _a.belief()) !== null && _b !== void 0 ? _b : null;
    }
    byBelief(belief) {
        return this.entries().filter((pantheon) => pantheon.belief() === belief);
    }
    byPlayer(player) {
        var _a;
        return ((_a = this.entries().find((pantheon) => pantheon.player() === player)) !== null && _a !== void 0 ? _a : null);
    }
}
exports.PantheonRegistry = PantheonRegistry;
/** Each player's pantheon, saved with the game. */
exports.pantheons = (0, Extension_1.defineExtension)('core-religion:pantheons', {
    create: () => new PantheonRegistry(),
    disposition: 'state',
    collaborator: '_pantheonRegistry',
});
exports.default = Pantheon;
//# sourceMappingURL=Pantheon.js.map