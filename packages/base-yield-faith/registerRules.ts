import FaithStore, { faithStores } from './FaithStore';
import City from '@civ-clone/core-city/City';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import Faith from './Faith';
import Game from '@civ-clone/core-game/Game';
import Player from '@civ-clone/core-player/Player';
import ProcessYield from '@civ-clone/core-city/Rules/ProcessYield';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
import Yield from '@civ-clone/core-yield/Yield';
import { defaultGame } from '@civ-clone/core-game/defaultGame';
import processCityYields from '@civ-clone/base-player/lib/processCityYields';

/**
 * Faith in `game`: a yield, saved and loaded, collected at each player's turn start into their store, as their food,
 *  shields and trade are. What produces it is a rules package's.
 */
export const register = (game: Game): void => {
  game.classes.register(Faith, FaithStore);

  game.rules.register(
    new TurnStart(
      'base-yield-faith:player/turn-start/process-faith',
      new Effect((player: Player): void =>
        processCityYields(player, [Faith], game.cities, game.rules)
      )
    ),
    new ProcessYield(
      'base-yield-faith:city/process-yield/faith',
      new Criterion((cityYield: Yield): boolean => cityYield instanceof Faith),
      new Effect((cityYield: Yield, city: City): void =>
        game
          .extension(faithStores)
          .forPlayer(city.player())
          .add(cityYield.value())
      )
    )
  );
};

// The plugin loader imports each package for this side effect.
register(defaultGame);

export default register;
