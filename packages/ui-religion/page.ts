/// <reference path="./images.d.ts" />
import { GameScope } from '@civ-clone/ui-platform/lib/registry';
import {
  PlayerStat,
  playerStats,
  yieldStatPill,
} from '@civ-clone/ui-hud/components/PlayerDetails';
import FoundPantheonAction, { beliefName } from './FoundPantheonAction';
import EnhanceReligionAction from './EnhanceReligionAction';
import FoundReligionAction from './FoundReligionAction';
import ReligionReport from './ReligionReport';
import { registerReport } from '@civ-clone/ui-reports/components/reports';
import { improvementLooks } from '@civ-clone/ui-map/lib/improvementLooks';
import { landmarkLooks } from '@civ-clone/ui-map/lib/landmarkLooks';
import { cityPlateBadges } from '@civ-clone/ui-map/lib/cityPlateBadges';
import cityReligionSection from './CityReligion';
import religionBadge from './religionBadge';
import { unitReligionMark, unitReligionRow } from './unitReligion';
import { religionSprites } from './religionIcons';
import { citySections } from '@civ-clone/ui-city/components/lib/citySections';
import drawFaith, { FAITH_DRAWING_VERSION } from './drawFaith';
import faith from './art/faith.png';
import greatProphet from './art/greatprophet.png';
import holySite from './art/holysite.png';
import hexGreatProphet from './art/hex/greatprophet.png';
import hexHolySite from './art/hex/holysite.png';
import hexInquisitor from './art/hex/inquisitor.png';
import hexMissionary from './art/hex/missionary.png';
import isoGreatProphet from './art/iso/greatprophet.png';
import isoHolySite from './art/iso/holysite.png';
import isoInquisitor from './art/iso/inquisitor.png';
import isoMissionary from './art/iso/missionary.png';
import inquisitor from './art/inquisitor.png';
import missionary from './art/missionary.png';
import civ1Faith from './art/civ1/faith.png';
import civ1GreatProphet from './art/civ1/greatprophet.png';
import civ1HolySite from './art/civ1/holysite.png';
import civ1Inquisitor from './art/civ1/inquisitor.png';
import civ1Missionary from './art/civ1/missionary.png';
import civ2Faith from './art/civ2/faith.png';
import civ2FaithScreen from './art/civ2/faith-screen.png';
import civ2GreatProphet from './art/civ2/greatprophet.png';
import civ2HolySite from './art/civ2/holysite.png';
import civ2Inquisitor from './art/civ2/inquisitor.png';
import civ2Missionary from './art/civ2/missionary.png';
import civ3GreatProphet from './art/civ3/greatprophet.png';
import civ3HolySite from './art/civ3/holysite.png';
import civ3Inquisitor from './art/civ3/inquisitor.png';
import civ3Missionary from './art/civ3/missionary.png';
import borobudur from './art/wonders/borobudur.png';
import gatheringHall from './art/buildings/gatheringhall.png';
import greatMosqueOfDjenne from './art/wonders/greatmosqueofdjenne.png';
import hagiaSophia from './art/wonders/hagiasophia.png';
import shrine from './art/buildings/shrine.png';
import stonehenge from './art/wonders/stonehenge.png';
import { pluginArt } from '@civ-clone/ui-assets/lib/pluginArt';
import { registerPlayerAction } from '@civ-clone/ui-hud/components/Actions';
import { playerActions } from '@civ-clone/ui-client/lib/playerActions';
import { unitActionKeys } from '@civ-clone/ui-client/lib/unitActionKeys';
import { neighbourOrders } from '@civ-clone/ui-client/lib/unitActions';
import { unitDetailRows } from '@civ-clone/ui-client/lib/unitDetailRows';
import { unitMarks } from '@civ-clone/ui-client/lib/unitMarks';
import { unitActionIcons } from '@civ-clone/ui-assets/lib/unitActionIcon';
import { unitLooks } from '@civ-clone/ui-map/lib/unitLooks';
import i18next, { t } from 'i18next';
import religionNames from './religionNames';
import { yieldKinds } from '@civ-clone/ui-assets/lib/yieldKinds';

