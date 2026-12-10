import * as Religions from './Religions';
import CityMajority from '@civ-clone/core-religion/CityMajority';
import CityPressure from '@civ-clone/core-religion/CityPressure';
import FoundedReligion from '@civ-clone/core-religion/FoundedReligion';
import Game from '@civ-clone/core-game/Game';
import { defaultGame } from '@civ-clone/core-game/defaultGame';
import { religions } from '@civ-clone/core-religion/ReligionRegistry';

/**
 * The religions, in the order they're offered, in `game`: as classes a save can name, and as the game's religions;
 *  and the core's saved entities, which a save names too.
 */
export const register = (game: Game): void => {
  const all = Object.values(Religions);

  game.classes.register(...all, FoundedReligion, CityPressure, CityMajority);
  game.extension(religions).register(...all);
};

// The plugin loader imports each package for this side effect.
register(defaultGame);

export default register;
