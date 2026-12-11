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
/** The religion's holy city makes more gold for the cities following it, wherever they are. */
export declare class AlmsBowlsBelief extends FounderBelief {}
/** Each of the founder's own cities following the religion makes more gold. */
export declare class TempleLandsBelief extends FounderBelief {}
/** The religion's holy city makes more research for other players' cities following it. */
export declare class FarFlocksBelief extends FounderBelief {}
/** The religion's holy city gathers more faith. */
export declare class MotherShrineBelief extends FounderBelief {}
/** Each of the founder's own cities following the religion gathers more faith. */
export declare class HomeFiresBelief extends FounderBelief {}
/** The religion's holy city makes more research for the cities following it, wherever they are. */
export declare class CopyistsHallsBelief extends FounderBelief {}
/** The religion's holy city gathers more food and shields. */
export declare class HolyGranariesBelief extends FounderBelief {}
/** The founder's Shrines cost fewer shields. */
export declare class ShrineBuildersBelief extends FounderBelief {}
/** The founder is given gold each time a city first follows the religion. */
export declare class WelcomeGiftsBelief extends FounderBelief {}
/** The founder is given faith each time a city first follows the religion. */
export declare class ConvertOfferingsBelief extends FounderBelief {}
/** The founder is given research each time their Missionary spreads the religion to a city following another. */
export declare class ScholarsExchangeBelief extends FounderBelief {}
/** A Missionary appears in the holy city when the religion is founded. */
export declare class FirstMissionBelief extends FounderBelief {}
/** Unhappy citizens are content in each of the founder's cities, for the cities following the religion. */
export declare class CommonRitesBelief extends FounderBelief {}
/** Each city following the religion gathers more faith. */
export declare class DevotionBelief extends FollowerBelief {
  static readonly aliases: string[];
}
/** A Shrine in a city following the religion gathers more faith. */
export declare class ShrineKeepersBelief extends FollowerBelief {}
/** A Shrine and a Temple in a city following the religion each gather more food. */
export declare class CommonTableBelief extends FollowerBelief {}
/** A city following the religion makes more shields for the citizens following it. */
export declare class WorkingFaithBelief extends FollowerBelief {}
/** A city following the religion gathers more faith for each Wonder in it. */
export declare class MarvelHymnsBelief extends FollowerBelief {}
/** A Temple in a city following the religion makes research. */
export declare class TempleScribesBelief extends FollowerBelief {}
/** A city following the religion gathers more food from the Ocean squares it works. */
export declare class FishersChapelsBelief extends FollowerBelief {}
/** A city following the religion gathers more shields from the Forest squares it works. */
export declare class WoodwrightsRiteBelief extends FollowerBelief {}
/** A city following the religion gathers more food from the Hills squares it works. */
export declare class TerracePsalmsBelief extends FollowerBelief {}
/** A city following the religion gathers more food from the Desert squares it works. */
export declare class WaysideWellsBelief extends FollowerBelief {}
/** A city following the religion makes research for the Mountains squares it works. */
export declare class MountainHermitsBelief extends FollowerBelief {}
/** A larger city following the religion gathers more food. */
export declare class HarvestPrayersBelief extends FollowerBelief {}
/** A city following the religion makes research for the citizens following it. */
export declare class CloisterScholarsBelief extends FollowerBelief {}
/** A city following the religion makes gold for the citizens following it. */
export declare class AlmshousesBelief extends FollowerBelief {}
/** A Cathedral in a city following the religion gathers more faith. */
export declare class CathedralChoirsBelief extends FollowerBelief {}
/** A Temple in a city following the religion makes shields. */
export declare class TempleWorkshopsBelief extends FollowerBelief {}
/** A Shrine in a city following the religion makes gold. */
export declare class ShrineMarketsBelief extends FollowerBelief {}
/** A large city following the religion gathers more faith. */
export declare class NightVigilsBelief extends FollowerBelief {}
/** A large city following the religion makes more gold. */
export declare class FeastDaysBelief extends FollowerBelief {}
/** A Shrine in a city following the religion makes shields. */
export declare class LayBrothersBelief extends FollowerBelief {}
/** A city following the religion gathers more food from the Plains squares it works. */
export declare class FieldBlessingsBelief extends FollowerBelief {}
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
/** The religion's Missionaries can spread it once more each. */
export declare class RetoldTalesBelief extends EnhancerBelief {}
/** The religion's Great Prophets can spread it more times each. */
export declare class ProphetsChorusBelief extends EnhancerBelief {}
/** The religion's pressure on the cities following it fades more slowly. */
export declare class DeepRootsBelief extends EnhancerBelief {}
/** The religion's holy city presses it harder on the cities near it. */
export declare class ShiningSeatBelief extends EnhancerBelief {}
/** Other religions' Missionaries and Great Prophets press less hard on the cities following the religion. */
export declare class WatchfulEldersBelief extends EnhancerBelief {}
/** A Shrine makes an unhappy citizen content in a larger city following the religion. */
export declare class QuietRoomsBelief extends FollowerBelief {}
/** A Temple makes one more unhappy citizen content in a larger city following the religion. */
export declare class GreatHallsBelief extends FollowerBelief {}
/** A small city following the religion gathers more food. */
export declare class HumbleHearthsBelief extends FollowerBelief {}
/** A city following the religion can buy its Temple, then its Cathedral, with faith. */
export declare class OpenDoorsBelief extends FollowerBelief {}
/** A city following the religion can buy a Gathering Hall with faith, which gathers faith and calms a citizen. */
export declare class GatheringHallsBelief extends FollowerBelief {}
/** Units defending a city following the religion are stronger. */
export declare class GuardianVowsBelief extends EnhancerBelief {}
/** The founder's units attacking a city following another religion are stronger. */
export declare class ZealousRanksBelief extends EnhancerBelief {}
