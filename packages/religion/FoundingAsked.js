"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.foundingAsked = exports.FoundingAskedRegistry = exports.FoundingAsked = void 0;
const DataObject_1 = require("@civ-clone/core-data-object/DataObject");
const EntityRegistry_1 = require("@civ-clone/core-registry/EntityRegistry");
const Extension_1 = require("@civ-clone/core-game/Extension");
/**
 * That a player has been asked whether to found a pantheon or a religion, and answered: from then on it's a standing
 *  offer (`ReligionState#asked`). Saved, so a load doesn't ask again; a save from before it was has none, and each
 *  player who can still found is asked once more.
 */
class FoundingAsked extends DataObject_1.DataObject {
    constructor(player, kind, registry) {
        super();
        this._foundingAskedRegistry = registry;
        this._kind = kind;
        this._player = player;
        this.addKey('kind', 'player');
    }
    kind() {
        return this._kind;
    }
    player() {
        return this._player;
    }
    registry() {
        return this._foundingAskedRegistry;
    }
}
exports.FoundingAsked = FoundingAsked;
FoundingAsked.transient = ['_foundingAskedRegistry'];
class FoundingAskedRegistry extends EntityRegistry_1.EntityRegistry {
    constructor() {
        super(FoundingAsked);
        // Each player's records: a player's never changes.
        this._byPlayer = this.index((asked) => asked.player());
    }
    /** Whether `player` has been asked whether to found `kind`. */
    has(player, kind) {
        return this._byPlayer.get(player).some((asked) => asked.kind() === kind);
    }
    /** `player` has been asked whether to found `kind`, and answered: once only. */
    add(player, kind) {
        if (!this.has(player, kind)) {
            this.register(new FoundingAsked(player, kind, this));
        }
    }
}
exports.FoundingAskedRegistry = FoundingAskedRegistry;
exports.foundingAsked = (0, Extension_1.defineExtension)('religion:founding-asked', {
    create: () => new FoundingAskedRegistry(),
    disposition: 'state',
    collaborator: '_foundingAskedRegistry',
});
exports.default = FoundingAsked;
//# sourceMappingURL=FoundingAsked.js.map