import isBarbarian from '@civ-clone/base-civilization-barbarian/isBarbarian';
import {
  FIRST_FOUNDING_COST,
  FIRST_PANTHEON_COST,
  FOUNDING_PRESSURE,
  GREAT_PROPHET_PRESSURE,
  GREAT_PROPHET_SPREADS,
  MISSIONARY_FAITH_COST,
  MISSIONARY_PRESSURE,
  MISSIONARY_SPREADS,
  NEXT_FOUNDING_COST,
  NEXT_PANTHEON_COST,
  PANTHEON_BELIEFS_EXCLUSIVE,
  PRESSURE_PER_CITIZEN,
  WANDERING_TEACHERS_SPREADS,
  maxReligions,
} from '../numbers';
import Pantheon, {
  PantheonRegistry,
  pantheons,
} from '@civ-clone/core-religion/Pantheon';
import {
  BeliefType,
  fillsPicks,
  foundingPicks,
} from '@civ-clone/core-religion/Belief';
import PantheonOffer from '@civ-clone/core-religion/PantheonOffer';
import { WanderingTeachersBelief } from '@civ-clone/base-pantheon-beliefs/Beliefs';
import {
  pantheonBeliefs,
  religionBeliefs,
} from '@civ-clone/core-religion/BeliefRegistry';
import HeldBelief, {
  HeldBeliefRegistry,
  heldBeliefs,
} from '@civ-clone/core-religion/HeldBelief';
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
import FaithPurchase from '@civ-clone/core-religion/FaithPurchase';
import FoundingOffer from '@civ-clone/core-religion/FoundingOffer';
import ExtraSpreads from '../Rules/ExtraSpreads';
import GreatProphet from '../GreatProphet';
import Missionary from '../Missionary';
import Unit from '@civ-clone/core-unit/Unit';
import MajorityChanged from '@civ-clone/core-religion/Rules/MajorityChanged';
import { cityMajorities } from '@civ-clone/core-religion/CityMajority';
import Game from '@civ-clone/core-game/Game';
import Player from '@civ-clone/core-player/Player';
import { FoundingKind, foundingAsked } from '../FoundingAsked';
import { followers, majority } from '@civ-clone/core-religion/followers';
import { religions } from '@civ-clone/core-religion/ReligionRegistry';

/** What the add-on reads of a game's religion, faith and cities: one per game. */
// The religion state of each game, by the game, for what reads it outside the rules: the data the client is sent.
const states = new WeakMap<Game, ReligionState>();

/** The religion state of `game`, once its rules are registered. */
export const stateOf = (game: Game): ReligionState | null =>
  states.get(game) ?? null;

export type { FoundingKind } from '../FoundingAsked';

/** Why a player can't found a pantheon or a religion now. */
export type FoundingRefusal =
  | 'barbarian'
  | 'founded'
  | 'no-city'
  | 'none-left'
  | 'faith';

export class ReligionState {
  private _game: Game;
  private _offers = new WeakMap<Player, FoundingOffer>();
  private _purchases = new WeakMap<City, FaithPurchase>();
  private _pantheonOffers = new WeakMap<Player, PantheonOffer>();
  private _turn: () => number;

  constructor(game: Game, turn: () => number) {
    this._game = game;
    states.set(game, this);
    this._turn = turn;
  }

  /**
   * Whether `player` has been asked whether to found `kind`, and answered: once each, the first time they could, as a
   *  question they must answer (`PantheonOffered`, `ReligionOffered`), and a standing offer after. Saved
   *  (`FoundingAsked`).
   */
  asked(player: Player, kind: FoundingKind): boolean {
    return this._game.extension(foundingAsked).has(player, kind);
  }