// The faith the player has, and what their cities make a turn after it, as the treasury's pill has its gold: the
//  yield's own pill, given the player's store (`faith`, which `base-yield-faith` sends with the player), which the
//  renderer formats as it does the gold (civ-clone/web-renderer#1981), and their pantheon in its title.
const faithPill: PlayerStat['pill'] = (context) => {
  const pill = yieldStatPill(
    'Faith',
    (player) => (player as { faith?: unknown }).faith
  )!(context);

  if (pill === null) {
    return pill;
  }

  // Their pantheon, if they have one, in its title (`pantheon`, which `religion` sends with the player).
  const pantheon = (context.player as { pantheon?: unknown }).pantheon;

  if (typeof pantheon === 'string') {
    pill.title = [
      pill.title,
      t('Faith.pantheon', { belief: beliefName(pantheon) }),
    ]
      .filter((line) => line !== '')
      .join('\n');
  }

  return pill;
};

// Each pixel-art pack's sprites, by the pack's id and the sprite's name in the pack, drawn by the scripts in `tools`,
//  each in the pack's own tile (`tools/frames.js`): the square pack's 32 by 32, the hexagonal pack's 32 by 36 and the
//  isometric pack's 64 by 32, with its units 64 by 48. The Holy Site's square is drawn over its terrain as each pack's
//  mine is.
const art: { [pack: string]: { [sprite: string]: string } } = {
  'civ1-pixelart': {
    'units/missionary': missionary,
    'units/greatprophet': greatProphet,
    'units/inquisitor': inquisitor,
    'improvements/holysite': holySite,
  },
  'hex-pixelart': {
    'units/missionary': hexMissionary,
    'units/greatprophet': hexGreatProphet,
    'units/inquisitor': hexInquisitor,
    'improvements/holysite': hexHolySite,
  },
  'iso-pixelart': {
    'units/missionary': isoMissionary,
    'units/greatprophet': isoGreatProphet,
    'units/inquisitor': isoInquisitor,
    'improvements/holysite': isoHolySite,
  },
};

// The same for Civilization's, Civilization II's and Civilization III's imported sets, drawn to stand among the player's own
//  (`tools/drawCiv1.js`, and `tools/drawCiv2.js` for the other two), each with its own faith icon: Civilization's is the interface's, which its
//  map shares; Civilization II's has one for its map, by the name that set's own yields have there, and one for its
//  screens.
const importedArt: { [pack: string]: { [sprite: string]: string } } = {
  civ1: {
    'units/missionary': civ1Missionary,
    'units/greatprophet': civ1GreatProphet,
    'units/inquisitor': civ1Inquisitor,
    'improvements/holysite': civ1HolySite,
    'city/faith': civ1Faith,
  },
  civ2: {
    'units/missionary': civ2Missionary,
    'units/greatprophet': civ2GreatProphet,
    'units/inquisitor': civ2Inquisitor,
    'improvements/holysite': civ2HolySite,
    'city/faith': civ2FaithScreen,
    'icons/small/faith': civ2Faith,
  },
  // Its faith icon is the interface's own, as it has none that size.
  civ3: {
    'units/missionary': civ3Missionary,
    'units/greatprophet': civ3GreatProphet,
    'units/inquisitor': civ3Inquisitor,
    'improvements/holysite': civ3HolySite,
    'city/faith': faith,
  },
};

// Where Civilization II's shield, in the owner's colour, goes on each of its units: in its own, the player's copy says.
const civ2Anchors = {
  'units/missionary': { shield: { x: 42, y: 12 } },
  'units/greatprophet': { shield: { x: 42, y: 17 } },
  'units/inquisitor': { shield: { x: 43, y: 12 } },
};

