import City from '@civ-clone/core-city/City';
import { cityMajorities } from '@civ-clone/core-religion/CityMajority';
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
  /** Its founder's civilization, by its class's name: null for one the player hasn't met. */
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
  /** Its holy city's name, and its founder's civilization, by whose list it's named: for the player's own only. */
  holyCity: { name: string; civilization: string } | null;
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
  /** How many religions the world can have, and how many are left to found. */
  religionsAllowed: number;
  religionsLeft: number;
  /** Every religion founded, in the order they were. */
  religions: ReportedReligion[];
  /** How many of their cities follow no religion. */
  citiesWithoutReligion: number;
};

// Whether having seen a city a player holds or founded is meeting them: as the rule set says, which only the renderer
//  knows (Civ2's says not, #1067). Set by the renderer's half of the add-on.
let seenCityMeets: () => boolean = () => true;

export const setSeenCityMeets = (check: () => boolean): void => {
  seenCityMeets = check;
};

// What else meets a player with another: as the renderer counts it, an embassy one of the rules gives (Marco Polo's).
//  Set by the renderer's half of the add-on.
let alsoMet: (player: Player, other: Player, game: Game) => boolean = () =>
  false;

export const setAlsoMet = (
  check: (player: Player, other: Player, game: Game) => boolean
): void => {
  alsoMet = check;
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
 *  civilization the player hasn't (#59): any dealings between them, or, under rules where it counts, a city of theirs,
 *  held or founded, the player has seen. Another's holy city isn't sent.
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
      alsoMet(player, other, game) ||
      // A city they founded counts, though it's gone, as a defeated player holds none.
      (seenCityMeets() &&
        game.cities
          .entries()
          .some(
            (city) =>
              (city.player() === other || city.originalPlayer() === other) &&
              seen(city)
          )),
    // What each city follows, as recorded, which the city screen shows too.
    majorities = new Map(
      game
        .extension(cityMajorities)
        .entries()
        .map((majority) => [majority.city(), majority.religion()])
    ),
    following = (city: City) => majorities.get(city) ?? null;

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
    pantheonCost: state.pantheonCost(player),
    pantheons: state.pantheons().length,
    foundingRefusal: state.foundingRefusal(player),
    foundingCost: state.foundingCost(player),
    religionsAllowed: state.religionsAllowed(),
    religionsLeft: state.religionsLeft(),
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
          holyCity:
            // None once it's extinguished.
            founded.founder() === player && state.holyCityOf(founded) !== null
              ? {
                  name: holy.name(),
                  civilization: civilizationOf(holy.originalPlayer()),
                }
              : null,
        };
      }),
    citiesWithoutReligion: ownCities.filter((city) => following(city) === null)
      .length,
  };
};

export default religionReport;
