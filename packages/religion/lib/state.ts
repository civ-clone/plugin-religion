import {
  FIRST_FOUNDING_COST,
  FOUNDING_PRESSURE,
  NEXT_FOUNDING_COST,
  PRESSURE_PER_CITIZEN,
  maxReligions,
} from '../numbers';
import FoundedReligion, {
  FoundedReligionRegistry,
  foundedReligions,
} from '@civ-clone/core-religion/FoundedReligion';
import { ReligionType } from '@civ-clone/core-religion/Religion';
import City from '@civ-clone/core-city/City';
import {
  CityPressureRegistry,
  cityPressures,
} from '@civ-clone/core-religion/CityPressure';
import {
  FaithStore,
  faithStores,
} from '@civ-clone/base-yield-faith/FaithStore';
import Founded from '@civ-clone/core-religion/Rules/Founded';
import Game from '@civ-clone/core-game/Game';
import Player from '@civ-clone/core-player/Player';
import { majority } from '@civ-clone/core-religion/followers';
import { religions } from '@civ-clone/core-religion/ReligionRegistry';

/** What the add-on reads of a game's religion, faith and cities: one per game. */
export class ReligionState {
  private _game: Game;
  private _turn: () => number;

  constructor(game: Game, turn: () => number) {
    this._game = game;
    this._turn = turn;
  }

  founded(): FoundedReligionRegistry {
    return this._game.extension(foundedReligions);
  }

  pressures(): CityPressureRegistry {
    return this._game.extension(cityPressures);
  }

  store(player: Player): FaithStore {
    return this._game.extension(faithStores).forPlayer(player);
  }

  size(city: City): number {
    return this._game.cityGrowth.getByCity(city).size();
  }

  /** The religion `city` follows, if any. */
  majority(city: City): FoundedReligion | null {
    return majority(
      this.pressures().forCity(city),
      this.size(city),
      PRESSURE_PER_CITIZEN
    );
  }

  /** What founding the next religion costs. */
  foundingCost(): number {
    return FIRST_FOUNDING_COST + NEXT_FOUNDING_COST * this.founded().length;
  }

  /** The religion `player` would found now, or null when they can't: one each, while there are religions left. */
  offerFor(player: Player): ReligionType | null {
    const founded = this.founded(),
      players = this._game.players
        .entries()
        .filter(
          (candidate) => this._game.cities.getByPlayer(candidate).length > 0
        ).length;

    if (
      founded.byFounder(player) !== null ||
      this._game.cities.getByPlayer(player).length === 0 ||
      founded.length >= maxReligions(players) ||
      this.store(player).value() < this.foundingCost()
    ) {
      return null;
    }

    return (
      this._game
        .extension(religions)
        .entries()
        .find((religion) => founded.byReligion(religion) === null) ?? null
    );
  }

  /** Founds `religion` for `player`, in their first city, if they still can: spends the faith, and converts the city. */
  found(player: Player, religion: ReligionType): FoundedReligion | null {
    if (this.offerFor(player) !== religion) {
      return null;
    }

    const [holyCity] = this._game.cities.getByPlayer(player),
      founded = this.founded();

    if (!this.store(player).spend(this.foundingCost())) {
      return null;
    }

    const foundedReligion = new FoundedReligion(
      religion,
      player,
      holyCity,
      this._turn(),
      founded
    );

    founded.register(foundedReligion);
    // As in Civilization V, the holy city converts entirely: its new religion outweighs no religion and every other
    //  there together, and by FOUNDING_PRESSURE more.
    this.pressures().add(
      holyCity,
      foundedReligion,
      FOUNDING_PRESSURE +
        this.size(holyCity) * PRESSURE_PER_CITIZEN +
        this.pressures()
          .forCity(holyCity)
          .reduce((sum, pressure) => sum + pressure.value(), 0)
    );
    this._game.rules.process(Founded, foundedReligion);

    return foundedReligion;
  }
}

export default ReligionState;
