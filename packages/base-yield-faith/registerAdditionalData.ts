import {
  AdditionalDataRegistry,
  instance as additionalDataRegistryInstance,
} from '@civ-clone/core-data-object/AdditionalDataRegistry';
import AdditionalData from '@civ-clone/core-data-object/AdditionalData';
import Game from '@civ-clone/core-game/Game';
import Player from '@civ-clone/core-player/Player';
import { defaultGame } from '@civ-clone/core-game/defaultGame';
import { faithStores } from './FaithStore';

/**
 * Each player's faith, as their data says it, for a client to show: how much faith they have, as `faith`. As the
 *  engine's own packages give their players' treasuries and governments.
 */
export const getAdditionalData = (
  game: Game = defaultGame
): AdditionalData[] => [
  new AdditionalData(Player, 'faith', (player: Player): number =>
    game.extension(faithStores).forPlayer(player).value()
  ),
];

export const register = (
  game: Game = defaultGame,
  additionalDataRegistry: AdditionalDataRegistry = additionalDataRegistryInstance
): void => additionalDataRegistry.register(...getAdditionalData(game));

// The plugin loader imports each package for this side effect.
register();

export default register;
