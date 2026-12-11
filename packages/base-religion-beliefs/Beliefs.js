"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.OpenDoorsBelief = exports.HumbleHearthsBelief = exports.GreatHallsBelief = exports.QuietRoomsBelief = exports.WatchfulEldersBelief = exports.ShiningSeatBelief = exports.DeepRootsBelief = exports.ProphetsChorusBelief = exports.RetoldTalesBelief = exports.ChosenVoiceBelief = exports.BurningZealBelief = exports.HumbleOrdersBelief = exports.LongRoadsBelief = exports.SanctuaryBelief = exports.FervourBelief = exports.FieldBlessingsBelief = exports.LayBrothersBelief = exports.FeastDaysBelief = exports.NightVigilsBelief = exports.ShrineMarketsBelief = exports.TempleWorkshopsBelief = exports.CathedralChoirsBelief = exports.AlmshousesBelief = exports.CloisterScholarsBelief = exports.HarvestPrayersBelief = exports.MountainHermitsBelief = exports.WaysideWellsBelief = exports.TerracePsalmsBelief = exports.WoodwrightsRiteBelief = exports.FishersChapelsBelief = exports.TempleScribesBelief = exports.MarvelHymnsBelief = exports.WorkingFaithBelief = exports.CommonTableBelief = exports.ShrineKeepersBelief = exports.DevotionBelief = exports.CommonRitesBelief = exports.FirstMissionBelief = exports.ScholarsExchangeBelief = exports.ConvertOfferingsBelief = exports.WelcomeGiftsBelief = exports.ShrineBuildersBelief = exports.HolyGranariesBelief = exports.CopyistsHallsBelief = exports.HomeFiresBelief = exports.MotherShrineBelief = exports.FarFlocksBelief = exports.TempleLandsBelief = exports.AlmsBowlsBelief = exports.PilgrimRoadsBelief = void 0;
exports.ZealousRanksBelief = exports.GuardianVowsBelief = exports.GatheringHallsBelief = void 0;
const Belief_1 = require("@civ-clone/core-religion/Belief");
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
class PilgrimRoadsBelief extends Belief_1.FounderBelief {
}
exports.PilgrimRoadsBelief = PilgrimRoadsBelief;
PilgrimRoadsBelief.aliases = ['Pilgrimage'];
/** The religion's holy city makes more gold for the cities following it, wherever they are. */
class AlmsBowlsBelief extends Belief_1.FounderBelief {
}
exports.AlmsBowlsBelief = AlmsBowlsBelief;
/** Each of the founder's own cities following the religion makes more gold. */
class TempleLandsBelief extends Belief_1.FounderBelief {
}
exports.TempleLandsBelief = TempleLandsBelief;
/** The religion's holy city makes more research for other players' cities following it. */
class FarFlocksBelief extends Belief_1.FounderBelief {
}
exports.FarFlocksBelief = FarFlocksBelief;
/** The religion's holy city gathers more faith. */
class MotherShrineBelief extends Belief_1.FounderBelief {
}
exports.MotherShrineBelief = MotherShrineBelief;
/** Each of the founder's own cities following the religion gathers more faith. */
class HomeFiresBelief extends Belief_1.FounderBelief {
}
exports.HomeFiresBelief = HomeFiresBelief;
/** The religion's holy city makes more research for the cities following it, wherever they are. */
class CopyistsHallsBelief extends Belief_1.FounderBelief {
}
exports.CopyistsHallsBelief = CopyistsHallsBelief;
/** The religion's holy city gathers more food and shields. */
class HolyGranariesBelief extends Belief_1.FounderBelief {
}
exports.HolyGranariesBelief = HolyGranariesBelief;
/** The founder's Shrines cost fewer shields. */
class ShrineBuildersBelief extends Belief_1.FounderBelief {
}
exports.ShrineBuildersBelief = ShrineBuildersBelief;
/** The founder is given gold each time a city first follows the religion. */
class WelcomeGiftsBelief extends Belief_1.FounderBelief {
}
exports.WelcomeGiftsBelief = WelcomeGiftsBelief;
/** The founder is given faith each time a city first follows the religion. */
class ConvertOfferingsBelief extends Belief_1.FounderBelief {
}
exports.ConvertOfferingsBelief = ConvertOfferingsBelief;
/** The founder is given research each time their Missionary spreads the religion to a city following another. */
class ScholarsExchangeBelief extends Belief_1.FounderBelief {
}
exports.ScholarsExchangeBelief = ScholarsExchangeBelief;
/** A Missionary appears in the holy city when the religion is founded. */
class FirstMissionBelief extends Belief_1.FounderBelief {
}
exports.FirstMissionBelief = FirstMissionBelief;
/** Unhappy citizens are content in each of the founder's cities, for the cities following the religion. */
class CommonRitesBelief extends Belief_1.FounderBelief {
}
exports.CommonRitesBelief = CommonRitesBelief;
// Follower beliefs.
/** Each city following the religion gathers more faith. */
class DevotionBelief extends Belief_1.FollowerBelief {
}
exports.DevotionBelief = DevotionBelief;
DevotionBelief.aliases = ['Devotion'];
/** A Shrine in a city following the religion gathers more faith. */
class ShrineKeepersBelief extends Belief_1.FollowerBelief {
}
exports.ShrineKeepersBelief = ShrineKeepersBelief;
/** A Shrine and a Temple in a city following the religion each gather more food. */
class CommonTableBelief extends Belief_1.FollowerBelief {
}
exports.CommonTableBelief = CommonTableBelief;
/** A city following the religion makes more shields for the citizens following it. */
class WorkingFaithBelief extends Belief_1.FollowerBelief {
}
exports.WorkingFaithBelief = WorkingFaithBelief;
/** A city following the religion gathers more faith for each Wonder in it. */
class MarvelHymnsBelief extends Belief_1.FollowerBelief {
}
exports.MarvelHymnsBelief = MarvelHymnsBelief;
/** A Temple in a city following the religion makes research. */
class TempleScribesBelief extends Belief_1.FollowerBelief {
}
exports.TempleScribesBelief = TempleScribesBelief;
/** A city following the religion gathers more food from the Ocean squares it works. */
class FishersChapelsBelief extends Belief_1.FollowerBelief {
}
exports.FishersChapelsBelief = FishersChapelsBelief;
/** A city following the religion gathers more shields from the Forest squares it works. */
class WoodwrightsRiteBelief extends Belief_1.FollowerBelief {
}
exports.WoodwrightsRiteBelief = WoodwrightsRiteBelief;
/** A city following the religion gathers more food from the Hills squares it works. */
class TerracePsalmsBelief extends Belief_1.FollowerBelief {
}
exports.TerracePsalmsBelief = TerracePsalmsBelief;
/** A city following the religion gathers more food from the Desert squares it works. */
class WaysideWellsBelief extends Belief_1.FollowerBelief {
}
exports.WaysideWellsBelief = WaysideWellsBelief;
/** A city following the religion makes research for the Mountains squares it works. */
class MountainHermitsBelief extends Belief_1.FollowerBelief {
}
exports.MountainHermitsBelief = MountainHermitsBelief;
/** A larger city following the religion gathers more food. */
class HarvestPrayersBelief extends Belief_1.FollowerBelief {
}
exports.HarvestPrayersBelief = HarvestPrayersBelief;
/** A city following the religion makes research for the citizens following it. */
class CloisterScholarsBelief extends Belief_1.FollowerBelief {
}
exports.CloisterScholarsBelief = CloisterScholarsBelief;
/** A city following the religion makes gold for the citizens following it. */
class AlmshousesBelief extends Belief_1.FollowerBelief {
}
exports.AlmshousesBelief = AlmshousesBelief;
/** A Cathedral in a city following the religion gathers more faith. */
class CathedralChoirsBelief extends Belief_1.FollowerBelief {
}
exports.CathedralChoirsBelief = CathedralChoirsBelief;
/** A Temple in a city following the religion makes shields. */
class TempleWorkshopsBelief extends Belief_1.FollowerBelief {
}
exports.TempleWorkshopsBelief = TempleWorkshopsBelief;
/** A Shrine in a city following the religion makes gold. */
class ShrineMarketsBelief extends Belief_1.FollowerBelief {
}
exports.ShrineMarketsBelief = ShrineMarketsBelief;
/** A large city following the religion gathers more faith. */
class NightVigilsBelief extends Belief_1.FollowerBelief {
}
exports.NightVigilsBelief = NightVigilsBelief;
/** A large city following the religion makes more gold. */
class FeastDaysBelief extends Belief_1.FollowerBelief {
}
exports.FeastDaysBelief = FeastDaysBelief;
/** A Shrine in a city following the religion makes shields. */
class LayBrothersBelief extends Belief_1.FollowerBelief {
}
exports.LayBrothersBelief = LayBrothersBelief;
/** A city following the religion gathers more food from the Plains squares it works. */
class FieldBlessingsBelief extends Belief_1.FollowerBelief {
}
exports.FieldBlessingsBelief = FieldBlessingsBelief;
// Enhancer beliefs.
/** Cities following the religion press it harder on the cities near them. */
class FervourBelief extends Belief_1.EnhancerBelief {
}
exports.FervourBelief = FervourBelief;
FervourBelief.aliases = ['Fervour'];
/** Other religions press less hard on the cities following the religion. */
class SanctuaryBelief extends Belief_1.EnhancerBelief {
}
exports.SanctuaryBelief = SanctuaryBelief;
SanctuaryBelief.aliases = ['Sanctuary'];
/** Cities following the religion press it on cities farther away. */
class LongRoadsBelief extends Belief_1.EnhancerBelief {
}
exports.LongRoadsBelief = LongRoadsBelief;
/** The religion's Missionaries cost less. */
class HumbleOrdersBelief extends Belief_1.EnhancerBelief {
}
exports.HumbleOrdersBelief = HumbleOrdersBelief;
/** The religion's Missionaries press it harder. */
class BurningZealBelief extends Belief_1.EnhancerBelief {
}
exports.BurningZealBelief = BurningZealBelief;
/** The religion's Great Prophets are born sooner, and press it harder. */
class ChosenVoiceBelief extends Belief_1.EnhancerBelief {
}
exports.ChosenVoiceBelief = ChosenVoiceBelief;
/** The religion's Missionaries can spread it once more each. */
class RetoldTalesBelief extends Belief_1.EnhancerBelief {
}
exports.RetoldTalesBelief = RetoldTalesBelief;
/** The religion's Great Prophets can spread it more times each. */
class ProphetsChorusBelief extends Belief_1.EnhancerBelief {
}
exports.ProphetsChorusBelief = ProphetsChorusBelief;
/** The religion's pressure on the cities following it fades more slowly. */
class DeepRootsBelief extends Belief_1.EnhancerBelief {
}
exports.DeepRootsBelief = DeepRootsBelief;
/** The religion's holy city presses it harder on the cities near it. */
class ShiningSeatBelief extends Belief_1.EnhancerBelief {
}
exports.ShiningSeatBelief = ShiningSeatBelief;
/** Other religions' Missionaries and Great Prophets press less hard on the cities following the religion. */
class WatchfulEldersBelief extends Belief_1.EnhancerBelief {
}
exports.WatchfulEldersBelief = WatchfulEldersBelief;
/** A Shrine makes an unhappy citizen content in a larger city following the religion. */
class QuietRoomsBelief extends Belief_1.FollowerBelief {
}
exports.QuietRoomsBelief = QuietRoomsBelief;
/** A Temple makes one more unhappy citizen content in a larger city following the religion. */
class GreatHallsBelief extends Belief_1.FollowerBelief {
}
exports.GreatHallsBelief = GreatHallsBelief;
/** A small city following the religion gathers more food. */
class HumbleHearthsBelief extends Belief_1.FollowerBelief {
}
exports.HumbleHearthsBelief = HumbleHearthsBelief;
/** A city following the religion can buy its Temple, then its Cathedral, with faith. */
class OpenDoorsBelief extends Belief_1.FollowerBelief {
}
exports.OpenDoorsBelief = OpenDoorsBelief;
/** A city following the religion can buy a Gathering Hall with faith, which gathers faith and calms a citizen. */
class GatheringHallsBelief extends Belief_1.FollowerBelief {
}
exports.GatheringHallsBelief = GatheringHallsBelief;
/** Units defending a city following the religion are stronger. */
class GuardianVowsBelief extends Belief_1.EnhancerBelief {
}
exports.GuardianVowsBelief = GuardianVowsBelief;
/** The founder's units attacking a city following another religion are stronger. */
class ZealousRanksBelief extends Belief_1.EnhancerBelief {
}
exports.ZealousRanksBelief = ZealousRanksBelief;
//# sourceMappingURL=Beliefs.js.map