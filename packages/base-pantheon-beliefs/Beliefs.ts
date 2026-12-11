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

/** The player's cities gather more faith from the Forest squares they work. */
export class GroveKeepersBelief extends Belief {}

/** The player's cities gather more faith from the Hills and Mountains squares they work. */
export class MountainOraclesBelief extends Belief {}

/** The player's cities gather more faith from the Desert squares they work. */
export class DuneSongsBelief extends Belief {}

/** The player's cities gather more shields from the Ocean squares they work. */
export class TideCallersBelief extends Belief {}

/** The player's cities gather more food from the game, furs, ivory and pheasant they work. */
export class HuntersMoonBelief extends Belief {}

/** The player's cities gather more faith from the horses and buffalo they work. */
export class HerdWatchersBelief extends Belief {}

/** The player's cities gather more food from their own squares. */
export class SeedMothersBelief extends Belief {}

/** The player's larger cities make more shields. */
export class SmithsFireBelief extends Belief {}

/** The player's cities make more shields while building a Wonder. */
export class StoneRaisersBelief extends Belief {}

/** The player's cities gather more faith from the Swamp and Jungle squares they work. */
export class MarshLanternsBelief extends Belief {}

/** The player's cities gather more faith from the Tundra, Arctic and Glacier squares they work. */
export class SnowWatchersBelief extends Belief {}

/** The player's cities gather more food from the fish and whales they work. */
export class NetBlessersBelief extends Belief {}

/** The player's cities gather more shields from the coal and iron they work. */
export class DeepDelversBelief extends Belief {}

/** The player's cities gather more faith from the Plains squares they work. */
export class OpenFurrowsBelief extends Belief {}

/** The player's cities gather more faith from the oases they work. */
export class SpringKeepersBelief extends Belief {}

/** The player's cities gather more faith from the river squares they work. */
export class FordShrinesBelief extends Belief {}

/** The player's larger cities make more research. */
export class ElderCouncilsBelief extends Belief {}

/** The player's larger cities make more gold. */
export class CoinSpiritsBelief extends Belief {}

/** The player's oldest city gathers more faith. */
export class FirstHearthBelief extends Belief {}

/** The player's smaller cities gather more food. */
export class CradleSongsBelief extends Belief {}

/** An unhappy citizen is content in each of the player's larger cities. */
export class KindredFiresBelief extends Belief {}

/** An unhappy citizen is content in each of the player's cities working a river. */
export class RiverBlessingBelief extends Belief {}

/** The player's units defending their own cities are stronger. */
export class WatchStonesBelief extends Belief {}

/** The player is given faith each time one of their units wins a battle. */
export class WarDrumsBelief extends Belief {}
