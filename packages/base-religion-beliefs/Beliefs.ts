import Belief from '@civ-clone/core-religion/Belief';

// Religion beliefs of this plugin's own, in the order they're offered: each held by one religion at most, chosen when
//  it's founded. What each does is the rules package's. Each is named with its kind, as a new kind that reuses names is
//  (plugin-design decision 13.11); a save made before then names it without, which loads as it (`aliases`).

/** Each city following the religion gathers more faith. */
export class DevotionBelief extends Belief {
  static readonly aliases = ['Devotion'];
}

/** Cities following the religion press it harder on the cities near them. */
export class FervourBelief extends Belief {
  static readonly aliases = ['Fervour'];
}

/**
 * The religion's holy city gathers more faith for the cities following it, wherever they are. Called Pilgrimage until
 *  0.1.1, which is Civilization V's name for it.
 */
export class PilgrimRoadsBelief extends Belief {
  static readonly aliases = ['Pilgrimage'];
}

/** Other religions press less hard on the cities following the religion. */
export class SanctuaryBelief extends Belief {
  static readonly aliases = ['Sanctuary'];
}
