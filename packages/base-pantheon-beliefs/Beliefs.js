"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.SteadfastHeartsBelief = exports.SacredFlameBelief = exports.WanderingTeachersBelief = exports.HearthSpiritsBelief = void 0;
const Belief_1 = __importDefault(require("@civ-clone/core-religion/Belief"));
// Pantheon beliefs of this plugin's own, in the order they're offered. What each does is the rules package's. Each is
//  named with its kind, as a new kind that reuses names is (plugin-design decision 13.11); a save made before then names
//  it without, which loads as it (`aliases`).
/** Each of the player's cities gathers more faith. */
class HearthSpiritsBelief extends Belief_1.default {
}
exports.HearthSpiritsBelief = HearthSpiritsBelief;
HearthSpiritsBelief.aliases = ['HearthSpirits'];
/** The player's Missionaries can spread their religion once more each. */
class WanderingTeachersBelief extends Belief_1.default {
}
exports.WanderingTeachersBelief = WanderingTeachersBelief;
WanderingTeachersBelief.aliases = ['WanderingTeachers'];
/** The player's cities press their religion harder on the cities near them. */
class SacredFlameBelief extends Belief_1.default {
}
exports.SacredFlameBelief = SacredFlameBelief;
SacredFlameBelief.aliases = ['SacredFlame'];
/** Other players' religions press less hard on the player's cities. */
class SteadfastHeartsBelief extends Belief_1.default {
}
exports.SteadfastHeartsBelief = SteadfastHeartsBelief;
SteadfastHeartsBelief.aliases = ['SteadfastHearts'];
//# sourceMappingURL=Beliefs.js.map