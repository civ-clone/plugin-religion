"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ProphetRumoursGoodyHut = exports.FaithGoodyHut = void 0;
const Action_1 = __importDefault(require("@civ-clone/core-goody-hut/Action"));
/**
 * A hut's faith: as much as the world's next pantheon is listed at (`ReligionState#listedPantheonCost`), until the unit's player has
 *  founded a religion. Its notice is keyed by its class's name (`GoodyHut.action-performed.FaithGoodyHut`), and it is
 *  tagged as the base goody huts' outcomes are, `FaithGoodyHut` apart from base-yield-faith's yield, `Faith`.
 */
class FaithGoodyHut extends Action_1.default {
    constructor(goodyHut, unit, state, amount) {
        super(goodyHut, unit);
        this._amount = amount;
        this._state = state;
    }
    amount() {
        return this._amount;
    }
    perform() {
        this._state.store(this.unit().player()).add(this._amount);
    }
}
exports.FaithGoodyHut = FaithGoodyHut;
FaithGoodyHut.type = 'FaithGoodyHut';
FaithGoodyHut.transient = ['_state'];
/** A hut's faith once the unit's player has founded a religion, with rumours of a great prophet. */
class ProphetRumoursGoodyHut extends FaithGoodyHut {
}
exports.ProphetRumoursGoodyHut = ProphetRumoursGoodyHut;
ProphetRumoursGoodyHut.type = 'ProphetRumoursGoodyHut';
exports.default = FaithGoodyHut;
//# sourceMappingURL=GoodyHuts.js.map