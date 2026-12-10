/// <reference path="./images.d.ts" />
import { GameScope } from '@civ-clone/ui-platform/lib/registry';
import {
  PlayerStat,
  playerStats,
  yieldStatPill,
} from '@civ-clone/ui-hud/components/PlayerDetails';
import FoundReligionAction from './FoundReligionAction';
import missionary from './art/missionary.png';
import { pluginArt } from '@civ-clone/ui-assets/lib/pluginArt';
import { registerPlayerAction } from '@civ-clone/ui-hud/components/Actions';
import { yieldKinds } from '@civ-clone/ui-assets/lib/yieldKinds';

// The faith the player has, and what their cities make a turn after it, as the treasury's pill has its gold: the
//  yield's own pill, given the player's store (`faith`, which `base-yield-faith` sends with the player).
const faithPill: PlayerStat['pill'] = (context) => {
  const pill = yieldStatPill('Faith')!(context),
    faith = (context.player as { faith?: unknown }).faith;

  if (pill === null || typeof faith !== 'number') {
    return pill;
  }

  const value = pill.querySelector('.value')!,
    perTurn = value.textContent ?? '';

  pill.querySelector('.detail')!.textContent = perTurn.startsWith('-')
    ? perTurn
    : `+${perTurn}`;
  value.textContent = String(faith);

  return pill;
};

/**
 * Religion's page part, started in a game that has it:
 *  - Faith gets a row in the city screen, after Research, and a pill in the top bar with what the player has and what
 *    their cities make a turn;
 *  - founding a religion is a button beside End Turn while the player can, as Revolution is;
 *  - the Missionary has its sprite on the square pixel-art map. Other packs draw it as a marker.
 * Everything is registered through `scope`, so it goes when the game is left.
 */
export default (scope: GameScope): void => {
  scope.register(yieldKinds, 'Faith', { order: 66, row: true });
  scope.register(playerStats, 'faith', {
    order: 46,
    pill: faithPill,
  });
  registerPlayerAction(scope, 'FoundReligion', {
    panel: 'secondary',
    component: (action, { transport }) =>
      new FoundReligionAction(action, transport),
  });
  scope.register(pluginArt, 'religion', {
    packs: ['civ1-pixelart'],
    sprites: { 'units/missionary': missionary },
  });
};
