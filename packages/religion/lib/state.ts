import isBarbarian from '@civ-clone/base-civilization-barbarian/isBarbarian';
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
import FoundingOffer from '@civ-clone/core-religion/FoundingOffer';
import MajorityChanged from '@civ-clone/core-religion/Rules/MajorityChanged';
import { cityMajorities } from '@civ-clone/core-religion/CityMajority';
import Game from '@civ-clone/core-game/Game';
import Player from '@civ-clone/core-player/Player';
import { majority } from '@civ-clone/core-religion/followers';
import { religions } from '@civ-clone/core-religion/ReligionRegistry';

/** What the add-on reads of a game's religion, faith and cities: one per game. */
export class ReligionState {
  private _game: Game;
  private _offers = new WeakMap<Player, FoundingOffer>();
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

  /** `player`'s cities, without those destroyed, which the registry keeps. */
  cities(player: Player): City[] {
    return this._game.cities
      .getByPlayer(player)
      .filter((city) => !city.destroyed());
  }

  /**
   * Whether `city` follows another religion than it was last known to, as `MajorityChanged` says to the rules if so.
   *  Called wherever its pressure changes, and each turn for a city that grew or shrank since.
   */
  refresh(city: City): void {
    const now = city.destroyed() ? null : this.majority(city),
      before = this._game.extension(cityMajorities).record(city, now);

    if (now !== before) {
      this._game.rules.process(MajorityChanged, city, before, now);
    }
  }

  /** What founding the next religion costs. */
  foundingCost(): number {
    return FIRST_FOUNDING_COST + NEXT_FOUNDING_COST * this.founded().length;
  }

  /**
   * What `player` is offered to found, if anything, as the same `FoundingOffer` for as long as its religion and cost
   *  stay the same: a client tells an offer that has changed by its id.
   */
  offer(player: Player): FoundingOffer | null {
    const religion = this.offerFor(player);

    if (religion === null) {
      this._offers.delete(player);

      return null;
    }

    const cost = this.foundingCost(),
      known = this._offers.get(player);

    if (
      known !== undefined &&
      known.religion() === religion &&
      known.cost() === cost
    ) {
      return known;
    }

    const offer = new FoundingOffer(religion, cost);

    this._offers.set(player, offer);

    return offer;
  }

  /**
   * The religion `player` would found now, or null when they can't: one each, while there are religions left, and none
   *  for the barbarians.
   */
  offerFor(player: Player): ReligionType | null {
    const founded = this.founded(),
      // The barbarians found none, nor count towards how many there can be.
      players = this._game.players
        .entries()
        .filter(
          (candidate) =>
            !isBarbarian(candidate) && this.cities(candidate).length > 0
        ).length;

    if (
      isBarbarian(player) ||
      founded.byFounder(player) !== null ||
      this.cities(player).length === 0 ||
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

  /**
   * Founds `religion` for `player`, if they still can: spends the faith, and converts their oldest city standing, its
   *  holy city.
   */
  found(player: Player, religion: ReligionType): FoundedReligion | null {
    if (this.offerFor(player) !== religion) {
      return null;
    }

    const [holyCity] = this.cities(player),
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
    // As in Civilization V, the holy city converts: its new religion outweighs no religion and every other there
    //  together, by FOUNDING_PRESSURE more, so most of its citizens follow it.
    const converting =
      FOUNDING_PRESSURE +
      this.size(holyCity) * PRESSURE_PER_CITIZEN +
      this.pressures()
        .forCity(holyCity)
        .reduce((sum, pressure) => sum + pressure.value(), 0);

    // Once is enough unless a great weight of others there leaves its share only just over half, which rounding
    //  citizens out between religions can tie: each addition after makes its share plainly the most.
    for (
      let added = 0;
      added < 4 && (added === 0 || this.majority(holyCity) !== foundedReligion);
      added++
    ) {
      this.pressures().add(holyCity, foundedReligion, converting);
    }

    // Founded first, so a rule told of the holy city's change of religion has already heard of the religion.
    this._game.rules.process(Founded, foundedReligion);
    this.refresh(holyCity);

    return foundedReligion;
  }
}

export default ReligionState;
