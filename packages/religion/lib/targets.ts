import City from '@civ-clone/core-city/City';
import { CityRegistry } from '@civ-clone/core-city/CityRegistry';
import FoundedReligion from '@civ-clone/core-religion/FoundedReligion';
import { LandMassRegistry } from '@civ-clone/core-world/LandMassRegistry';
import Player from '@civ-clone/core-player/Player';
import ReligionState from './state';
import Tile from '@civ-clone/core-world/Tile';

/**
 * The cities a Missionary standing on `tile` could walk to and spread `religion` in, nearest first: those standing on
 *  its own land that `player` would have it spread to (`worthSpreading`). A city across the sea is left out, as finding no path to it would search the
 *  whole of the land first.
 */
export const missionaryTargets = (
  tile: Tile,
  religion: FoundedReligion,
  cities: CityRegistry,
  landMasses: LandMassRegistry,
  state: ReligionState,
  player: Player
): City[] => {
  const land = landMasses.getByTile(tile);

  if (land === null) {
    return [];
  }

  return cities
    .entries()
    .filter(
      (city: City): boolean =>
        !city.destroyed() &&
        landMasses.getByTile(city.tile()) === land &&
        state.worthSpreading(player, religion, city)
    )
    .sort((a, b) => a.tile().distanceFrom(tile) - b.tile().distanceFrom(tile));
};

export default missionaryTargets;
