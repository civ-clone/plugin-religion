import {
  EnhancerBelief,
  FollowerBelief,
  FounderBelief,
} from '@civ-clone/core-religion/Belief';
/**
 * The religion's holy city gathers more faith for the cities following it, wherever they are. Called Pilgrimage until
 *  0.1.1, which is Civilization V's name for it.
 */
export declare class PilgrimRoadsBelief extends FounderBelief {
  static readonly aliases: string[];
}
/** Each city following the religion gathers more faith. */
export declare class DevotionBelief extends FollowerBelief {
  static readonly aliases: string[];
}
/** Cities following the religion press it harder on the cities near them. */
export declare class FervourBelief extends EnhancerBelief {
  static readonly aliases: string[];
}
/** Other religions press less hard on the cities following the religion. */
export declare class SanctuaryBelief extends EnhancerBelief {
  static readonly aliases: string[];
}
/** Cities following the religion press it on cities farther away. */
export declare class LongRoadsBelief extends EnhancerBelief {}
/** The religion's Missionaries cost less. */
export declare class HumbleOrdersBelief extends EnhancerBelief {}
/** The religion's Missionaries press it harder. */
export declare class BurningZealBelief extends EnhancerBelief {}
/** The religion's Great Prophets are born sooner, and press it harder. */
export declare class ChosenVoiceBelief extends EnhancerBelief {}