  /** `player` has answered whether to found `kind`: from now on it is a standing offer. */
  answered(player: Player, kind: FoundingKind): void {
    this._game.extension(foundingAsked).add(player, kind);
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

  /** How many of `city`'s citizens follow `religion`. */
  followersOf(city: City, religion: FoundedReligion): number {
    return (
      followers(
        this.pressures().forCity(city),
        this.size(city),
        PRESSURE_PER_CITIZEN
      ).find((following) => following.religion === religion)?.followers ?? 0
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

  pantheons(): PantheonRegistry {
    return this._game.extension(pantheons);
  }

  /** The belief `player`'s pantheon holds, if they have one. */
  belief(player: Player): BeliefType | null {
    return this.pantheons().beliefOf(player);
  }

  /** How many times `unit`, a Missionary or a Great Prophet, can spread its religion. */
  spreadsOf(unit: Missionary): number {
    return (
      (unit instanceof GreatProphet
        ? GREAT_PROPHET_SPREADS
        : this.missionarySpreads(unit.player())) +
      // And as many more as the rules add, as the Great Mosque of Djenné does for its city's.
      this._game.rules
        .process(ExtraSpreads, unit)
        .reduce((total: number, extra: number): number => total + extra, 0)
    );
  }

  /** What each spread of `unit`, a Missionary or a Great Prophet, presses on the city. */
  pressureOf(unit: Missionary): number {
    return unit instanceof GreatProphet
      ? GREAT_PROPHET_PRESSURE
      : MISSIONARY_PRESSURE;
  }

  /** How many times each of `player`'s Missionaries can spread their religion. */
  missionarySpreads(player: Player): number {
    return (
      MISSIONARY_SPREADS +
      (this.belief(player) === WanderingTeachersBelief
        ? WANDERING_TEACHERS_SPREADS
        : 0)
    );
  }

  /** What founding the next pantheon costs. */
  pantheonCost(): number {
    return FIRST_PANTHEON_COST + NEXT_PANTHEON_COST * this.pantheons().length;
  }

  /** The pantheon beliefs not yet taken, which a pantheon founded now may be founded on. */
  private pantheonBeliefsLeft(): BeliefType[] {
    return this._game
      .extension(pantheonBeliefs)
      .entries()
      .filter(
        (belief) =>
          !PANTHEON_BELIEFS_EXCLUSIVE ||
          this.pantheons().byBelief(belief).length === 0
      );
  }

  /**
   * The beliefs `player` can found a pantheon on now, or null when they can't (`pantheonRefusal`): one each, while they
   *  have the faith and a belief is left to them, and none for the barbarians.
   */
  pantheonBeliefsFor(player: Player): BeliefType[] | null {
    return this.pantheonRefusal(player) === null
      ? this.pantheonBeliefsLeft()
      : null;
  }

  /**
   * Why `player` can't found a pantheon now, or null when they can: they have one, they hold no city, every belief is
   *  taken, or they haven't the faith. The barbarians found none.
   */
  pantheonRefusal(player: Player): FoundingRefusal | null {
    if (isBarbarian(player)) {
      return 'barbarian';
    }

    if (this.pantheons().byPlayer(player) !== null) {
      return 'founded';
    }

    if (this.cities(player).length === 0) {
      return 'no-city';
    }

    if (this.pantheonBeliefsLeft().length === 0) {
      return 'none-left';
    }

    if (this.store(player).value() < this.pantheonCost()) {
      return 'faith';
    }

    return null;
  }

  /**
   * What `player` is offered to found a pantheon on, if anything, as the same `PantheonOffer` for as long as its
   *  beliefs and cost stay the same, as `offer` keeps a founding offer.
   */
  pantheonOffer(player: Player): PantheonOffer | null {
    const beliefs = this.pantheonBeliefsFor(player);

    if (beliefs === null) {
      this._pantheonOffers.delete(player);

      return null;
    }

    const cost = this.pantheonCost(),
      known = this._pantheonOffers.get(player);

    if (
      known !== undefined &&
      known.cost() === cost &&
      known.beliefs().length === beliefs.length &&
      known.beliefs().every((belief, index) => belief === beliefs[index])
    ) {
      return known;
    }

    const offer = new PantheonOffer(beliefs, cost);

    this._pantheonOffers.set(player, offer);

    return offer;
  }

  /** Founds `player`'s pantheon on `belief`, if they still can: spends the faith. */
  foundPantheon(player: Player, belief: BeliefType): Pantheon | null {
    const cost = this.pantheonCost();

    if (
      !(this.pantheonBeliefsFor(player) ?? []).includes(belief) ||
      !this.store(player).spend(cost)
    ) {
      return null;
    }

    const registry = this.pantheons(),
      pantheon = new Pantheon(player, belief, this._turn(), registry);

    registry.register(pantheon);
    this._pantheonOffers.delete(player);

    return pantheon;
  }

  heldBeliefs(): HeldBeliefRegistry {
    return this._game.extension(heldBeliefs);
  }

  /** The religion beliefs no religion holds yet, which a religion founded now may be founded with. */
  religionBeliefsLeft(): BeliefType[] {
    const held = this.heldBeliefs();

    return this._game
      .extension(religionBeliefs)
      .entries()
      .filter((belief) => !held.isHeld(belief));
  }

  /** Whether `religion` holds `belief`. */
  holds(religion: FoundedReligion | null, belief: BeliefType): boolean {
    return this.heldBeliefs().holds(religion, belief);
  }

  /**
   * What `city` is offered to buy with its player's faith, if anything, as the same `FaithPurchase` for as long as its
   *  item and cost stay the same: a Missionary, in a city following the religion its player founded, while they have
   *  the faith.
   */
  purchase(city: City): FaithPurchase | null {
    const player = city.player(),
      religion = this.founded().byFounder(player);

    if (
      religion === null ||
      city.destroyed() ||
      this.store(player).value() < MISSIONARY_FAITH_COST ||
      this.majority(city) !== religion
    ) {
      this._purchases.delete(city);

      return null;
    }

    const known = this._purchases.get(city);

    if (
      known !== undefined &&
      known.item() === Missionary &&
      known.cost() === MISSIONARY_FAITH_COST
    ) {
      return known;
    }

    const purchase = new FaithPurchase(city, Missionary, MISSIONARY_FAITH_COST);

    this._purchases.set(city, purchase);

    return purchase;
  }

  /** The cities of `player`'s that can buy something with faith now. */
  purchases(player: Player): FaithPurchase[] {
    return this.cities(player)
      .map((city) => this.purchase(city))
      .filter((purchase): purchase is FaithPurchase => purchase !== null);
  }

  /**
   * Buys `purchase` for `player`, if it's still the city's offer and the city is still theirs: spends the faith, and the
   *  item is made in the city, as if built there. The unit made, or null.
   */
  buy(player: Player, purchase: FaithPurchase): Unit | null {
    const city = purchase.city();

    if (
      city.player() !== player ||
      this.purchase(city) !== purchase ||
      !this.store(player).spend(purchase.cost())
    ) {
      return null;
    }

    this._purchases.delete(city);

    return purchase.item().build(city, this._game.rules) as Unit;
  }

  /** What founding the next religion costs. */
  foundingCost(): number {
    return FIRST_FOUNDING_COST + NEXT_FOUNDING_COST * this.founded().length;
  }

  /**
   * What `player` is offered to found, if anything, as the same `FoundingOffer` for as long as its religions, cost and
   *  beliefs stay the same: a client tells an offer that has changed by its id.
   */
  offer(player: Player): FoundingOffer | null {
    const religions = this.religionsFor(player);

    if (religions.length === 0) {
      this._offers.delete(player);

      return null;
    }

    const cost = this.foundingCost(),
      beliefs = this.religionBeliefsLeft(),
      known = this._offers.get(player),
      same = <T>(list: T[], other: T[]): boolean =>
        list.length === other.length &&
        list.every((item, index) => item === other[index]);

    if (
      known !== undefined &&
      known.cost() === cost &&
      same(known.religions(), religions) &&
      same(known.beliefs(), beliefs)
    ) {
      return known;
    }

    const offer = new FoundingOffer(religions, cost, beliefs);

    this._offers.set(player, offer);

    return offer;
  }

  /** How many religions the game can have: half its players holding a city, rounded up, and one more. */
  religionsAllowed(): number {
    return maxReligions(
      this._game.players
        .entries()
        .filter(
          (candidate) =>
            !isBarbarian(candidate) && this.cities(candidate).length > 0
        ).length
    );
  }

  /** How many more religions the world can have: no more than it has left to found. */
  religionsLeft(): number {
    const founded = this.founded();

    return Math.max(
      0,
      Math.min(
        this.religionsAllowed() - founded.length,
        this._game
          .extension(religions)
          .entries()
          .filter((religion) => founded.byReligion(religion) === null).length
      )
    );
  }

  /**
   * Why `player` can't found a religion now, or null when they can: they have founded one, they hold no city, the
   *  world has all the religions it can have, or they haven't the faith. The barbarians found none.
   */
  foundingRefusal(player: Player): FoundingRefusal | null {
    const founded = this.founded();

    if (isBarbarian(player)) {
      return 'barbarian';
    }

    if (founded.byFounder(player) !== null) {
      return 'founded';
    }

    if (this.cities(player).length === 0) {
      return 'no-city';
    }

    if (
      founded.length >= this.religionsAllowed() ||
      this._game
        .extension(religions)
        .entries()
        .every((religion) => founded.byReligion(religion) !== null)
    ) {
      return 'none-left';
    }

    if (this.store(player).value() < this.foundingCost()) {
      return 'faith';
    }

    return null;
  }

  /**
   * The religions `player` may choose from to found now, in the order the game has them, or none when they can't
   *  (`foundingRefusal`): every one not yet founded, one each, while the world has room for more, and none for the
   *  barbarians.
   */
  religionsFor(player: Player): ReligionType[] {
    if (this.foundingRefusal(player) !== null) {
      return [];
    }

    const founded = this.founded();

    return this._game
      .extension(religions)
      .entries()
      .filter((religion) => founded.byReligion(religion) === null);
  }

  /**
   * The first religion `player` may found now (`religionsFor`), which a computer player founds, or null when they
   *  can't.
   */
  offerFor(player: Player): ReligionType | null {
    return this.religionsFor(player)[0] ?? null;
  }

  /**
   * Founds `religion` for `player` with `beliefs`, if they still can and it's one they may choose (`religionsFor`): spends
   *  the faith, and converts their oldest city standing, its holy city. Where religion beliefs are left, `beliefs` must
   *  be one of each kind left of them (`foundingPicks`); where none are, none. A single belief, or null, is a list of
   *  it, or of none.
   */
  found(
    player: Player,
    religion: ReligionType,
    beliefs: BeliefType | BeliefType[] | null
  ): FoundedReligion | null {
    const left = this.religionBeliefsLeft(),
      chosen =
        beliefs === null ? [] : Array.isArray(beliefs) ? beliefs : [beliefs];

    if (
      !this.religionsFor(player).includes(religion) ||
      !fillsPicks(foundingPicks(left), left, chosen)
    ) {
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

    const held = this.heldBeliefs();

    chosen.forEach((belief) =>
      held.register(new HeldBelief(foundedReligion, belief, held))
    );

    this._offers.delete(player);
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
