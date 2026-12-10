"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.majority = exports.followers = void 0;
/**
 * How a city's `size` citizens divide among the religions pressing on it, as Civilization V divides them: each
 *  religion's share of all the pressure, beside that of no religion, which is `perCitizen` for each citizen. Whole
 *  citizens, shared out by largest remainder, so they always come to the city's size. Strongest first, and only those
 *  with any.
 */
const followers = (pressures, size, perCitizen) => {
    const shares = [
        ...pressures.map((pressure) => ({
            religion: pressure.religion(),
            value: Math.max(0, pressure.value()),
        })),
        { religion: null, value: size * perCitizen },
    ], total = shares.reduce((sum, share) => sum + share.value, 0), split = shares.map((share) => {
        const exact = total === 0 ? 0 : (size * share.value) / total;
        return {
            religion: share.religion,
            followers: Math.floor(exact),
            remainder: exact - Math.floor(exact),
        };
    }), left = size - split.reduce((sum, share) => sum + share.followers, 0);
    // Ties go to no religion, which comes last, and then to the stronger.
    [...split]
        .sort((a, b) => b.remainder - a.remainder ||
        (a.religion === null ? -1 : b.religion === null ? 1 : 0))
        .slice(0, left)
        .forEach((share) => share.followers++);
    return split
        .filter((share) => share.religion !== null && share.followers > 0)
        .sort((a, b) => b.followers - a.followers)
        .map(({ religion, followers }) => ({ religion, followers }));
};
exports.followers = followers;
/**
 * The religion a city follows: the one with the most followers, if they're more than any other's and at least half
 *  the city. A city with no such religion follows none.
 */
const majority = (pressures, size, perCitizen) => {
    const [first, second] = (0, exports.followers)(pressures, size, perCitizen);
    if (first === undefined ||
        first.followers * 2 < size ||
        (second !== undefined && second.followers === first.followers)) {
        return null;
    }
    return first.religion;
};
exports.majority = majority;
exports.default = exports.followers;
//# sourceMappingURL=followers.js.map