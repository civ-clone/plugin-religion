import Unhappiness from '@civ-clone/base-city-yield-unhappiness/Unhappiness';
import { makeNegative } from '@civ-clone/core-yield/NegativeYield';

// The unhappy citizens a belief makes content, each its own yield, so a city's happiness can say which belief did it
//  (`City.Happiness.reason.<name>`). Each is negative unhappiness, as a set's Temple gives.

/** Kindred Fires: in its pantheon's larger cities. */
export class KindredFiresContent extends Unhappiness {}

/** River Blessing: in its pantheon's cities working a river. */
export class RiverBlessingContent extends Unhappiness {}

/** Common Rites: in the founder's cities, for the cities following the religion. */
export class CommonRitesContent extends Unhappiness {}

/** Quiet Rooms: a Shrine's, in a city following the religion. */
export class QuietRoomsContent extends Unhappiness {}

/** Great Halls: a Temple's, in a city following the religion. */
export class GreatHallsContent extends Unhappiness {}

/** A Gathering Hall's, in its city. */
export class GatheringHallContent extends Unhappiness {}

[
  GatheringHallContent,
  KindredFiresContent,
  RiverBlessingContent,
  CommonRitesContent,
  QuietRoomsContent,
  GreatHallsContent,
].forEach((YieldType) => makeNegative(YieldType));
