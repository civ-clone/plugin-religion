"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.faithStores = exports.FaithStoreRegistry = exports.FaithStore = void 0;
const DataObject_1 = require("@civ-clone/core-data-object/DataObject");
const EntityRegistry_1 = require("@civ-clone/core-registry/EntityRegistry");
const Extension_1 = require("@civ-clone/core-game/Extension");
/** How much faith a player has. */
class FaithStore extends DataObject_1.DataObject {
    constructor(player, registry, value = 0) {
        super();
        this._faithStoreRegistry = registry;
        this._player = player;
        this._value = value;
        this.addKey('player', 'value');
    }
    add(value) {
        this._value += value;
    }
    player() {
        return this._player;
    }
    registry() {
        return this._faithStoreRegistry;
    }
    /** Takes `value` from the store, if it has that much. Returns whether it did. */
    spend(value) {
        if (value > this._value) {
            return false;
        }
        this._value -= value;
        return true;
    }
    value() {
        return this._value;
    }
}
exports.FaithStore = FaithStore;
FaithStore.transient = ['_faithStoreRegistry'];
class FaithStoreRegistry extends EntityRegistry_1.EntityRegistry {
    constructor() {
        super(FaithStore);
    }
    /** The player's store, made the first time it is asked for, so a game loaded from before has one too. */
    forPlayer(player) {
        const existing = this.entries().find((store) => store.player() === player);
        if (existing) {
            return existing;
        }
        const store = new FaithStore(player, this);
        this.register(store);
        return store;
    }
}
exports.FaithStoreRegistry = FaithStoreRegistry;
/** Each player's faith, saved with the game. */
exports.faithStores = (0, Extension_1.defineExtension)('base-yield-faith:stores', {
    create: () => new FaithStoreRegistry(),
    disposition: 'state',
    collaborator: '_faithStoreRegistry',
});
exports.default = FaithStore;
//# sourceMappingURL=FaithStore.js.map