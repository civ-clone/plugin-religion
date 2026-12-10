import * as Beliefs from './Beliefs';
import Game from '@civ-clone/core-game/Game';
import Pantheon from '@civ-clone/core-religion/Pantheon';
import { defaultGame } from '@civ-clone/core-game/defaultGame';
import { pantheonBeliefs } from '@civ-clone/core-religion/BeliefRegistry';

/**
 * The pantheon beliefs, in the order they're offered, in `game`: as classes a save can name, and as the game's pantheon
 *  beliefs; and the core's pantheon, which a save names too.
 */
export const register = (game: Game): void => {
  const all = Object.values(Beliefs);

  game.classes.register(...all, Pantheon);
  game.extension(pantheonBeliefs).register(...all);
};

// The plugin loader imports each package for this side effect.
register(defaultGame);

export default register;
