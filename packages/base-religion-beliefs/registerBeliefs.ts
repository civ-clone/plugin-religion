import * as Beliefs from './Beliefs';
import Enhancement from '@civ-clone/core-religion/Enhancement';
import Game from '@civ-clone/core-game/Game';
import HeldBelief from '@civ-clone/core-religion/HeldBelief';
import { defaultGame } from '@civ-clone/core-game/defaultGame';
import { religionBeliefs } from '@civ-clone/core-religion/BeliefRegistry';

/**
 * The religion beliefs, in the order they're offered, in `game`: as classes a save can name, and as the game's religion
 *  beliefs; and the core's belief a religion holds and a religion's enhancement, which a save names too.
 */
export const register = (game: Game): void => {
  const all = Object.values(Beliefs);

  game.classes.register(...all, Enhancement, HeldBelief);
  game.extension(religionBeliefs).register(...all);
};

// The plugin loader imports each package for this side effect.
register(defaultGame);

export default register;
