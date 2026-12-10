import City from '@civ-clone/core-city/City';
import Faith from '@civ-clone/base-yield-faith/Faith';
import Game from '@civ-clone/core-game/Game';
import Player from '@civ-clone/core-player/Player';
import RelationRecord from '@civ-clone/core-diplomacy/Records/RelationRecord';
import { FoundingRefusal, ReligionState } from './state';
import { typeNameOf } from '@civ-clone/core-data-object/DataObject';

/** A religion founded in the world, as a player's report shows it. */
export type ReportedReligion = {
  /** The religion, by its class's name. */
  religion: string;
  /** Its founder's civilization, by its class's name: null for one the player hasn't seen a city of. */
  founder: string | null;
  /** Whether the player founded it. */
  own: boolean;
  /** The beliefs it holds, each by its class's name. */
  beliefs: string[];
  /** The turn it was founded on. */
  turn: number;
  /** How many cities in the world follow it, and how many of them are the player's. */
  cities: number;
  ownCities: number;
  /** Its holy city's name, where the player has seen it: their own, or one on a square they have seen. */
  holyCity: string | null;
};

/** What a player's Religion report shows: theirs, the world's, and why they can't found what they haven't. */
export type ReligionReport = {
  /** The faith they have, and their cities gather a turn. */
  faith: number;
  faithPerTurn: number;
  /** Their pantheon's belief, by its class's name, if they have one. */
  pantheon: string | null;
  /** Why they can't found a pantheon now, or null when they can, and what it costs. */
  pantheonRefusal: FoundingRefusal | null;
  pantheonCost: number;
  /** How many pantheons the world has. */
  pantheons: number;
  /** Why they can't found a religion now, or null when they can, and what it costs. */
  foundingRefusal: FoundingRefusal | null;
  foundingCost: number;
  /** How many religions the world can have. */
  religionsAllowed: number;
  /** Every religion founded, in the order they were. */
  religions: ReportedReligion[];
  /** How many of their cities follow no religion. */
  citiesWithoutReligion: number;
};

// The civilization of `player`, by its class's name, as the page names one.
const civilizationOf = (player: Player): string => {
  const civilization = player.civilization() as unknown as {
    sourceClass?: () => Function;
    constructor: Function;
  };

  return typeNameOf(
    (civilization.sourceClass?.() ?? civilization.constructor) as never
  );
};

/**
 * `player`'s Religion report. Another player is named only once `player` has met them, as the renderer names no
 *  civilization the player hasn't (#59): any dealings between them, or a city of theirs, held or founded, the player
 *  has seen. Nor is another's holy city named unless its square has been seen.
 */
export const religionReport = (
  player: Player,
  state: ReligionState,
  game: Game
): ReligionReport => {
  const ownCities = state.cities(player),
    playerWorld = (() => {
      try {
        return game.playerWorlds.getByPlayer(player) ?? null;
      } catch {
        // A player with no world of their own has seen nothing.
        return null;
      }
    })(),
    seen = (city: City): boolean =>
      city.player() === player ||
      (playerWorld !== null && playerWorld.getByTile(city.tile()) !== null),
    // Every city standing, for what each religion is followed by.
    cities = game.cities.entries().filter((city) => !city.destroyed()),
    met = (other: Player): boolean =>
      other === player ||
      // Any dealings between them, but not the records the rules keep of a pair before they've met.
      game.interactions
        .getByPlayers(player, other)
        .some((interaction) => !(interaction instanceof RelationRecord)) ||
      game.cities
        .entries()
        .some(
          (city) =>
            (city.player() === other || city.originalPlayer() === other) &&
            seen(city)
        ),
    following = (city: City) => state.majority(city);

  return {
    faith: state.store(player).value(),
    faithPerTurn: ownCities.reduce(
      (total, city) =>
        total +
        city
          .yields()
          .filter((cityYield) => cityYield instanceof Faith)
          .reduce((sum, cityYield) => sum + cityYield.value(), 0),
      0
    ),
    pantheon: (() => {
      const belief = state.belief(player);

      return belief === null ? null : typeNameOf(belief);
    })(),
    pantheonRefusal: state.pantheonRefusal(player),
    pantheonCost: state.pantheonCost(),
    pantheons: state.pantheons().length,
    foundingRefusal: state.foundingRefusal(player),
    foundingCost: state.foundingCost(),
    religionsAllowed: state.religionsAllowed(),
    religions: state
      .founded()
      .entries()
      .map((founded) => {
        const followers = cities.filter((city) => following(city) === founded),
          holy = founded.holyCity();

        return {
          religion: typeNameOf(founded.religion()),
          founder: met(founded.founder())
            ? civilizationOf(founded.founder())
            : null,
          own: founded.founder() === player,
          beliefs: state
            .heldBeliefs()
            .byReligion(founded)
            .map((belief) => typeNameOf(belief)),
          turn: founded.turn(),
          cities: followers.length,
          ownCities: followers.filter((city) => city.player() === player)
            .length,
          holyCity: seen(holy) ? holy.name() : null,
        };
      }),
    citiesWithoutReligion: ownCities.filter((city) => following(city) === null)
      .length,
  };
};

export default religionReport;
