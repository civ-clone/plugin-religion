import Belief from '@civ-clone/core-religion/Belief';

// Pantheon beliefs of this plugin's own, in the order they're offered. What each does is the rules package's. Each is
//  named with its kind, as a new kind that reuses names is (plugin-design decision 13.11); a save made before then names
//  it without, which loads as it (`aliases`).

/** Each of the player's cities gathers more faith. */
export class HearthSpiritsBelief extends Belief {
  static readonly aliases = ['HearthSpirits'];
}

/** The player's Missionaries can spread their religion once more each. */
export class WanderingTeachersBelief extends Belief {
  static readonly aliases = ['WanderingTeachers'];
}

/** The player's cities press their religion harder on the cities near them. */
export class SacredFlameBelief extends Belief {
  static readonly aliases = ['SacredFlame'];
}

/** Other players' religions press less hard on the player's cities. */
export class SteadfastHeartsBelief extends Belief {
  static readonly aliases = ['SteadfastHearts'];
}
