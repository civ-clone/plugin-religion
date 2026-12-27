import Faith from '@civ-clone/base-yield-faith/Faith';
import BuyWithFaith from '@civ-clone/core-religion/BuyWithFaith';
import { typeNameOf } from '@civ-clone/core-data-object/DataObject';
import FoundPantheon from '@civ-clone/core-religion/FoundPantheon';
import FoundReligion from '@civ-clone/core-religion/FoundReligion';
import PantheonOffered from '@civ-clone/core-religion/PantheonOffered';
import ReligionOffered from '@civ-clone/core-religion/ReligionOffered';
import ReligionEnhancementOffered from '@civ-clone/core-religion/ReligionEnhancementOffered';
import { BeliefType, kindOf } from '@civ-clone/core-religion/Belief';
import {
  BurningZealBelief,
  CathedralChoirsBelief,
  ChosenVoiceBelief,
  CommonTableBelief,
  FirstMissionBelief,
  GatheringHallsBelief,
  GreatHallsBelief,
  HumbleOrdersBelief,
  LayBrothersBelief,
  OpenDoorsBelief,
  ProphetsChorusBelief,
  QuietRoomsBelief,
  RetoldTalesBelief,
  ScholarsExchangeBelief,
  ShrineBuildersBelief,
  ShrineKeepersBelief,
  ShrineMarketsBelief,
  TempleScribesBelief,
  TempleWorkshopsBelief,
  WatchfulEldersBelief,
} from '@civ-clone/base-religion-beliefs/Beliefs';
import { WanderingTeachersBelief } from '@civ-clone/base-pantheon-beliefs/Beliefs';
import {
  pantheonBeliefs,
  religionBeliefs,
} from '@civ-clone/core-religion/BeliefRegistry';
import GreatProphet from '@civ-clone/religion/GreatProphet';
import { HagiaSophia } from '@civ-clone/religion/Wonders';
import HolySite from '@civ-clone/religion/HolySite';
import Inquisitor from '@civ-clone/religion/Inquisitor';
import Missionary from '@civ-clone/religion/Missionary';
import Pantheon from '@civ-clone/core-religion/Pantheon';
import Religion from '@civ-clone/core-religion/Religion';
import GatheringHall from '@civ-clone/religion/GatheringHall';
import Shrine from '@civ-clone/religion/Shrine';
import {
  cityReligion,
  unitReligion,
} from '@civ-clone/religion/registerAdditionalData';
import Notification from '@civ-clone/ui-protocol/Notification';
import Player from '@civ-clone/core-player/Player';
import { ActionContext } from '@civ-clone/ui-worker-client/Client/actions/ActionContext';
import { contribute } from '@civ-clone/ui-worker-client/contributions';
import type Game from '@civ-clone/core-game/Game';
import { currentWorkerRules } from '@civ-clone/ui-worker-client/workerRules';
import { setAlsoMet, setSeenCityMeets } from '@civ-clone/religion/lib/report';
import { hasEmbassy } from '@civ-clone/base-diplomacy/lib/embassy';
import { instance as engine } from '@civ-clone/core-engine/Engine';

// A founding or an enhancing the page asked for and this refused, told to that player, rather than nothing happening:
//  a religion or a belief the offer doesn't hold, or faith they no longer have. The page is sent the player again, with what they're offered now.
//  One for an offer that has gone since the page was sent it is refused by the renderer before it gets here, as any
//  player action is that no longer stands.
const NOT_FOUNDED = 'religion:not-founded';

// What each belief's Civilopedia entry links to besides its pantheon or religion and faith: the buildings and units its
//  text names. Temples and Cathedrals are the game's own, found among what its cities can build, by their names.
const beliefLinks = new Map<BeliefType, (Function | string)[]>([
  [WanderingTeachersBelief, [Missionary]],
  [ShrineBuildersBelief, [Shrine]],
  [ScholarsExchangeBelief, [Missionary, GreatProphet]],
  [FirstMissionBelief, [Missionary]],
  [ShrineKeepersBelief, [Shrine]],
  [CommonTableBelief, [Shrine, 'Temple']],
  [TempleScribesBelief, ['Temple']],
  [CathedralChoirsBelief, ['Cathedral']],
  [TempleWorkshopsBelief, ['Temple']],
  [ShrineMarketsBelief, [Shrine]],
  [LayBrothersBelief, [Shrine]],
  [QuietRoomsBelief, [Shrine]],
  [GreatHallsBelief, ['Temple']],
  [HumbleOrdersBelief, [Missionary, Inquisitor]],
  [BurningZealBelief, [Missionary]],
  [ChosenVoiceBelief, [GreatProphet]],
  [RetoldTalesBelief, [Missionary]],
  [ProphetsChorusBelief, [GreatProphet]],
  [WatchfulEldersBelief, [Missionary, GreatProphet]],
  [OpenDoorsBelief, ['Temple', 'Cathedral']],
  [GatheringHallsBelief, [GatheringHall]],
]);

