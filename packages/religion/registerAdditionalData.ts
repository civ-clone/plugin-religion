import {
  AdditionalDataRegistry,
  instance as additionalDataRegistryInstance,
} from '@civ-clone/core-data-object/AdditionalDataRegistry';
import AdditionalData from '@civ-clone/core-data-object/AdditionalData';
import City from '@civ-clone/core-city/City';
import Game from '@civ-clone/core-game/Game';
import Missionary from './Missionary';
import Player from '@civ-clone/core-player/Player';
import { missionarySpreads } from './MissionarySpreads';
import { PRESSURE_PER_CITIZEN } from './numbers';
import { cityMajorities } from '@civ-clone/core-religion/CityMajority';
import { cityPressures } from '@civ-clone/core-religion/CityPressure';
import { defaultGame } from '@civ-clone/core-game/defaultGame';
import { followers } from '@civ-clone/core-religion/followers';
import FoundedReligion from '@civ-clone/core-religion/FoundedReligion';
import { heldBeliefs } from '@civ-clone/core-religion/HeldBelief';
import { pantheons } from '@civ-clone/core-religion/Pantheon';
import religionReport, { ReligionReport } from './lib/report';
import { stateOf } from './lib/state';
import SpreadReligion from '@civ-clone/core-religion/SpreadReligion';
import EnhanceReligion from '@civ-clone/core-religion/EnhanceReligion';
import Unit from '@civ-clone/core-unit/Unit';
import ExtinguishReligion from './ExtinguishReligion';
import Inquisitor from './Inquisitor';
import RemoveHeresy from './RemoveHeresy';
import { typeNameOf } from '@civ-clone/core-data-object/DataObject';

/** A city's religion, as a client shows it: each religion named by its class. */
export type CityReligion = {
  /** What most of its citizens follow, if any religion. */
  follows: string | null;
  /** The religion it is the holy city of, if any. */
  holyCityOf: string | null;
  /** The beliefs the religion it follows holds, each named by its class. */
  beliefs: string[];
  /** How many of its citizens follow each religion, most first. */
  followers: { religion: string; count: number }[];
};

/** How many times a Missionary or a Great Prophet can still spread its religion, of how many it could. */
export type UnitSpreads = { left: number; of: number };

/** How many times a Missionary or a Great Prophet can still spread its religion, of how many it could. */
export const unitSpreads = (
  unit: Missionary,
  game: Game = defaultGame
): UnitSpreads | null => {
  const state = stateOf(game);

  if (state === null) {
    return null;
  }

  const of = state.spreadsOf(unit),
    used =
      game
        .extension(missionarySpreads)
        .entries()
        .find((spreads) => spreads.unit() === unit)
        ?.used() ?? 0;

  return { left: Math.max(of - used, 0), of };
};

/** The religion a Missionary, a Great Prophet or an Inquisitor carries, by its class's name: null for one with none, or another unit. */
export const unitReligion = (
  unit: Unit,
  game: Game = defaultGame
): string | null => {
  const religion =
    unit instanceof Missionary || unit instanceof Inquisitor
      ? stateOf(game)?.religionOfUnit(unit) ?? null
      : null;

  return religion === null ? null : typeNameOf(religion.religion());
};

/**
 * One thing a city can buy with its player's faith now: the item by its class's name, the cost, and the offer's id,
 *  which the client sends back with the city's id to buy it.
 */
export type CityFaithPurchaseOffer = { id: string; item: string; cost: number };

/** `city`'s religion, as plain data a client can be sent: its own player's, or another's, as last seen. */
export const cityReligion = (
  city: City,
  game: Game = defaultGame
): CityReligion => {
  const follows = game.extension(cityMajorities).forCity(city),
    [holy] = stateOf(game)?.holyTo(city) ?? [];

  return {
    follows: follows === null ? null : typeNameOf(follows.religion()),
    beliefs:
      follows === null
        ? []
        : game
            .extension(heldBeliefs)
            .byReligion(follows)
            .map((belief) => typeNameOf(belief)),
    holyCityOf: holy === undefined ? null : typeNameOf(holy.religion()),
    followers: followers(
      game.extension(cityPressures).forCity(city),
      game.cityGrowth.getByCity(city).size(),
      PRESSURE_PER_CITIZEN
    ).map(({ religion, followers }) => ({
      religion: typeNameOf(religion.religion()),
      count: followers,
    })),
  };
};

/** Each city's religion, as `religion`: as the engine's own packages give a city's citizens; what it can buy with
 *  faith, as `faithPurchases`, each with its offer's id; how many times each Missionary and Great Prophet can still spread its religion,
 *  as `spreads`, and the religion it carries, as `religion`, which the orders to spread and enhance one say too; each player's pantheon, as `pantheon`, the belief it holds by its class's name, or null; and what their Religion report shows, as `religionReport`. */
export const getAdditionalData = (
  game: Game = defaultGame
): AdditionalData[] => [
  new AdditionalData(
    City,
    'religion',
    (city: City): CityReligion => cityReligion(city, game)
  ),
  // Everything the city can buy with faith, each by the id its `BuyWithFaith` is named by.
  new AdditionalData(
    City,
    'faithPurchases',
    (city: City): CityFaithPurchaseOffer[] =>
      (stateOf(game)?.purchasesIn(city) ?? []).map((purchase) => ({
        id: purchase.id(),
        item: typeNameOf(purchase.item() as never),
        cost: purchase.cost(),
      }))
  ),
  // A Great Prophet's too, which is a Missionary.
  new AdditionalData(
    Missionary,
    'spreads',
    (unit: Missionary): UnitSpreads | null => unitSpreads(unit, game)
  ),
  // The religion it carries, which another player who sees it is sent too, by the renderer's half.
  ...[Missionary, Inquisitor].map(
    (Carrier) =>
      new AdditionalData(Carrier, 'religion', (unit: Unit) =>
        unitReligion(unit, game)
      )
  ),
  // The religions an Inquisitor would remove from the city its order is for, those anyone there follows.
  new AdditionalData(
    RemoveHeresy as never,
    'removes',
    (order: RemoveHeresy): string[] =>
      (stateOf(game)?.otherReligions(order.city(), order.religion()) ?? []).map(
        (religion) => typeNameOf(religion.religion())
      )
  ),
  // Which religion an order is for, by its class's name alone, so its button can say.
  ...[SpreadReligion, EnhanceReligion, RemoveHeresy, ExtinguishReligion].map(
    (Order) =>
      new AdditionalData(
        Order as never,
        'religion',
        (order: { religion(): FoundedReligion }): string =>
          typeNameOf(order.religion().religion())
      )
  ),
  new AdditionalData(Player, 'pantheon', (player: Player): string | null => {
    const belief = game.extension(pantheons).beliefOf(player);

    return belief === null ? null : typeNameOf(belief);
  }),
  new AdditionalData(
    Player,
    'religionReport',
    (player: Player): ReligionReport | null => {
      const state = stateOf(game);

      return state === null ? null : religionReport(player, state, game);
    }
  ),
];

export const register = (
  game: Game = defaultGame,
  additionalDataRegistry: AdditionalDataRegistry = additionalDataRegistryInstance
): void => additionalDataRegistry.register(...getAdditionalData(game));

// The plugin loader imports each package for this side effect.
register();

export default register;
