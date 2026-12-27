"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.missionaryTargets = void 0;
/**
 * The cities a Missionary standing on `tile` could walk to and spread `religion` in, nearest first: those standing on
 *  its own land that `player` would have it spread to (`worthSpreading`). A city across the sea is left out, as finding no path to it would search the
 *  whole of the land first.
 */
const missionaryTargets = (tile, religion, cities, landMasses, state, player) => {
    const land = landMasses.getByTile(tile);
    if (land === null) {
        return [];
    }
    return cities
        .entries()
        .filter((city) => !city.destroyed() &&
        landMasses.getByTile(city.tile()) === land &&
        state.worthSpreading(player, religion, city))
        .sort((a, b) => a.tile().distanceFrom(tile) - b.tile().distanceFrom(tile));
};
exports.missionaryTargets = missionaryTargets;
exports.default = exports.missionaryTargets;
//# sourceMappingURL=targets.js.map