/**
 * Each belief the game offers, as a Civilopedia entry of its kind's own: `pantheonBelief`, or `founderBelief`,
 *  `followerBelief` or `enhancerBelief` for a religion's, or `religionBelief` for one of no kind, as a religion's were
 *  before beliefs had kinds. Each links to its pantheon or religion, faith, and what its text names.
 */
export const beliefEntries = (game: Game) => {
  const buildable = game.availableCityBuildItems.entries() as Function[],
    linksOf = (belief: BeliefType): Function[] =>
      (beliefLinks.get(belief) ?? []).flatMap((link) =>
        typeof link === 'function'
          ? [link]
          : buildable.filter((Item) => Item.name === link)
      );

  return [
    ...game
      .extension(pantheonBeliefs)
      .entries()
      .map((belief) => ({
        Item: belief,
        kind: 'pantheonBelief',
        links: [Pantheon, Faith, ...linksOf(belief)],
      })),
    ...game
      .extension(religionBeliefs)
      .entries()
      .map((belief) => ({
        Item: belief,
        kind: `${kindOf(belief) ?? 'religion'}Belief`,
        links: [Religion, Faith, ...linksOf(belief)],
      })),
  ];
};

// The Religion report names a founder the player has met as the renderer counts meeting: under Civ2's rules, seeing a
//  city of theirs isn't meeting them (#1067).
setSeenCityMeets(() => currentWorkerRules()?.seenCityMeets ?? true);
// And an embassy one of the rules gives (Marco Polo's Embassy) is meeting them, as it is to the renderer.
setAlsoMet((player, other, game) =>
  hasEmbassy(
    { interactionRegistry: game.interactions, ruleRegistry: game.rules },
    player,
    other
  )
);

// The names the page sends of the beliefs chosen: a list, or one name alone from a page from before beliefs had kinds;
//  null for anything else.
const namesOf = (chosen: unknown): string[] | null =>
  typeof chosen === 'string'
    ? [chosen]
    : Array.isArray(chosen) && chosen.every((name) => typeof name === 'string')
    ? (chosen as string[])
    : null;

type Refused = 'pantheon' | 'religion' | 'enhancement';

const refuse = (
  ctx: { patches: { player(): void }; player(): Player },
  kind: Refused
): false => {
  ctx.patches.player();
  engine.emit(NOT_FOUNDED, ctx.player(), kind);

  return false;
};

// Founding a religion from the page, from the standing offer or the question asked the first time, which may be
//  answered not now (`decline`) instead.
const foundReligion = async (
  ctx: ActionContext,
  action: { chosen?: unknown; decline?: unknown; religion?: unknown },
  playerAction: FoundReligion | ReligionOffered
): Promise<boolean> => {
  // Not now, which only the question can be: a standing offer just stands.
  if (action.decline === true) {
    if (playerAction instanceof ReligionOffered) {
      playerAction.decline();
      ctx.patches.player();
    }

    return false;
  }

  // The beliefs chosen, by their classes' names, where beliefs are offered: only those the offer holds. A page from
  //  before beliefs had kinds sends one, as a name alone.
  const offer = playerAction.offered(),
    names = namesOf(action.chosen),
    chosen = names?.map((name) => offer.named(name)) ?? null,
    // And the religion, by its class's name: only one the offer holds. A page from before players chose sends none,
    //  and founds the first, as it said it would.
    religion =
      typeof action.religion === 'string'
        ? offer.religionNamed(action.religion)
        : offer.religion();

  if (
    (action.chosen !== undefined && names === null) ||
    chosen?.includes(null) ||
    religion === null ||
    !playerAction.choose(chosen as BeliefType[] | null, religion)
  ) {
    console.warn(
      `religion not founded: ${String(action.religion)} with ${String(
        action.chosen
      )}`
    );

    return refuse(ctx, 'religion');
  }

  // The player's faith, and their cities' yields: the holy city's, now it follows a religion.
  ctx.patches.player();
  ctx.patches.cities();

  return false;
};

// Enhancing a religion from the page, the question asked once a Great Prophet sets out to, which may be answered not
//  now (`decline`), keeping the Prophet.
const enhanceReligion = async (
  ctx: ActionContext,
  action: { chosen?: unknown; decline?: unknown },
  playerAction: ReligionEnhancementOffered
): Promise<boolean> => {
  if (action.decline === true) {
    playerAction.decline();
    ctx.patches.player();

    return false;
  }

  // The beliefs chosen, by their classes' names: only those the offer holds.
  const offer = playerAction.offered(),
    chosen = namesOf(action.chosen)?.map((name) => offer.named(name)) ?? null;

  if (
    chosen === null ||
    chosen.includes(null) ||
    !playerAction.choose(chosen as BeliefType[])
  ) {
    console.warn(`religion not enhanced with: ${String(action.chosen)}`);

    return refuse(ctx, 'enhancement');
  }

  // The player's religion, and their cities' yields, which a belief may change. The Prophet, used up, is sent as any
  //  unit destroyed is.
  ctx.patches.player();
  ctx.patches.cities();

  return false;
};