/**
 * Religion's page part, started in a game that has it:
 *  - Faith gets a row in the city screen, after Research, and a pill in the top bar with what the player has and what
 *    their cities make a turn;
 *  - each city that follows a religion has a badge on its plate on the map, in the religion's colour with its icon, the
 *    faith's own symbol (`tools/drawReligionIcons.js`), ringed in white for that religion's holy city, on the 2D map and
 *    the 3D one;
 *  - the city screen has a Religion section, saying what the city follows, with its icon, or that it follows none, and
 *    how many of its citizens follow each;
 *  - the Game menu's reports have a Religion report: the player's faith, pantheon and religion and what each belief
 *    does, or why they can't found one yet, and the world's religions, each with its icon;
 *  - the first time the player can found a pantheon, or a religion, it's a question in the Next Turn queue, which they
 *    must answer before the turn ends, as choosing research is: found it, or not now. After that it's a button beside
 *    End Turn while they can, as Revolution is. Each shows the beliefs to choose from;
 *  - a Missionary spreads its religion with R, or its button, in the city it stands in or one beside it, choosing
 *    which where there are more. Moving it into a city beside it asks whether to spread there, rather than doing it
 *    without a word. Its button's picture is faith's own, and its details say how many spreads it has left;
 *  - an Inquisitor removes other religions from the city it stands in, or one of its player's beside it, with R, or its
 *    button, which names them; and a Great Prophet ends a holy city its player has taken being one with X;
 *  - each Missionary, Great Prophet and Inquisitor, whoever's, has its religion's badge on the map, on its flag on the
 *    3D one, and its button and its details name it;
 *  - a Great Prophet builds a Holy Site on the square it stands on with H;
 *  - on the 3D map, a city's Shrine stands among its houses as a small temple, and a Gathering Hall as a larger one;
 *  - on the 3D map, a Holy Site is a small temple on its square;
 *  - Faith has its icon, a candle, and the Missionary, the Great Prophet, the Inquisitor and the Holy Site their sprites, in each of
 *    the pixel-art packs, square, hexagonal and isometric, and in Civilization's, Civilization II's and Civilization III's imported sets,
 *    drawn to stand among the player's own. The religions' icons are in each pixel-art pack and Civilization's
 *    imported set, which the interface draws its icons from; with any other interface art, a badge shows the religion's
 *    initial. On the 3D map, Faith's candle is drawn in code, as the map's own yields are (`drawFaith.ts`).
 * Everything is registered through `scope`, so it goes when the game is left.
 */
