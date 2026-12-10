import {
  AdditionalDataRegistry,
  instance as additionalDataRegistryInstance,
} from '@civ-clone/core-data-object/AdditionalDataRegistry';
import AdditionalData from '@civ-clone/core-data-object/AdditionalData';
import City from '@civ-clone/core-city/City';
import Game from '@civ-clone/core-game/Game';
import Player from '@civ-clone/core-player/Player';
import { PRESSURE_PER_CITIZEN } from './numbers';
import { cityMajorities } from '@civ-clone/core-religion/CityMajority';
import { cityPressures } from '@civ-clone/core-religion/CityPressure';
import { defaultGame } from '@civ-clone/core-game/defaultGame';
import { followers } from '@civ-clone/core-religion/followers';
import { foundedReligions } from '@civ-clone/core-religion/FoundedReligion';
import { heldBeliefs } from '@civ-clone/core-religion/HeldBelief';
import { pantheons } from '@civ-clone/core-religion/Pantheon';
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

/** `city`'s religion, as plain data a client can be sent: its own player's, or another's, as last seen. */
export const cityReligion = (
  city: City,
  game: Game = defaultGame
): CityReligion => {
  const follows = game.extension(cityMajorities).forCity(city),
    holy = game
      .extension(foundedReligions)
      .entries()
      .find((founded) => founded.holyCity() === city);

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

/** Each city's religion, as `religion`: as the engine's own packages give a city's citizens; and each player's
 *  pantheon, as `pantheon`, the belief it holds by its class's name, or null. */
export const getAdditionalData = (
  game: Game = defaultGame
): AdditionalData[] => [
  new AdditionalData(
    City,
    'religion',
    (city: City): CityReligion => cityReligion(city, game)
  ),
  new AdditionalData(Player, 'pantheon', (player: Player): string | null => {
    const belief = game.extension(pantheons).beliefOf(player);

    return belief === null ? null : typeNameOf(belief);
  }),
];

export const register = (
  game: Game = defaultGame,
  additionalDataRegistry: AdditionalDataRegistry = additionalDataRegistryInstance
): void => additionalDataRegistry.register(...getAdditionalData(game));

// The plugin loader imports each package for this side effect.
register();

export default register;
