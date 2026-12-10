'use strict';
var __importDefault =
  (this && this.__importDefault) ||
  function (mod) {
    return mod && mod.__esModule ? mod : { default: mod };
  };
Object.defineProperty(exports, '__esModule', { value: true });
exports.SteadfastHearts =
  exports.SacredFlame =
  exports.WanderingTeachers =
  exports.HearthSpirits =
    void 0;
const Belief_1 = __importDefault(require('@civ-clone/core-religion/Belief'));
// Pantheon beliefs of this plugin's own, in the order they're offered. What each does is the rules package's.
/** Each of the player's cities gathers more faith. */
class HearthSpirits extends Belief_1.default {}
exports.HearthSpirits = HearthSpirits;
/** The player's Missionaries can spread their religion once more each. */
class WanderingTeachers extends Belief_1.default {}
exports.WanderingTeachers = WanderingTeachers;
/** The player's cities press their religion harder on the cities near them. */
class SacredFlame extends Belief_1.default {}
exports.SacredFlame = SacredFlame;
/** Other players' religions press less hard on the player's cities. */
class SteadfastHearts extends Belief_1.default {}
exports.SteadfastHearts = SteadfastHearts;
//# sourceMappingURL=Beliefs.js.map
