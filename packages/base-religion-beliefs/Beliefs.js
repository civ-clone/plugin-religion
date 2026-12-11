"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ChosenVoiceBelief = exports.BurningZealBelief = exports.HumbleOrdersBelief = exports.LongRoadsBelief = exports.SanctuaryBelief = exports.FervourBelief = exports.DevotionBelief = exports.PilgrimRoadsBelief = void 0;
const Belief_1 = require("@civ-clone/core-religion/Belief");
// Religion beliefs of this plugin's own, in the order they're offered: each held by one religion at most. A religion is
//  founded with a founder belief, which benefits its founder, and a follower belief, which benefits each city following
//  it; and enhanced with a second follower belief and an enhancer belief, which benefits the religion as a whole. What
//  each does is the rules package's. Each is named with its kind, as a new kind that reuses names is (plugin-design
//  decision 13.11); a save made before then names it without, which loads as it (`aliases`).
// Founder beliefs.
/**
 * The religion's holy city gathers more faith for the cities following it, wherever they are. Called Pilgrimage until
 *  0.1.1, which is Civilization V's name for it.
 */
class PilgrimRoadsBelief extends Belief_1.FounderBelief {
}
exports.PilgrimRoadsBelief = PilgrimRoadsBelief;
PilgrimRoadsBelief.aliases = ['Pilgrimage'];
// Follower beliefs.
/** Each city following the religion gathers more faith. */
class DevotionBelief extends Belief_1.FollowerBelief {
}
exports.DevotionBelief = DevotionBelief;
DevotionBelief.aliases = ['Devotion'];
// Enhancer beliefs.
/** Cities following the religion press it harder on the cities near them. */
class FervourBelief extends Belief_1.EnhancerBelief {
}
exports.FervourBelief = FervourBelief;
FervourBelief.aliases = ['Fervour'];
/** Other religions press less hard on the cities following the religion. */
class SanctuaryBelief extends Belief_1.EnhancerBelief {
}
exports.SanctuaryBelief = SanctuaryBelief;
SanctuaryBelief.aliases = ['Sanctuary'];
/** Cities following the religion press it on cities farther away. */
class LongRoadsBelief extends Belief_1.EnhancerBelief {
}
exports.LongRoadsBelief = LongRoadsBelief;
/** The religion's Missionaries cost less. */
class HumbleOrdersBelief extends Belief_1.EnhancerBelief {
}
exports.HumbleOrdersBelief = HumbleOrdersBelief;
/** The religion's Missionaries press it harder. */
class BurningZealBelief extends Belief_1.EnhancerBelief {
}
exports.BurningZealBelief = BurningZealBelief;
/** The religion's Great Prophets are born sooner, and press it harder. */
class ChosenVoiceBelief extends Belief_1.EnhancerBelief {
}
exports.ChosenVoiceBelief = ChosenVoiceBelief;
//# sourceMappingURL=Beliefs.js.map