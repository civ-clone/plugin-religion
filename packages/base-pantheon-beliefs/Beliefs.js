"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.WarDrumsBelief = exports.WatchStonesBelief = exports.RiverBlessingBelief = exports.KindredFiresBelief = exports.CradleSongsBelief = exports.FirstHearthBelief = exports.CoinSpiritsBelief = exports.ElderCouncilsBelief = exports.FordShrinesBelief = exports.SpringKeepersBelief = exports.OpenFurrowsBelief = exports.DeepDelversBelief = exports.NetBlessersBelief = exports.SnowWatchersBelief = exports.MarshLanternsBelief = exports.StoneRaisersBelief = exports.SmithsFireBelief = exports.SeedMothersBelief = exports.HerdWatchersBelief = exports.HuntersMoonBelief = exports.TideCallersBelief = exports.DuneSongsBelief = exports.MountainOraclesBelief = exports.GroveKeepersBelief = exports.SteadfastHeartsBelief = exports.SacredFlameBelief = exports.WanderingTeachersBelief = exports.HearthSpiritsBelief = void 0;
const Belief_1 = __importDefault(require("@civ-clone/core-religion/Belief"));
// Pantheon beliefs of this plugin's own, in the order they're offered. What each does is the rules package's. Each is
//  named with its kind, as a new kind that reuses names is (plugin-design decision 13.11); a save made before then names
//  it without, which loads as it (`aliases`).
/** Each of the player's cities gathers more faith. */
class HearthSpiritsBelief extends Belief_1.default {
}
exports.HearthSpiritsBelief = HearthSpiritsBelief;
HearthSpiritsBelief.aliases = ['HearthSpirits'];
/** The player's Missionaries can spread their religion once more each. */
class WanderingTeachersBelief extends Belief_1.default {
}
exports.WanderingTeachersBelief = WanderingTeachersBelief;
WanderingTeachersBelief.aliases = ['WanderingTeachers'];
/** The player's cities press their religion harder on the cities near them. */
class SacredFlameBelief extends Belief_1.default {
}
exports.SacredFlameBelief = SacredFlameBelief;
SacredFlameBelief.aliases = ['SacredFlame'];
/** Other players' religions press less hard on the player's cities. */
class SteadfastHeartsBelief extends Belief_1.default {
}
exports.SteadfastHeartsBelief = SteadfastHeartsBelief;
SteadfastHeartsBelief.aliases = ['SteadfastHearts'];
/** The player's cities gather more faith from the Forest squares they work. */
class GroveKeepersBelief extends Belief_1.default {
}
exports.GroveKeepersBelief = GroveKeepersBelief;
/** The player's cities gather more faith from the Hills and Mountains squares they work. */
class MountainOraclesBelief extends Belief_1.default {
}
exports.MountainOraclesBelief = MountainOraclesBelief;
/** The player's cities gather more faith from the Desert squares they work. */
class DuneSongsBelief extends Belief_1.default {
}
exports.DuneSongsBelief = DuneSongsBelief;
/** The player's cities gather more shields from the Ocean squares they work. */
class TideCallersBelief extends Belief_1.default {
}
exports.TideCallersBelief = TideCallersBelief;
/** The player's cities gather more food from the game, furs, ivory and pheasant they work. */
class HuntersMoonBelief extends Belief_1.default {
}
exports.HuntersMoonBelief = HuntersMoonBelief;
/** The player's cities gather more faith from the horses and buffalo they work. */
class HerdWatchersBelief extends Belief_1.default {
}
exports.HerdWatchersBelief = HerdWatchersBelief;
/** The player's cities gather more food from their own squares. */
class SeedMothersBelief extends Belief_1.default {
}
exports.SeedMothersBelief = SeedMothersBelief;
/** The player's larger cities make more shields. */
class SmithsFireBelief extends Belief_1.default {
}
exports.SmithsFireBelief = SmithsFireBelief;
/** The player's cities make more shields while building a Wonder. */
class StoneRaisersBelief extends Belief_1.default {
}
exports.StoneRaisersBelief = StoneRaisersBelief;
/** The player's cities gather more faith from the Swamp and Jungle squares they work. */
class MarshLanternsBelief extends Belief_1.default {
}
exports.MarshLanternsBelief = MarshLanternsBelief;
/** The player's cities gather more faith from the Tundra, Arctic and Glacier squares they work. */
class SnowWatchersBelief extends Belief_1.default {
}
exports.SnowWatchersBelief = SnowWatchersBelief;
/** The player's cities gather more food from the fish and whales they work. */
class NetBlessersBelief extends Belief_1.default {
}
exports.NetBlessersBelief = NetBlessersBelief;
/** The player's cities gather more shields from the coal and iron they work. */
class DeepDelversBelief extends Belief_1.default {
}
exports.DeepDelversBelief = DeepDelversBelief;
/** The player's cities gather more faith from the Plains squares they work. */
class OpenFurrowsBelief extends Belief_1.default {
}
exports.OpenFurrowsBelief = OpenFurrowsBelief;
/** The player's cities gather more faith from the oases they work. */
class SpringKeepersBelief extends Belief_1.default {
}
exports.SpringKeepersBelief = SpringKeepersBelief;
/** The player's cities gather more faith from the river squares they work. */
class FordShrinesBelief extends Belief_1.default {
}
exports.FordShrinesBelief = FordShrinesBelief;
/** The player's larger cities make more research. */
class ElderCouncilsBelief extends Belief_1.default {
}
exports.ElderCouncilsBelief = ElderCouncilsBelief;
/** The player's larger cities make more gold. */
class CoinSpiritsBelief extends Belief_1.default {
}
exports.CoinSpiritsBelief = CoinSpiritsBelief;
/** The player's oldest city gathers more faith. */
class FirstHearthBelief extends Belief_1.default {
}
exports.FirstHearthBelief = FirstHearthBelief;
/** The player's smaller cities gather more food. */
class CradleSongsBelief extends Belief_1.default {
}
exports.CradleSongsBelief = CradleSongsBelief;
/** An unhappy citizen is content in each of the player's larger cities. */
class KindredFiresBelief extends Belief_1.default {
}
exports.KindredFiresBelief = KindredFiresBelief;
/** An unhappy citizen is content in each of the player's cities working a river. */
class RiverBlessingBelief extends Belief_1.default {
}
exports.RiverBlessingBelief = RiverBlessingBelief;
/** The player's units defending their own cities are stronger. */
class WatchStonesBelief extends Belief_1.default {
}
exports.WatchStonesBelief = WatchStonesBelief;
/** The player is given faith each time one of their units wins a battle. */
class WarDrumsBelief extends Belief_1.default {
}
exports.WarDrumsBelief = WarDrumsBelief;
//# sourceMappingURL=Beliefs.js.map