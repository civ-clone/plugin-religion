import Belief from '@civ-clone/core-religion/Belief';
/** Each city following the religion gathers more faith. */
export declare class DevotionBelief extends Belief {
  static readonly aliases: string[];
}
/** Cities following the religion press it harder on the cities near them. */
export declare class FervourBelief extends Belief {
  static readonly aliases: string[];
}
/**
 * The religion's holy city gathers more faith for the cities following it, wherever they are. Called Pilgrimage until
 *  0.1.1, which is Civilization V's name for it.
 */
export declare class PilgrimRoadsBelief extends Belief {
  static readonly aliases: string[];
}
/** Other religions press less hard on the cities following the religion. */
export declare class SanctuaryBelief extends Belief {
  static readonly aliases: string[];
}
