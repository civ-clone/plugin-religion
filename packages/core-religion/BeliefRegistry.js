"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.religionBeliefs = exports.pantheonBeliefs = exports.BeliefRegistry = void 0;
const Extension_1 = require("@civ-clone/core-game/Extension");
/** Beliefs a game offers, in the order they're offered. A package of beliefs registers its own. */
class BeliefRegistry {
    constructor() {
        this._beliefs = [];
    }
    entries() {
        return [...this._beliefs];
    }
    register(...beliefs) {
        beliefs
            .filter((belief) => !this._beliefs.includes(belief))
            .forEach((belief) => this._beliefs.push(belief));
    }
}
exports.BeliefRegistry = BeliefRegistry;
/** The beliefs a pantheon can be founded on: classes, which a save names (`Pantheon#belief`). */
exports.pantheonBeliefs = (0, Extension_1.defineExtension)('core-religion:pantheon-beliefs', {
    create: () => new BeliefRegistry(),
    disposition: 'classes',
});
/**
 * The beliefs a religion can be founded with, held by one religion each: classes, which a save names
 *  (`HeldBelief#belief`).
 */
exports.religionBeliefs = (0, Extension_1.defineExtension)('core-religion:religion-beliefs', {
    create: () => new BeliefRegistry(),
    disposition: 'classes',
});
exports.default = BeliefRegistry;
//# sourceMappingURL=BeliefRegistry.js.map