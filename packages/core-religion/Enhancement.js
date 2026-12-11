"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.enhancements = exports.EnhancementRegistry = exports.Enhancement = void 0;
const DataObject_1 = require("@civ-clone/core-data-object/DataObject");
const EntityRegistry_1 = require("@civ-clone/core-registry/EntityRegistry");
const Extension_1 = require("@civ-clone/core-game/Extension");
/**
 * A founded religion enhanced, and on which turn: the beliefs it was enhanced with are held as any other
 *  (`HeldBelief`). Kept beside the religion, not on it, so that a save made before religions were enhanced loads as it
 *  was, with none enhanced.
 */
class Enhancement extends DataObject_1.DataObject {
    constructor(religion, turn, registry) {
        super();
        this._religion = religion;
        this._turn = turn;
        this._enhancementRegistry = registry;
        this.addKey('religion', 'turn');
    }
    registry() {
        return this._enhancementRegistry;
    }
    religion() {
        return this._religion;
    }
    turn() {
        return this._turn;
    }
}
exports.Enhancement = Enhancement;
Enhancement.transient = ['_enhancementRegistry'];
class EnhancementRegistry extends EntityRegistry_1.EntityRegistry {
    constructor() {
        super(Enhancement);
    }
    /** `religion`'s enhancement, if it has been enhanced. */
    byReligion(religion) {
        var _a;
        return ((_a = this.entries().find((enhancement) => enhancement.religion() === religion)) !== null && _a !== void 0 ? _a : null);
    }
    /** Whether `religion` has been enhanced: false for no religion. */
    isEnhanced(religion) {
        return religion !== null && this.byReligion(religion) !== null;
    }
}
exports.EnhancementRegistry = EnhancementRegistry;
/** The religions enhanced in a game, saved with it. */
exports.enhancements = (0, Extension_1.defineExtension)('core-religion:enhancements', {
    create: () => new EnhancementRegistry(),
    disposition: 'state',
    collaborator: '_enhancementRegistry',
});
exports.default = Enhancement;
//# sourceMappingURL=Enhancement.js.map