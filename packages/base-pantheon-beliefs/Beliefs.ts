import Belief from '@civ-clone/core-religion/Belief';

// Pantheon beliefs of this plugin's own, in the order they're offered. What each does is the rules package's.

/** Each of the player's cities gathers more faith. */
export class HearthSpirits extends Belief {}

/** The player's Missionaries can spread their religion once more each. */
export class WanderingTeachers extends Belief {}

/** The player's cities press their religion harder on the cities near them. */
export class SacredFlame extends Belief {}

/** Other players' religions press less hard on the player's cities. */
export class SteadfastHearts extends Belief {}
