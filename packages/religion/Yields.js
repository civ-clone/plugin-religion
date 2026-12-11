"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.GatheringHallContent = exports.GreatHallsContent = exports.QuietRoomsContent = exports.CommonRitesContent = exports.RiverBlessingContent = exports.KindredFiresContent = void 0;
const Unhappiness_1 = __importDefault(require("@civ-clone/base-city-yield-unhappiness/Unhappiness"));
const NegativeYield_1 = require("@civ-clone/core-yield/NegativeYield");
// The unhappy citizens a belief makes content, each its own yield, so a city's happiness can say which belief did it
//  (`City.Happiness.reason.<name>`). Each is negative unhappiness, as a set's Temple gives.
/** Kindred Fires: in its pantheon's larger cities. */
class KindredFiresContent extends Unhappiness_1.default {
}
exports.KindredFiresContent = KindredFiresContent;
/** River Blessing: in its pantheon's cities working a river. */
class RiverBlessingContent extends Unhappiness_1.default {
}
exports.RiverBlessingContent = RiverBlessingContent;
/** Common Rites: in the founder's cities, for the cities following the religion. */
class CommonRitesContent extends Unhappiness_1.default {
}
exports.CommonRitesContent = CommonRitesContent;
/** Quiet Rooms: a Shrine's, in a city following the religion. */
class QuietRoomsContent extends Unhappiness_1.default {
}
exports.QuietRoomsContent = QuietRoomsContent;
/** Great Halls: a Temple's, in a city following the religion. */
class GreatHallsContent extends Unhappiness_1.default {
}
exports.GreatHallsContent = GreatHallsContent;
/** A Gathering Hall's, in its city. */
class GatheringHallContent extends Unhappiness_1.default {
}
exports.GatheringHallContent = GatheringHallContent;
[
    GatheringHallContent,
    KindredFiresContent,
    RiverBlessingContent,
    CommonRitesContent,
    QuietRoomsContent,
    GreatHallsContent,
].forEach((YieldType) => (0, NegativeYield_1.makeNegative)(YieldType));
//# sourceMappingURL=Yields.js.map