export default (scope: GameScope): void => {
  scope.register(yieldKinds, 'Faith', {
    icon: 'city/faith',
    order: 66,
    row: true,
    // On the 3D map, a candle drawn in its tokens' style, on the land and in every screen.
    drawn: { version: FAITH_DRAWING_VERSION, draw: drawFaith },
  });
  scope.register(citySections, 'religion', cityReligionSection);
  scope.register(cityPlateBadges, 'religion', religionBadge);
  scope.register(playerStats, 'faith', {
    order: 46,
    pill: faithPill,
  });
  registerPlayerAction(scope, 'FoundPantheon', {
    panel: 'secondary',
    component: (action, { transport }) =>
      new FoundPantheonAction(action, transport),
  });
  registerPlayerAction(scope, 'FoundReligion', {
    panel: 'secondary',
    component: (action, { transport }) =>
      new FoundReligionAction(action, transport),
  });
  // The first time the player can found each, a question in the Next Turn queue they must answer before the turn ends,
  //  after choosing research and before the cities' builds.
  registerPlayerAction(scope, 'PantheonOffered', {
    panel: 'primary',
    priority: 75,
    queue: 24,
    component: (action, { transport }) =>
      new FoundPantheonAction(action, transport),
  });
  registerPlayerAction(scope, 'ReligionOffered', {
    panel: 'primary',
    priority: 74,
    queue: 25,
    component: (action, { transport }) =>
      new FoundReligionAction(action, transport),
  });
  // Once a Great Prophet sets out to enhance its religion, a question in the Next Turn queue they must answer before the
  //  turn ends, after founding one. Asked by the player's own order, its window opens at once, rather than waiting
  //  unseen behind the Prophet that asked it.
  registerPlayerAction(scope, 'ReligionEnhancementOffered', {
    panel: 'primary',
    priority: 73,
    queue: 26,
    opensWhenRaised: true,
    component: (action, { transport }) =>
      new EnhanceReligionAction(action, transport),
  });
  // The Religion report, among the reports in the Game menu.
  registerReport(scope, 'religionReport', {
    label: 'ReligionReport.title',
    group: 'reports',
    open: ({ player, transport }) => new ReligionReport(player, transport),
  });
  // Bought from the city screen's Religion section, not from a panel.
  scope.register(playerActions, 'BuyWithFaith', { panel: 'elsewhere' });
  scope.register(unitActionKeys, 'SpreadReligion', { key: 'R' });
  // No unit can do both.
  scope.register(unitActionKeys, 'RemoveHeresy', { key: 'R' });
  scope.register(unitActionKeys, 'ExtinguishReligion', { key: 'X' });
  scope.register(unitActionKeys, 'BuildHolySite', { key: 'H' });
  scope.register(unitActionKeys, 'EnhanceReligion', { key: 'E' });
  // Spread religion is offered beside a city, as the order towards its square: its own button and key, and moving into
  //  the city asks first, rather than spreading without a word. Its picture is faith's own.
  scope.register(neighbourOrders, 'SpreadReligion', true);
  scope.register(neighbourOrders, 'RemoveHeresy', true);
  scope.register(neighbourOrders, 'ExtinguishReligion', true);
  // The religions an order names, more than one of them: "Islam and Taoism".
  i18next.services.formatter?.add('religionNames', religionNames);
  scope.register(unitActionIcons, 'SpreadReligion', () => [
    { type: 'image', path: 'city/faith', interface: true },
  ]);
  // Which religion each carries: on the map, for every player's, and among the active unit's details.
  scope.register(unitMarks, 'religion', unitReligionMark);
  scope.register(unitDetailRows, 'religion', unitReligionRow);
  // How many times a Missionary or a Great Prophet can still spread its religion (`spreads`, which `religion` sends
  //  with the unit), under its square.
  scope.register(unitDetailRows, 'religion-spreads', {
    order: 10,
    row: (unit) => {
      const spreads = (unit as { spreads?: { left?: unknown; of?: unknown } })
        .spreads;

      return spreads &&
        typeof spreads.left === 'number' &&
        typeof spreads.of === 'number'
        ? {
            label: t('Unit.spreads.label', { ns: 'unit' }),
            value: t('Unit.spreads.value', {
              ns: 'unit',
              left: spreads.left,
              of: spreads.of,
            }),
          }
        : null;
    },
  });
  // On the 3D map, the Missionary, the Great Prophet and the Inquisitor are each one figure on foot, a pack and staff in hand, as the
  //  Explorer is, where the model set has no model of its own for them; not a squad of spearmen.
  scope.register(unitLooks, 'Missionary', {
    shape: 'foot',
    era: 'ancient',
    gear: 'pack',
    squad: 1,
  });
  scope.register(unitLooks, 'GreatProphet', {
    shape: 'foot',
    era: 'ancient',
    gear: 'pack',
    squad: 1,
  });
  scope.register(unitLooks, 'Inquisitor', {
    shape: 'foot',
    era: 'ancient',
    gear: 'pack',
    squad: 1,
  });
  // On the 3D map, a Holy Site is a small temple on its square, clear of trees, which a city's houses keep off.
  scope.register(improvementLooks, 'HolySite', {
    like: 'Temple',
    scale: 1,
    clears: true,
    takes: true,
  });
  // On the 3D map, a city's Shrine stands among its houses as a small temple, as the map's own Temple does.
  scope.register(landmarkLooks, 'Shrine', { like: 'Temple', scale: 0.6 });
  // And a Gathering Hall as a larger one.
  scope.register(landmarkLooks, 'GatheringHall', {
    like: 'Temple',
    scale: 0.85,
  });
  // Each religion's icon is the interface's, which every pack shares, as Faith's is; and Civilization's imported set's,
  //  which the interface draws its icons from where it's imported.
  scope.register(pluginArt, 'religion-icons', {
    packs: ['civ1-pixelart', 'hex-pixelart', 'iso-pixelart', 'civ1'],
    sprites: religionSprites(),
  });
  // Its buildings' and Wonders' pictures in the city screen, the same in each.
  scope.register(pluginArt, 'religion-buildings', {
    packs: ['civ1-pixelart', 'hex-pixelart', 'iso-pixelart', 'civ1'],
    sprites: {
      'city-improvements/gatheringhall': gatheringHall,
      'city-improvements/shrine': shrine,
      'wonders/borobudur': borobudur,
      'wonders/greatmosqueofdjenne': greatMosqueOfDjenne,
      'wonders/hagiasophia': hagiaSophia,
      'wonders/stonehenge': stonehenge,
    },
  });
  Object.entries(art).forEach(([pack, sprites]) =>
    scope.register(
      pluginArt,
      pack === 'civ1-pixelart' ? 'religion' : `religion-${pack}`,
      {
        packs: [pack],
        // The faith icon is the interface's, which every pack shares, as the packs share their other yields'.
        sprites: { 'city/faith': faith, ...sprites },
      }
    )
  );
  scope.register(pluginArt, 'religion-civ1', {
    packs: ['civ1'],
    sprites: importedArt.civ1,
  });
  scope.register(pluginArt, 'religion-civ2', {
    packs: ['civ2'],
    sprites: importedArt.civ2,
    anchors: civ2Anchors,
  });
  scope.register(pluginArt, 'religion-civ3', {
    packs: ['civ3'],
    sprites: importedArt.civ3,
  });
};
