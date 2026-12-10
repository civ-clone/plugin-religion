'use strict';
var __importDefault =
  (this && this.__importDefault) ||
  function (mod) {
    return mod && mod.__esModule ? mod : { default: mod };
  };
Object.defineProperty(exports, '__esModule', { value: true });
exports.Sanctuary =
  exports.Pilgrimage =
  exports.Fervour =
  exports.Devotion =
    void 0;
const Belief_1 = __importDefault(require('@civ-clone/core-religion/Belief'));
// Religion beliefs of this plugin's own, in the order they're offered: each held by one religion at most, chosen when
//  it's founded. What each does is the rules package's.
/** Each city following the religion gathers more faith. */
class Devotion extends Belief_1.default {}
exports.Devotion = Devotion;
/** Cities following the religion press it harder on the cities near them. */
class Fervour extends Belief_1.default {}
exports.Fervour = Fervour;
/** The religion's holy city gathers more faith for the cities following it, wherever they are. */
class Pilgrimage extends Belief_1.default {}
exports.Pilgrimage = Pilgrimage;
/** Other religions press less hard on the cities following the religion. */
class Sanctuary extends Belief_1.default {}
exports.Sanctuary = Sanctuary;
//# sourceMappingURL=Beliefs.js.map