// Founding a pantheon from the page, as a religion is.
const foundPantheon = async (
  ctx: ActionContext,
  action: { chosen?: unknown; decline?: unknown },
  playerAction: FoundPantheon | PantheonOffered
): Promise<boolean> => {
  // Not now, which only the question can be: a standing offer just stands.
  if (action.decline === true) {
    if (playerAction instanceof PantheonOffered) {
      playerAction.decline();
      ctx.patches.player();
    }

    return false;
  }

  // The belief chosen, by its class's name: only one the offer holds, so a page can't choose one it wasn't offered.
  const belief = playerAction.offered().named(String(action.chosen ?? ''));

  if (belief === null || !playerAction.choose(belief)) {
    console.warn(`pantheon not founded on: ${String(action.chosen)}`);

    return refuse(ctx, 'pantheon');
  }

  // The player's faith and pantheon, and their cities' yields, which a belief may change.
  ctx.patches.player();
  ctx.patches.cities();

  return false;
};

// Religion's worker part, loaded in a game that has it:
//  - a player who founds a religion or a pantheon, or buys with faith, from the page does, and the page is sent what
//    changed. A founding refused is told to them;
//  - Faith, Pantheon and Religion are concepts in the Civilopedia, linked to each other, and Faith and Religion to the
//    Missionary;
//  - another player's city shows its religion, as last seen, as the player's own cities do, and their Missionaries,
//    Great Prophets and Inquisitors the religion they carry.
contribute('@civ-clone/ui-religion', {
  actionHandlers: [
    [
      BuyWithFaith,
      async (ctx, action, found: BuyWithFaith): Promise<boolean> => {
        // The offer the page was shown, by its id among the city's (the first of the city's is what was found by the
        //  city's id): the same item, at the same cost.
        const playerAction =
          found.offer() === action.offer
            ? found
            : ctx
                .player()
                .actions()
                .find(
                  (candidate): candidate is BuyWithFaith =>
                    candidate instanceof BuyWithFaith &&
                    candidate.city() === found.city() &&
                    candidate.offer() === action.offer
                ) ?? null;

        if (
          playerAction === null ||
          action.item !== typeNameOf(playerAction.item() as never) ||
          action.cost !== playerAction.cost() ||
          !playerAction.buy()
        ) {
          console.warn(
            `not bought with faith in ${String(action.id)}: ${String(
              action.item
            )} for ${String(action.cost)}`
          );

          // The city's offers as they stand now, so the page doesn't keep one that has gone.
          ctx.patches.cities();

          return false;
        }

        // The player's faith, and their cities, whose offers the faith spent changes: a unit made is sent as any is.
        ctx.patches.player();
        ctx.patches.cities();

        return false;
      },
    ],
    [FoundReligion, foundReligion],
    [ReligionOffered, foundReligion],
    [FoundPantheon, foundPantheon],
    [PantheonOffered, foundPantheon],
    [ReligionEnhancementOffered, enhanceReligion],
  ],
  notifications: [
    [
      NOT_FOUNDED,
      (ctx, player: Player, kind: Refused) =>
        player === ctx.player()
          ? new Notification(`Religion.not-founded.${kind}`, {})
          : null,
    ],
  ],
  foreign: {
    City: {
      religion: (city) => cityReligion(city),
    },
    // As a player's own unit has it, by the same name, so the page reads either alike.
    Unit: { data: { religion: (unit) => unitReligion(unit) } },
  },
  // What a city could buy with its player's faith is that player's own: a Diplomat investigating it isn't told.
  ownerOnly: { City: ['faithPurchases'] },
  civilopedia: (game) => [
    { Item: Faith, kind: 'concept', links: [Pantheon, Religion, Missionary] },
    { Item: Pantheon, kind: 'concept', links: [Faith, Religion, Shrine] },
    {
      Item: Religion,
      kind: 'concept',
      links: [Faith, Pantheon, Missionary, GreatProphet, Inquisitor],
    },
    // The Holy Site has its page as a tile improvement, from the rules: its links are added to it.
    { Item: HolySite, kind: 'tileImprovement', links: [GreatProphet, Faith] },
    // The Great Prophet, which no city builds, so the rules' build list doesn't bring it.
    {
      Item: GreatProphet,
      kind: 'unit',
      links: [Religion, Faith, HolySite, HagiaSophia],
    },
    // The Inquisitor, which only faith buys, likewise.
    { Item: Inquisitor, kind: 'unit', links: [Religion, Faith, Missionary] },
    // The Gathering Hall, which only faith buys, so the rules' build list doesn't bring it.
    { Item: GatheringHall, kind: 'improvement', links: [Faith] },
    // Each belief, under its kind.
    ...beliefEntries(game),
  ],
});
