import Effect from '@civ-clone/core-rule/Effect';
import FaithPrice from '@civ-clone/religion/Rules/FaithPrice';
import Game from '@civ-clone/core-game/Game';
import Player from '@civ-clone/core-player/Player';
import { costFactor } from '@civ-clone/civ3/difficulty/level';
import isHuman from '@civ-clone/civ3/difficulty/isHuman';

/**
 * Computer players pay in faith in `game` as they do for what their cities build (Civilization III's cost factor, of a
 *  person's 10): twice what's listed on Chieftain, what's listed on Regent, and less at each level above it. A person pays
 *  what's listed at every level.
 */
export const registerFaithPrice = (game: Game): void => {
  game.rules.register(
    new FaithPrice(
      'religion-civ3:faith-price/difficulty',
      new Effect(
        (_: number, player: Player): number =>
          costFactor(game.difficulty, isHuman(player, game.clients)) / 10
      )
    )
  );
};

export default registerFaithPrice;
