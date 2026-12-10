/// <reference path="./images.d.ts" />
import { GameScope } from '@civ-clone/ui-platform/lib/registry';
import {
  playerStats,
  yieldStatPill,
} from '@civ-clone/ui-hud/components/PlayerDetails';
import FoundReligionAction from './FoundReligionAction';
import missionary from './art/missionary.png';
import { pluginArt } from '@civ-clone/ui-assets/lib/pluginArt';
import { registerPlayerAction } from '@civ-clone/ui-hud/components/Actions';
import { yieldKinds } from '@civ-clone/ui-assets/lib/yieldKinds';

/**
 * Religion's page part, started in a game that has it:
 *  - Faith gets a row in the city screen, after Research, and a pill in the top bar with what the empire gathers a
 *    turn;
 *  - founding a religion is a button beside End Turn while the player can, as Revolution is;
 *  - the Missionary has its sprite on the square pixel-art map. Other packs draw it as a marker.
 * Everything is registered through `scope`, so it goes when the game is left.
 */
export default (scope: GameScope): void => {
  scope.register(yieldKinds, 'Faith', { order: 66, row: true });
  scope.register(playerStats, 'faith', {
    order: 46,
    pill: yieldStatPill('Faith'),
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
