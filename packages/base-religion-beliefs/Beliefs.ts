import {
  EnhancerBelief,
  FollowerBelief,
  FounderBelief,
} from '@civ-clone/core-religion/Belief';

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
export class PilgrimRoadsBelief extends FounderBelief {
  static readonly aliases = ['Pilgrimage'];
}

/** The religion's holy city makes more gold for the cities following it, wherever they are. */
export class AlmsBowlsBelief extends FounderBelief {}

/** Each of the founder's own cities following the religion makes more gold. */
export class TempleLandsBelief extends FounderBelief {}

/** The religion's holy city makes more research for other players' cities following it. */
export class FarFlocksBelief extends FounderBelief {}

/** The religion's holy city gathers more faith. */
export class MotherShrineBelief extends FounderBelief {}

/** Each of the founder's own cities following the religion gathers more faith. */
export class HomeFiresBelief extends FounderBelief {}

/** The religion's holy city makes more research for the cities following it, wherever they are. */
export class CopyistsHallsBelief extends FounderBelief {}

/** The religion's holy city gathers more food and shields. */
export class HolyGranariesBelief extends FounderBelief {}

/** The founder's Shrines cost fewer shields. */
export class ShrineBuildersBelief extends FounderBelief {}

/** The founder is given gold each time a city first follows the religion. */
export class WelcomeGiftsBelief extends FounderBelief {}

/** The founder is given faith each time a city first follows the religion. */
export class ConvertOfferingsBelief extends FounderBelief {}

/** The founder is given research each time their Missionary spreads the religion to a city following another. */
export class ScholarsExchangeBelief extends FounderBelief {}

/** A Missionary appears in the holy city when the religion is founded. */
export class FirstMissionBelief extends FounderBelief {}

/** Unhappy citizens are content in each of the founder's cities, for the cities following the religion. */
export class CommonRitesBelief extends FounderBelief {}

// Follower beliefs.

/** Each city following the religion gathers more faith. */
export class DevotionBelief extends FollowerBelief {
  static readonly aliases = ['Devotion'];
}

/** A Shrine in a city following the religion gathers more faith. */
export class ShrineKeepersBelief extends FollowerBelief {}

/** A Shrine and a Temple in a city following the religion each gather more food. */
export class CommonTableBelief extends FollowerBelief {}

/** A city following the religion makes more shields for the citizens following it. */
export class WorkingFaithBelief extends FollowerBelief {}

/** A city following the religion gathers more faith for each Wonder in it. */
export class MarvelHymnsBelief extends FollowerBelief {}

/** A Temple in a city following the religion makes research. */
export class TempleScribesBelief extends FollowerBelief {}

/** A city following the religion gathers more food from the Ocean squares it works. */
export class FishersChapelsBelief extends FollowerBelief {}

/** A city following the religion gathers more shields from the Forest squares it works. */
export class WoodwrightsRiteBelief extends FollowerBelief {}

/** A city following the religion gathers more food from the Hills squares it works. */
export class TerracePsalmsBelief extends FollowerBelief {}

/** A city following the religion gathers more food from the Desert squares it works. */
export class WaysideWellsBelief extends FollowerBelief {}

/** A city following the religion makes research for the Mountains squares it works. */
export class MountainHermitsBelief extends FollowerBelief {}

/** A larger city following the religion gathers more food. */
export class HarvestPrayersBelief extends FollowerBelief {}

/** A city following the religion makes research for the citizens following it. */
export class CloisterScholarsBelief extends FollowerBelief {}

/** A city following the religion makes gold for the citizens following it. */
export class AlmshousesBelief extends FollowerBelief {}

/** A Cathedral in a city following the religion gathers more faith. */
export class CathedralChoirsBelief extends FollowerBelief {}

/** A Temple in a city following the religion makes shields. */
export class TempleWorkshopsBelief extends FollowerBelief {}

/** A Shrine in a city following the religion makes gold. */
export class ShrineMarketsBelief extends FollowerBelief {}

/** A large city following the religion gathers more faith. */
export class NightVigilsBelief extends FollowerBelief {}

/** A large city following the religion makes more gold. */
export class FeastDaysBelief extends FollowerBelief {}

/** A Shrine in a city following the religion makes shields. */
export class LayBrothersBelief extends FollowerBelief {}

/** A city following the religion gathers more food from the Plains squares it works. */
export class FieldBlessingsBelief extends FollowerBelief {}

// Enhancer beliefs.

/** Cities following the religion press it harder on the cities near them. */
export class FervourBelief extends EnhancerBelief {
  static readonly aliases = ['Fervour'];
}

/** Other religions press less hard on the cities following the religion. */
export class SanctuaryBelief extends EnhancerBelief {
  static readonly aliases = ['Sanctuary'];
}

/** Cities following the religion press it on cities farther away. */
export class LongRoadsBelief extends EnhancerBelief {}

/** The religion's Missionaries cost less. */
export class HumbleOrdersBelief extends EnhancerBelief {}

/** The religion's Missionaries press it harder. */
export class BurningZealBelief extends EnhancerBelief {}

/** The religion's Great Prophets are born sooner, and press it harder. */
export class ChosenVoiceBelief extends EnhancerBelief {}

/** The religion's Missionaries can spread it once more each. */
export class RetoldTalesBelief extends EnhancerBelief {}

/** The religion's Great Prophets can spread it more times each. */
export class ProphetsChorusBelief extends EnhancerBelief {}

/** The religion's pressure on the cities following it fades more slowly. */
export class DeepRootsBelief extends EnhancerBelief {}

/** The religion's holy city presses it harder on the cities near it. */
export class ShiningSeatBelief extends EnhancerBelief {}

/** Other religions' Missionaries and Great Prophets press less hard on the cities following the religion. */
export class WatchfulEldersBelief extends EnhancerBelief {}

/** A Shrine makes an unhappy citizen content in a larger city following the religion. */
export class QuietRoomsBelief extends FollowerBelief {}

/** A Temple makes one more unhappy citizen content in a larger city following the religion. */
export class GreatHallsBelief extends FollowerBelief {}

/** A small city following the religion gathers more food. */
export class HumbleHearthsBelief extends FollowerBelief {}

/** A city following the religion can buy its Temple, then its Cathedral, with faith. */
export class OpenDoorsBelief extends FollowerBelief {}

/** A city following the religion can buy a Gathering Hall with faith, which gathers faith and calms a citizen. */
export class GatheringHallsBelief extends FollowerBelief {}

/** Units defending a city following the religion are stronger. */
export class GuardianVowsBelief extends EnhancerBelief {}

/** The founder's units attacking a city following another religion are stronger. */
export class ZealousRanksBelief extends EnhancerBelief {}
