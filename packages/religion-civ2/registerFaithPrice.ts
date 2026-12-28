import { levelOf, shieldRows } from '@civ-clone/civ2-difficulty/level';
import Effect from '@civ-clone/core-rule/Effect';
import FaithPrice from '@civ-clone/religion/Rules/FaithPrice';
import Game from '@civ-clone/core-game/Game';
import Player from '@civ-clone/core-player/Player';
import isHuman from '@civ-clone/civ2-difficulty/isHuman';
import lateGame from '@civ-clone/civ2-difficulty/lib/lateGame';

/**
 * Computer players pay in faith in `game` as they do for what their cities build (civ2-difficulty's `shieldRows`, of a
 *  human's 10): 150% on Chieftain, 130% on Warlord, 120% on Prince, what's listed on King, 90% on Emperor and 80% on
 *  Deity, and up to 2 of the 10 rows less above Warlord late in the game while a human leads (so 60% on
 *  Deity). A human pays what's listed at every
 *  level.
 */
export const registerFaithPrice = (game: Game): void => {
  const late = lateGame({
    cityImprovementRegistry: game.cityImprovements,
    clientRegistry: game.clients,
    gameDifficultyRegistry: game.difficulty,
    playerRegistry: game.players,
    playerResearchRegistry: game.playerResearch,
    ruleRegistry: game.rules,
    turn: game.turn,
    wonderRegistry: game.wonders,
  });

  game.rules.register(
    new FaithPrice(
      'religion-civ2:faith-price/difficulty',
      new Effect((_: number, player: Player): number =>
        isHuman(player, game.clients)
          ? 1
          : shieldRows(levelOf(game.difficulty), false, late()) /
            shieldRows(levelOf(game.difficulty), true)
      )
    )
  );
};

export default registerFaithPrice;
