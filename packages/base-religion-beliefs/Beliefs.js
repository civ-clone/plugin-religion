"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.SanctuaryBelief = exports.PilgrimRoadsBelief = exports.FervourBelief = exports.DevotionBelief = void 0;
const Belief_1 = __importDefault(require("@civ-clone/core-religion/Belief"));
// Religion beliefs of this plugin's own, in the order they're offered: each held by one religion at most, chosen when
//  it's founded. What each does is the rules package's. Each is named with its kind, as a new kind that reuses names is
//  (plugin-design decision 13.11); a save made before then names it without, which loads as it (`aliases`).
/** Each city following the religion gathers more faith. */
class DevotionBelief extends Belief_1.default {
}
exports.DevotionBelief = DevotionBelief;
DevotionBelief.aliases = ['Devotion'];
/** Cities following the religion press it harder on the cities near them. */
class FervourBelief extends Belief_1.default {
}
exports.FervourBelief = FervourBelief;
FervourBelief.aliases = ['Fervour'];
/**
 * The religion's holy city gathers more faith for the cities following it, wherever they are. Called Pilgrimage until
 *  0.1.1, which is Civilization V's name for it.
 */
class PilgrimRoadsBelief extends Belief_1.default {
}
exports.PilgrimRoadsBelief = PilgrimRoadsBelief;
PilgrimRoadsBelief.aliases = ['Pilgrimage'];
/** Other religions press less hard on the cities following the religion. */
class SanctuaryBelief extends Belief_1.default {
}
exports.SanctuaryBelief = SanctuaryBelief;
SanctuaryBelief.aliases = ['Sanctuary'];
//# sourceMappingURL=Beliefs.js.map