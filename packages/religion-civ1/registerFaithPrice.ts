import Effect from '@civ-clone/core-rule/Effect';
import FaithPrice from '@civ-clone/religion/Rules/FaithPrice';
import Game from '@civ-clone/core-game/Game';
import Player from '@civ-clone/core-player/Player';
import computerRatio from '@civ-clone/civ1-difficulty/lib/computerRatio';

/**
 * Computer players pay in faith in `game` as they do for what their cities build: 160% on Chieftain down to 80% on
 *  Emperor, and less on Prince and above from AD while a human leads. A human pays what's listed at every level.
 */
export const registerFaithPrice = (game: Game): void => {
  const { ratio } = computerRatio({
    clientRegistry: game.clients,
    gameDifficultyRegistry: game.difficulty,
    playerRegistry: game.players,
    ruleRegistry: game.rules,
    turn: game.turn,
    year: game.year,
  });

  game.rules.register(
    new FaithPrice(
      'religion-civ1:faith-price/difficulty',
      new Effect((_: number, player: Player): number => ratio(player) / 10)
    )
  );
};

export default registerFaithPrice;
