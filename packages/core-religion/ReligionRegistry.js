"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.religions = exports.ReligionRegistry = void 0;
const Extension_1 = require("@civ-clone/core-game/Extension");
/** The religions a game can found, in the order they're offered. A package of religions registers its own. */
class ReligionRegistry {
    constructor() {
        this._religions = [];
    }
    entries() {
        return [...this._religions];
    }
    register(...religions) {
        religions
            .filter((religion) => !this._religions.includes(religion))
            .forEach((religion) => this._religions.push(religion));
    }
}
exports.ReligionRegistry = ReligionRegistry;
/** Each game's religions: classes, which a save names (`FoundedReligion#religion`) and `game.classes` resolves. */
exports.religions = (0, Extension_1.defineExtension)('core-religion:religions', {
    create: () => new ReligionRegistry(),
    disposition: 'classes',
});
exports.default = ReligionRegistry;
//# sourceMappingURL=ReligionRegistry.js.map