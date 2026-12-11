"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.chooseBeliefs = void 0;
const Belief_1 = require("@civ-clone/core-religion/Belief");
/**
 * A choice from `offered` for `picks`, one belief each: for each pick in turn, the belief of its kind `weight` makes
 *  the most of, of those not chosen yet, the first offered of two as much. A pick of a kind with none left takes none,
 *  as a short pool is filled as far as it goes.
 */
const chooseBeliefs = (picks, offered, weight = () => 0) => picks.reduce((chosen, kind) => {
    const [best] = offered
        .filter((belief) => (0, Belief_1.kindOf)(belief) === kind && !chosen.includes(belief))
        .map((belief, index) => [
        belief,
        weight(belief),
        index,
    ])
        .sort(([, a, aIndex], [, b, bIndex]) => b - a || aIndex - bIndex);
    return best === undefined ? chosen : [...chosen, best[0]];
}, []);
exports.chooseBeliefs = chooseBeliefs;
exports.default = exports.chooseBeliefs;
//# sourceMappingURL=choosing.js.map