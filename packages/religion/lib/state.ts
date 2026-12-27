import isBarbarian from '@civ-clone/base-civilization-barbarian/isBarbarian';
import {
  PROPHETS_CHORUS_SPREADS,
  RETOLD_TALES_SPREADS,
  WATCHFUL_ELDERS_PERCENT,
  BELIEF_WEIGHT,
  BELIEF_WEIGHTS,
  BURNING_ZEAL_PERCENT,
  CHOSEN_VOICE_DISCOUNT_PERCENT,
  CHOSEN_VOICE_PERCENT,
  FIRST_FOUNDING_COST,
  HUMBLE_ORDERS_PERCENT,
  LONG_ROADS_DISTANCE,
  NEIGHBOUR_DISTANCE,
  FIRST_PANTHEON_COST,
  FOUNDING_PRESSURE,
  GREAT_PROPHET_PRESSURE,
  GREAT_PROPHET_SPREADS,
  HERESY_WORTH_PERCENT,
  INQUISITOR_FAITH_COST,
  MISSIONARY_FAITH_COST,
  MISSIONARY_PRESSURE,
  MISSIONARY_SPREADS,
  NEXT_FOUNDING_COST,
  NEXT_PANTHEON_COST,
  PANTHEON_BELIEFS_EXCLUSIVE,
  PRESSURE_PER_CITIZEN,
  TURNS_SAVED_FOR_PROPHET,
  WANDERING_TEACHERS_SPREADS,
  greatProphetPrice,
  maxReligions,
} from '../numbers';
import Pantheon, {
  PantheonRegistry,
  pantheons,
} from '@civ-clone/core-religion/Pantheon';
import {
  BeliefKind,
  BeliefType,
  fillsPicks,
  foundingPicks,
  kindOf,
} from '@civ-clone/core-religion/Belief';
import {
  BurningZealBelief,
  ChosenVoiceBelief,
  ProphetsChorusBelief,
  RetoldTalesBelief,
  WatchfulEldersBelief,
  HumbleOrdersBelief,
  LongRoadsBelief,
} from '@civ-clone/base-religion-beliefs/Beliefs';
import Enhancement, {
  EnhancementRegistry,
  enhancements,
} from '@civ-clone/core-religion/Enhancement';
import EnhancementOffer from '@civ-clone/core-religion/EnhancementOffer';
import FoundsReligions from '@civ-clone/core-religion/Rules/FoundsReligions';
import { missionarySpreads } from '../MissionarySpreads';
import chooseBeliefs from './choosing';
import { typeNameOf } from '@civ-clone/core-data-object/DataObject';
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
import {
  BuildableInstance,
  IBuildable,
} from '@civ-clone/core-city-build/Buildable';
import Build from '@civ-clone/core-city-build/Rules/Build';
import { buildRulesFor } from '@civ-clone/core-city-build/lib/buildRulesFor';
import Cathedral from '@civ-clone/base-city-improvement-cathedral/Cathedral';
import CityImprovement from '@civ-clone/core-city-improvement/CityImprovement';
import Temple from '@civ-clone/base-city-improvement-temple/Temple';
import {
  GatheringHallsBelief,
  OpenDoorsBelief,
} from '@civ-clone/base-religion-beliefs/Beliefs';
import GatheringHall from '../GatheringHall';
import {
  GATHERING_HALL_COST,
  OPEN_DOORS_CATHEDRAL_FAITH,
  OPEN_DOORS_TEMPLE_FAITH,
} from '../numbers';
import FoundingOffer from '@civ-clone/core-religion/FoundingOffer';
import ExtraSpreads from '../Rules/ExtraSpreads';
import FaithPrice from '../Rules/FaithPrice';
import GreatProphetPrice from '../Rules/GreatProphetPrice';
import { prophetNames } from '../prophetNames';
import { ProphetsBornRegistry, prophetsBorn } from '../ProphetsBorn';
import GreatProphet from '../GreatProphet';
import Missionary from '../Missionary';
import Inquisitor from '../Inquisitor';
import { extinguishedHolyCities } from '../ExtinguishedHolyCity';
import ExtinguishedHolyCity from '../ExtinguishedHolyCity';
import { lastingPressures } from '../LastingPressure';
import Unit from '@civ-clone/core-unit/Unit';
import MajorityChanged from '@civ-clone/core-religion/Rules/MajorityChanged';
import { cityMajorities } from '@civ-clone/core-religion/CityMajority';
import Game from '@civ-clone/core-game/Game';
import Player from '@civ-clone/core-player/Player';
import { FoundingKind, foundingAsked } from '../FoundingAsked';
import { faithBought } from '../FaithBought';
import { UnitReligionRegistry, unitReligions } from '../UnitReligion';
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
  | 'not-a-founder'
  | 'founded'
  | 'no-city'
  | 'none-left'
  | 'faith';

// An offer made to a city, with whose it was then, and the religion a unit bought would carry.
type OfferMade = {
  carries: FoundedReligion | null;
  player: Player;
  purchase: FaithPurchase;
};

export class ReligionState {
  private _beliefNeeds = new Map<BeliefType, string[]>();
  private _beliefsChanged: (() => void)[] = [];
  private _beliefWeights = new Map<BeliefType, (player: Player) => number>();
  private _enhancementOffers = new WeakMap<Player, EnhancementOffer>();
  private _enhancing = new WeakMap<Player, Unit>();
  private _game: Game;
  private _offers = new WeakMap<Player, FoundingOffer>();
  private _setsOwn = new Map<
    typeof CityImprovement,
    [number, IBuildable | null]
  >();
  private _purchases = new WeakMap<City, Map<IBuildable, OfferMade>>();
  // The holy cities a computer player has saved for the Prophet to end, and since which turn: not saved with the game.
  private _savedFor = new WeakMap<City, { player: Player; since: number }>();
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
    const pressures = this.pressures().forCity(city);

    // Nothing pressed on it, it follows nothing, whatever its size: one just founded may have none yet.
    return pressures.length === 0
      ? null
      : majority(pressures, this.size(city), PRESSURE_PER_CITIZEN);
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
        ? GREAT_PROPHET_SPREADS +
          (this.holdsFor(unit.player(), ProphetsChorusBelief)
            ? PROPHETS_CHORUS_SPREADS
            : 0)
        : this.missionarySpreads(unit.player(), this.religionOfUnit(unit))) +
      // And as many more as the rules add, as the Great Mosque of Djenné does for its city's.
      this._game.rules
        .process(ExtraSpreads, unit)
        .reduce((total: number, extra: number): number => total + extra, 0)
    );
  }

  /** What each spread of `unit`, a Missionary or a Great Prophet, presses on the city. */
  pressureOf(unit: Missionary): number {
    const prophet = unit instanceof GreatProphet;

    return Math.round(
      (prophet ? GREAT_PROPHET_PRESSURE : MISSIONARY_PRESSURE) *
        (prophet && this.holdsFor(unit.player(), ChosenVoiceBelief)
          ? 1 + CHOSEN_VOICE_PERCENT / 100
          : 1) *
        (!prophet && this.holds(this.religionOfUnit(unit), BurningZealBelief)
          ? 1 + BURNING_ZEAL_PERCENT / 100
          : 1)
    );
  }

  /**
   * Gives `belief` a weight of its own, for a computer player choosing among beliefs: a number, or worked out for the
   *  player choosing. More is wanted more.
   */
  weigh(
    belief: BeliefType,
    weight: number | ((player: Player) => number)
  ): void {
    this._beliefWeights.set(
      belief,
      typeof weight === 'number' ? () => weight : weight
    );
  }

  /** How much `player` wants `belief`: its own weight, its weight in BELIEF_WEIGHTS, or BELIEF_WEIGHT. */
  beliefWeight(belief: BeliefType, player: Player): number {
    return (
      this._beliefWeights.get(belief)?.(player) ??
      BELIEF_WEIGHTS[typeNameOf(belief)] ??
      BELIEF_WEIGHT
    );
  }

  /** What `player` chooses from `offered` for `picks`: the beliefs they want most, one each. */
  chooseBeliefs(
    picks: (BeliefKind | null)[],
    offered: BeliefType[],
    player: Player
  ): BeliefType[] {
    return chooseBeliefs(picks, offered, (belief) =>
      this.beliefWeight(belief, player)
    );
  }

  /** What `player` would found a religion with now: the founding beliefs they want most, one of each kind left. */
  foundingChoice(player: Player): BeliefType[] {
    const left = this.foundingBeliefsLeft();

    return this.chooseBeliefs(foundingPicks(left), left, player);
  }

  /**
   * What `unit` spreading `religion` presses on `city`: its own pressure (`pressureOf`), less where the city follows
   *  another religion that holds Watchful Elders.
   */
  spreadPressure(
    unit: Missionary,
    city: City,
    religion: FoundedReligion
  ): number {
    const follows = this.majority(city);

    return Math.round(
      this.pressureOf(unit) *
        (follows !== null &&
        follows !== religion &&
        this.holds(follows, WatchfulEldersBelief)
          ? 1 - WATCHFUL_ELDERS_PERCENT / 100
          : 1)
    );
  }

  /** The religion `player` founded, if any. */
  religionOf(player: Player): FoundedReligion | null {
    return this.founded().byFounder(player);
  }

  unitReligions(): UnitReligionRegistry {
    return this._game.extension(unitReligions);
  }

  /**
   * The religion `unit` carries, which it spreads, if any: a Great Prophet its player's own; a Missionary or an
   *  Inquisitor what its city followed when it was made, or, where that isn't known (one made where nothing was followed, or from a save from
   *  before it was kept), its player's own.
   */
  religionOfUnit(unit: Unit): FoundedReligion | null {
    return (
      (unit instanceof GreatProphet ? null : this.unitReligions().of(unit)) ??
      this.religionOf(unit.player())
    );
  }

  /**
   * How many Missionaries of `religion` `player` has, counting those their cities following it are building: not Great
   *  Prophets, which come besides them, nor Missionaries of another religion, which take none of its places.
   */
  missionariesOf(player: Player, religion: FoundedReligion): number {
    return (
      this._game.units
        .getByPlayer(player)
        .filter(
          (unit): boolean =>
            unit instanceof Missionary &&
            !(unit instanceof GreatProphet) &&
            !unit.destroyed() &&
            this.religionOfUnit(unit) === religion
        ).length +
      this.cities(player).filter(
        (city): boolean =>
          this._game.cityBuilds.getByCity(city).building()?.item() ===
            Missionary && this.majority(city) === religion
      ).length
    );
  }

  /**
   * Whether a computer player would have `religion` spread to `city`: one not following it, nor guarded against it, and,
   *  for a religion that isn't their own, not following their own either.
   */
  worthSpreading(
    player: Player,
    religion: FoundedReligion,
    city: City
  ): boolean {
    const follows = this.majority(city);

    return (
      follows !== religion &&
      (follows === null || follows !== this.religionOf(player)) &&
      !this.guarded(city, religion)
    );
  }

  /** Every player's Inquisitors, by the religion each is recorded as carrying. */
  inquisitors(): Unit[] {
    return this.unitReligions()
      .entries()
      .map((carried) => carried.unit())
      .filter((unit) => unit instanceof Inquisitor && !unit.destroyed());
  }

  /** The Inquisitors of `city`'s player standing in it or beside it. */
  guards(city: City): Unit[] {
    const tile = city.tile();

    return this.inquisitors().filter(
      (unit) =>
        unit.player() === city.player() &&
        (unit.tile() === tile || unit.tile().isNeighbourOf(tile))
    );
  }

  /** Whether an Inquisitor of another religion keeps `religion` from being spread in `city`. */
  guarded(city: City, religion: FoundedReligion): boolean {
    return this.guards(city).some(
      (unit) => this.religionOfUnit(unit) !== religion
    );
  }

  /** The religions other than `religion` that any of `city`'s citizens follow, the most followed first. */
  otherReligions(city: City, religion: FoundedReligion): FoundedReligion[] {
    return this.othersFollowed(city, religion).map(
      (following) => following.religion
    );
  }

  private othersFollowed(
    city: City,
    religion: FoundedReligion
  ): { religion: FoundedReligion; followers: number }[] {
    const pressures = this.pressures().forCity(city);

    return pressures.length === 0
      ? []
      : followers(pressures, this.size(city), PRESSURE_PER_CITIZEN)
          .filter(
            (following) =>
              following.religion !== religion && following.followers > 0
          )
          .sort((a, b) => b.followers - a.followers);
  }

  /**
   * Whether `city` has enough of other religions for an Inquisitor of `religion` to be worth using on it: it follows another religion, or enough of
   *  its citizens do (HERESY_WORTH_PERCENT).
   */
  heretical(city: City, religion: FoundedReligion): boolean {
    const others = this.othersFollowed(city, religion);

    if (others.length === 0) {
      return false;
    }

    const follows = this.majority(city);

    return (
      (follows !== null && follows !== religion) ||
      others.reduce((sum, { followers }) => sum + followers, 0) * 100 >=
        this.size(city) * HERESY_WORTH_PERCENT
    );
  }

  /**
   * Whether a computer player who holds `city` spends an Inquisitor of `religion` on it: one that's `heretical`, but not a
   *  holy city they've taken, which presses its own religion on itself again each turn until a Great Prophet ends that
   *  (`extinguish`), whose price the Inquisitors' would eat.
   */
  worthCleansing(city: City, religion: FoundedReligion): boolean {
    return (
      this.heretical(city, religion) &&
      this.holyTo(city).every((holy) => holy === religion)
    );
  }

  /** Whether a Missionary or a Great Prophet has spread a religion other than `religion` in `city`. */
  preachedTo(city: City, religion: FoundedReligion): boolean {
    return this._game
      .extension(lastingPressures)
      .entries()
      .some(
        (lasting) =>
          lasting.city() === city &&
          lasting.religion() !== religion &&
          lasting.value() > 0
      );
  }

  /** Every religion but `religion` loses all its hold on `city`, what lasts of it included. */
  removeHeresy(city: City, religion: FoundedReligion): void {
    this.pressures()
      .forCity(city)
      .filter((pressure) => pressure.religion() !== religion)
      .forEach((pressure) => this.pressures().unregister(pressure));

    const lasting = this._game.extension(lastingPressures);

    lasting.unregister(
      ...lasting
        .entries()
        .filter(
          (other) => other.city() === city && other.religion() !== religion
        )
    );
    this.refresh(city);
  }

  /** `religion`'s holy city, while it is still one: not once extinguished (`extinguish`), nor destroyed. */
  holyCityOf(religion: FoundedReligion): City | null {
    const city = religion.holyCity();

    return city.destroyed() ||
      this._game.extension(extinguishedHolyCities).has(religion)
      ? null
      : city;
  }

  /** Where `player`'s Great Prophets of `religion` are born: its holy city, or, not holding that, their oldest city. */
  prophetsCity(player: Player, religion: FoundedReligion): City | null {
    const holyCity = this.holyCityOf(religion);

    return holyCity !== null && holyCity.player() === player
      ? holyCity
      : this.cities(player)[0] ?? null;
  }

  /** The religions `city` is the holy city of. */
  holyTo(city: City): FoundedReligion[] {
    return this.founded()
      .entries()
      .filter((religion) => this.holyCityOf(religion) === city);
  }

  /** The religion `city` is the holy city of that its player didn't found, if any. */
  takenHolyCityOf(city: City): FoundedReligion | null {
    return (
      this.holyTo(city).find(
        (religion) => religion.founder() !== city.player()
      ) ?? null
    );
  }

  /** `player`'s cities that are the holy city of a religion they didn't found, where they founded one themselves. */
  extinguishable(player: Player): City[] {
    return this.religionOf(player) === null
      ? []
      : this.founded()
          .entries()
          .filter((religion) => religion.founder() !== player)
          .map((religion) => this.holyCityOf(religion))
          .filter(
            (city, index, all): city is City =>
              city !== null &&
              city.player() === player &&
              all.indexOf(city) === index
          );
  }

  /**
   * Whether `player`, a computer one, spends no faith on Missionaries or Inquisitors, but keeps it for the Great Prophet
   *  that ends a holy city they've taken: one on the land it's born on, for it to walk to. That city presses its
   *  religion on itself and on their cities near it each turn, so there'd always be one more to buy, and never the faith
   *  for the Prophet. For `TURNS_SAVED_FOR_PROPHET` turns from when they first save for each, and no longer.
   */
  savingForProphet(player: Player): boolean {
    const taken = this.extinguishable(player),
      religion = taken.length === 0 ? null : this.religionOf(player),
      born = religion === null ? null : this.prophetsCity(player, religion),
      landOf = (city: City) => this._game.landMasses.getByTile(city.tile()),
      land = born === null ? null : landOf(born),
      turn = this._game.turn.value();

    return (
      land !== null &&
      taken
        .filter((city) => landOf(city) === land)
        .some((city) => {
          const known = this._savedFor.get(city),
            since = known?.player === player ? known.since : turn;

          this._savedFor.set(city, { player, since });

          return turn < since + TURNS_SAVED_FOR_PROPHET;
        })
    );
  }

  /**
   * `city` is the holy city of `religion` no more, for good, and those in it who followed `religion` follow `by`: all its
   *  hold there passes to `by`, and lasts, as what a Great Prophet spreads does. Elsewhere `religion` carries on.
   */
  extinguish(city: City, religion: FoundedReligion, by: FoundedReligion): void {
    const ended = this._game.extension(extinguishedHolyCities),
      lasting = this._game.extension(lastingPressures),
      pressure = this.pressures()
        .forCity(city)
        .find((pressure) => pressure.religion() === religion);

    if (!ended.has(religion)) {
      ended.register(new ExtinguishedHolyCity(religion, this._turn(), ended));
    }

    lasting.unregister(
      ...lasting
        .entries()
        .filter(
          (other) => other.city() === city && other.religion() === religion
        )
    );

    if (pressure !== undefined) {
      this.pressures().unregister(pressure);
      this.pressures().add(city, by, pressure.value());
      lasting.add(city, by, pressure.value());
    }

    this.refresh(city);
  }

  /** Whether the religion `player` founded holds `belief`. */
  holdsFor(player: Player, belief: BeliefType): boolean {
    return this.holds(this.religionOf(player), belief);
  }

  /** How near, in squares, cities following `religion` press it on other cities. */
  neighbourDistance(religion: FoundedReligion): number {
    return this.holds(religion, LongRoadsBelief)
      ? LONG_ROADS_DISTANCE
      : NEIGHBOUR_DISTANCE;
  }

  /** What `player` pays in faith for `item`, whose listed price is `listed`: as the rules have it (`FaithPrice`). */
  price(player: Player, item: Function, listed: number): number {
    return Math.round(
      this._game.rules
        .process(FaithPrice, listed, player, item)
        .reduce((price: number, ratio: number): number => price * ratio, listed)
    );
  }

  /** What a Missionary of `religion`, their own unless given, costs `player` bought with faith. */
  missionaryFaithCost(
    player: Player,
    religion: FoundedReligion | null = this.religionOf(player)
  ): number {
    return this.price(
      player,
      Missionary,
      Math.round(
        MISSIONARY_FAITH_COST *
          (this.holds(religion, HumbleOrdersBelief)
            ? 1 - HUMBLE_ORDERS_PERCENT / 100
            : 1)
      )
    );
  }

  /** What an Inquisitor of `religion` costs `player`, which only faith buys. */
  inquisitorFaithCost(player: Player, religion: FoundedReligion): number {
    return this.price(
      player,
      Inquisitor,
      Math.round(
        INQUISITOR_FAITH_COST *
          (this.holds(religion, HumbleOrdersBelief)
            ? 1 - HUMBLE_ORDERS_PERCENT / 100
            : 1)
      )
    );
  }

  prophetsBorn(): ProphetsBornRegistry {
    return this._game.extension(prophetsBorn);
  }

  /**
   * A Great Prophet born in `city`, of its player's faith or given to them, counted, and given the next name no other in
   *  the game has had, until they have all been given.
   */
  bearProphet(city: City, ofFaith: boolean): GreatProphet {
    const born = this.prophetsBorn(),
      prophet = GreatProphet.build(
        city,
        this._game.rules
      ) as unknown as GreatProphet,
      name = prophetNames[born.total()];

    born.add(city.player(), ofFaith);

    if (name !== undefined && prophet.name() === null) {
      prophet.setName(name);
    }

    return prophet;
  }

  /**
   * The faith at which a Great Prophet is born to `player`, the founder of a religion: dearer for each they've had born of
   *  it (`GreatProphetPrice`), less a share with Chosen Voice, as they pay it (`price`).
   */
  greatProphetFaith(player: Player): number {
    const had = this.prophetsBorn().ofFaith(player),
      [listed = greatProphetPrice(had)] = this._game.rules.process(
        GreatProphetPrice,
        player,
        had
      );

    return this.price(
      player,
      GreatProphet,
      Math.round(
        listed *
          (this.holdsFor(player, ChosenVoiceBelief)
            ? 1 - CHOSEN_VOICE_DISCOUNT_PERCENT / 100
            : 1)
      )
    );
  }

  /** How many times each of `player`'s Missionaries of `religion`, their own unless given, can spread it. */
  missionarySpreads(
    player: Player,
    religion: FoundedReligion | null = this.religionOf(player)
  ): number {
    return (
      MISSIONARY_SPREADS +
      (this.belief(player) === WanderingTeachersBelief
        ? WANDERING_TEACHERS_SPREADS
        : 0) +
      (this.holds(religion, RetoldTalesBelief) ? RETOLD_TALES_SPREADS : 0)
    );
  }

  /** What founding the next pantheon costs `player`. */
  pantheonCost(player: Player): number {
    return this.price(player, Pantheon, this.listedPantheonCost());
  }

  /**
   * The next pantheon's listed price, whoever founds it: more for each founded by those who found them
   *  (`foundsReligions`).
   */
  listedPantheonCost(): number {
    return (
      FIRST_PANTHEON_COST +
      NEXT_PANTHEON_COST *
        this.pantheons()
          .entries()
          .filter((pantheon) => this.foundsReligions(pantheon.player())).length
    );
  }

  /** Calls `listener` each time a pantheon is founded, or a religion founded or enhanced, so beliefs are held. */
  whenBeliefsChange(listener: () => void): void {
    this._beliefsChanged.push(listener);
  }

  private beliefsChanged(): void {
    this._beliefsChanged.forEach((listener) => listener());
  }

  /**
   * Says `belief` does something only where the game has one of the terrain features `features` names, as Civ2's
   *  Buffalo, which Civ1 hasn't: it's offered only in a game that has one.
   */
  needs(belief: BeliefType, features: string[]): void {
    this._beliefNeeds.set(belief, features);
  }

  /**
   * Whether `belief` does something in this game: it needs nothing, or the game has a terrain feature it needs. A game
   *  that says nothing of its terrain features (`availableTerrainFeatures`) is taken to have them all.
   */
  available(belief: BeliefType): boolean {
    const needs = this._beliefNeeds.get(belief);

    if (needs === undefined) {
      return true;
    }

    const features = this._game.availableTerrainFeatures
      .entries()
      .map((Feature) => typeNameOf(Feature as never));

    return (
      features.length === 0 || needs.some((name) => features.includes(name))
    );
  }

  /** The pantheon beliefs not yet taken, which a pantheon founded now may be founded on, of those that do something. */
  private pantheonBeliefsLeft(): BeliefType[] {
    return this._game
      .extension(pantheonBeliefs)
      .entries()
      .filter(
        (belief) =>
          this.available(belief) &&
          (!PANTHEON_BELIEFS_EXCLUSIVE ||
            this.pantheons().byBelief(belief).length === 0)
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
   *  taken, or they haven't the faith. The barbarians found none, nor does a player who isn't one of those who do
   *  (`foundsReligions`).
   */
  pantheonRefusal(player: Player): FoundingRefusal | null {
    if (isBarbarian(player)) {
      return 'barbarian';
    }

    if (!this.foundsReligions(player)) {
      return 'not-a-founder';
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

    if (this.store(player).value() < this.pantheonCost(player)) {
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

    const cost = this.pantheonCost(player),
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
    const cost = this.pantheonCost(player);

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
    this.beliefsChanged();

    return pantheon;
  }

  heldBeliefs(): HeldBeliefRegistry {
    return this._game.extension(heldBeliefs);
  }

  /** The religion beliefs no religion holds yet, which a religion founded now may be founded with, of those that do something. */
  religionBeliefsLeft(): BeliefType[] {
    const held = this.heldBeliefs();

    return this._game
      .extension(religionBeliefs)
      .entries()
      .filter((belief) => !held.isHeld(belief) && this.available(belief));
  }

  /**
   * The religion beliefs a religion founded now may be founded with: those no religion holds yet, but enhancer beliefs,
   *  which come with enhancing.
   */
  foundingBeliefsLeft(): BeliefType[] {
    return this.religionBeliefsLeft().filter(
      (belief) => kindOf(belief) !== 'enhancer'
    );
  }

  /** Whether `religion` holds `belief`. */
  holds(religion: FoundedReligion | null, belief: BeliefType): boolean {
    return this.heldBeliefs().holds(religion, belief);
  }

  /**
   * What `city` can buy with its player's faith now, and for how much: a Missionary, in a city following a
   *  religion, whoever founded it, and an Inquisitor too, once that religion is enhanced; in one following a religion holding Open Doors, the set's Temple, then its Cathedral,
   *  where the set lets the city build it and it has none; and with Gathering Halls, a Gathering Hall, where it has
   *  none. Each only while the player has the faith.
   */
  private offersIn(city: City): [IBuildable, number][] {
    if (city.destroyed()) {
      return [];
    }

    const player = city.player(),
      faith = this.store(player).value(),
      // As cheap as it is for any religion, until what the city follows is known.
      cheapest = this.founded()
        .entries()
        .find(
          (founded, index, all) =>
            this.holds(founded, HumbleOrdersBelief) || index === all.length - 1
        ),
      missionaryLeast = this.missionaryFaithCost(player, cheapest ?? null),
      inquisitorLeast =
        cheapest === undefined
          ? Infinity
          : this.inquisitorFaithCost(player, cheapest),
      templeCost = this.price(player, Temple, OPEN_DOORS_TEMPLE_FAITH),
      cathedralCost = this.price(player, Cathedral, OPEN_DOORS_CATHEDRAL_FAITH),
      hallCost = this.price(player, GatheringHall, GATHERING_HALL_COST);

    // The cheap check first: with too little faith for anything, nothing is worked out.
    if (
      faith <
      Math.min(
        missionaryLeast,
        inquisitorLeast,
        templeCost,
        cathedralCost,
        hallCost
      )
    ) {
      return [];
    }

    const follows = this.majority(city),
      offers: [IBuildable, number][] = [];

    if (follows !== null) {
      offers.push([Missionary, this.missionaryFaithCost(player, follows)]);

      if (this.enhancements().isEnhanced(follows)) {
        offers.push([Inquisitor, this.inquisitorFaithCost(player, follows)]);
      }
    }

    if (
      faith >= Math.min(templeCost, cathedralCost) &&
      this.holds(follows, OpenDoorsBelief)
    ) {
      const has = (Building: typeof CityImprovement): boolean =>
          this._game.cityImprovements
            .getByCity(city)
            .some((improvement) => improvement instanceof Building),
        next = !has(Temple)
          ? ([Temple, templeCost] as const)
          : !has(Cathedral)
          ? ([Cathedral, cathedralCost] as const)
          : null,
        Item = next === null ? null : this.setsOwn(next[0]);

      if (next !== null && Item !== null && this.canBuild(city, Item)) {
        offers.push([Item, next[1]]);
      }
    }

    // Gathering Halls: a hall only faith buys, which the set needn't know.
    if (
      faith >= hallCost &&
      this.holds(follows, GatheringHallsBelief) &&
      !this._game.cityImprovements
        .getByCity(city)
        .some((improvement) => improvement instanceof GatheringHall) &&
      this.canBuild(city, GatheringHall)
    ) {
      offers.push([GatheringHall, hallCost]);
    }

    return offers.filter(([, cost]) => faith >= cost);
  }

  /**
   * The set's own `Building`: the build item that is it, or extends it, if the set has one; the most derived, where
   *  more than one does. Worked out again only when the build items change.
   */
  private setsOwn(Building: typeof CityImprovement): IBuildable | null {
    const entries = this._game.availableCityBuildItems.entries(),
      known = this._setsOwn.get(Building);

    if (known !== undefined && known[0] === entries.length) {
      return known[1];
    }

    const candidates = (entries as unknown as Function[]).filter(
        (Item) => Item === Building || Item.prototype instanceof Building
      ),
      found =
        (candidates.find(
          (Item) =>
            !candidates.some(
              (other) => other !== Item && other.prototype instanceof Item
            )
        ) as unknown as IBuildable | undefined) ?? null;

    this._setsOwn.set(Building, [entries.length, found]);

    return found;
  }

  /** Whether the set's rules let `city` build `Item` now, without asking about every other item. */
  private canBuild(city: City, Item: IBuildable): boolean {
    return buildRulesFor(this._game.rules.get(Build), Item as never)
      .filter((rule) => rule.validate(city, Item as never))
      .every((rule) => rule.process(city, Item as never).validate());
  }

  /**
   * What `city` is offered to buy with its player's faith, each the same `FaithPurchase` for as long as its item, its
   *  cost and whose the city is stay the same, and, for a Missionary or an Inquisitor, the religion it would carry, so a client can name
   *  it by its id, and buys what it was shown.
   */
  purchasesIn(city: City): FaithPurchase[] {
    const offers = this.offersIn(city),
      player = city.player(),
      known = this._purchases.get(city) ?? new Map<IBuildable, OfferMade>(),
      kept = new Map<IBuildable, OfferMade>(),
      purchases = offers.map(([Item, cost]) => {
        const carries =
            Item === Missionary || Item === Inquisitor
              ? this.majority(city)
              : null,
          existing = known.get(Item),
          purchase =
            existing !== undefined &&
            existing.purchase.cost() === cost &&
            existing.player === player &&
            existing.carries === carries
              ? existing.purchase
              : new FaithPurchase(city, Item, cost);

        kept.set(Item, { carries, player, purchase });

        return purchase;
      });

    if (kept.size === 0) {
      this._purchases.delete(city);
    } else {
      this._purchases.set(city, kept);
    }

    return purchases;
  }

  /** The Missionary `city` is offered to buy with its player's faith, if any (`purchasesIn`). */
  purchase(city: City): FaithPurchase | null {
    return (
      this.purchasesIn(city).find(
        (purchase) => purchase.item() === Missionary
      ) ?? null
    );
  }

  /** Everything `player`'s cities can buy with faith now. */
  purchases(player: Player): FaithPurchase[] {
    return this.cities(player).flatMap((city) => this.purchasesIn(city));
  }

  /**
   * Buys `purchase` for `player`, if it's still one of the city's offers and the city is still theirs: spends the
   *  faith, and the item is made in the city, as if built there. A building bought is no longer built there too, and
   *  is recorded as bought with faith, so it sells for nothing. What was made, or null.
   */
  buy(player: Player, purchase: FaithPurchase): BuildableInstance | null {
    const city = purchase.city();

    if (
      city.player() !== player ||
      !this.purchasesIn(city).includes(purchase) ||
      !this.store(player).spend(purchase.cost())
    ) {
      return null;
    }

    this._purchases.get(city)?.delete(purchase.item());

    const made = purchase.item().build(city, this._game.rules);

    // A building bought with faith sells for nothing (`religion:city-improvement/sell/faith-bought`).
    if (made instanceof CityImprovement) {
      this._game.extension(faithBought).add(made);

      // Nor is it built there any more. A city with no build record has nothing to stop.
      this._game.cityBuilds
        .filter((cityBuild) => cityBuild.city() === city)[0]
        ?.revalidate();
    }

    return made;
  }

  enhancements(): EnhancementRegistry {
    return this._game.extension(enhancements);
  }

  /**
   * What enhancing `religion` takes, one belief each: what completes its set, as Civilization V's has a founder belief,
   *  two follower beliefs and an enhancer belief. A religion founded with one belief, as before beliefs had kinds, is
   *  offered the rest of the set. None once it is enhanced.
   */
  enhancementPicks(religion: FoundedReligion): BeliefKind[] {
    if (this.enhancements().isEnhanced(religion)) {
      return [];
    }

    const held = this.heldBeliefs().byReligion(religion).map(kindOf),
      count = (kind: BeliefKind): number =>
        held.filter((heldKind) => heldKind === kind).length;

    return [
      ...(count('founder') === 0 ? ['founder' as const] : []),
      ...new Array(Math.max(0, 2 - count('follower'))).fill(
        'follower' as const
      ),
      ...(count('enhancer') === 0 ? ['enhancer' as const] : []),
    ];
  }

  /**
   * The beliefs `religion` may be enhanced with: those of the kinds it takes that no religion holds yet, but the founder
   *  and follower beliefs kept for the religions still to be founded.
   */
  enhancementBeliefs(religion: FoundedReligion): BeliefType[] {
    const picks = this.enhancementPicks(religion),
      left = this.religionBeliefsLeft(),
      reserved = this.religionsLeft(),
      // A founder or follower belief is kept for each religion still to be founded, so enhancing early never leaves a
      //  religion founded later without one.
      spare = (kind: BeliefKind): boolean =>
        kind === 'enhancer' ||
        left.filter((belief) => kindOf(belief) === kind).length > reserved;

    return left.filter((belief) => {
      const kind = kindOf(belief)!;

      return picks.includes(kind) && spare(kind);
    });
  }

  /**
   * Whether `unit` can enhance its player's religion now: a Great Prophet that hasn't spread it yet, in or beside its
   *  holy city while they hold it, the religion not yet enhanced and a belief left to enhance it with.
   */
  canEnhance(unit: Unit): boolean {
    const religion = this.religionOf(unit.player());

    if (
      religion === null ||
      !(unit instanceof GreatProphet) ||
      unit.destroyed() ||
      this.enhancementBeliefs(religion).length === 0
    ) {
      return false;
    }

    const holyCity = this.holyCityOf(religion);

    return (
      holyCity !== null &&
      holyCity.player() === unit.player() &&
      (unit.tile() === holyCity.tile() ||
        unit.tile().isNeighbourOf(holyCity.tile())) &&
      this.unspent(unit)
    );
  }

  /** Whether `unit`, a Missionary or a Great Prophet, hasn't spread its religion yet. */
  unspent(unit: Unit): boolean {
    return !this._game
      .extension(missionarySpreads)
      .entries()
      .some((spreads) => spreads.unit() === unit && spreads.used() > 0);
  }

  /** The unit `player` has set out to enhance their religion with, until they answer or it no longer can. */
  enhancing(player: Player): Unit | null {
    const unit = this._enhancing.get(player) ?? null;

    if (unit !== null && !this.canEnhance(unit)) {
      this.declineEnhancement(player);

      return null;
    }

    return unit;
  }

  /** `unit` sets out to enhance its player's religion, if it can: its player is then asked what with. */
  requestEnhancement(unit: Unit): void {
    if (this.canEnhance(unit)) {
      this._enhancing.set(unit.player(), unit);
    }
  }

  /**
   * What `player` is offered to enhance their religion with, by the unit they set out to with, as the same
   *  `EnhancementOffer` for as long as it stays the same; none once that unit can no longer enhance it.
   */
  enhancementOffer(player: Player): EnhancementOffer | null {
    const unit = this.enhancing(player),
      religion = this.religionOf(player);

    if (unit === null || religion === null || !this.canEnhance(unit)) {
      this._enhancing.delete(player);
      this._enhancementOffers.delete(player);

      return null;
    }

    const picks = this.enhancementPicks(religion),
      beliefs = this.enhancementBeliefs(religion),
      known = this._enhancementOffers.get(player),
      same = <T>(list: T[], other: T[]): boolean =>
        list.length === other.length &&
        list.every((item, index) => item === other[index]);

    if (
      known !== undefined &&
      known.unit() === unit &&
      same(known.picks(), picks) &&
      same(known.beliefs(), beliefs)
    ) {
      return known;
    }

    const offer = new EnhancementOffer(religion, unit, beliefs, picks);

    this._enhancementOffers.set(player, offer);

    return offer;
  }

  /** Not now: `player` no longer sets out to enhance their religion, and keeps the unit. */
  declineEnhancement(player: Player): void {
    this._enhancing.delete(player);
    this._enhancementOffers.delete(player);
  }

  /**
   * Enhances `player`'s religion with `beliefs`, if `offer` is still what they're offered and they fill it: the unit is
   *  used up. The enhancement, or null.
   */
  enhance(
    player: Player,
    offer: EnhancementOffer,
    beliefs: BeliefType[]
  ): Enhancement | null {
    if (this.enhancementOffer(player) !== offer || !offer.accepts(beliefs)) {
      return null;
    }

    const religion = offer.religion(),
      held = this.heldBeliefs(),
      registry = this.enhancements(),
      enhancement = new Enhancement(religion, this._turn(), registry);

    beliefs.forEach((belief) =>
      held.register(new HeldBelief(religion, belief, held))
    );
    registry.register(enhancement);
    this.beliefsChanged();
    this.declineEnhancement(player);
    offer.unit().destroy();

    return enhancement;
  }

  /** What founding the next religion costs `player`: more for each founded by those who found them (`foundsReligions`). */
  foundingCost(player: Player): number {
    return this.price(
      player,
      FoundedReligion,
      FIRST_FOUNDING_COST +
        NEXT_FOUNDING_COST *
          this.founded()
            .entries()
            .filter((founded) => this.foundsReligions(founded.founder())).length
    );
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

    const cost = this.foundingCost(player),
      beliefs = this.foundingBeliefsLeft(),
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

  /** Whether `player` is one of those who found pantheons and religions: unless a rule says not (`FoundsReligions`). */
  foundsReligions(player: Player): boolean {
    return this._game.rules
      .process(FoundsReligions, player)
      .every((founds) => founds);
  }

  /**
   * How many religions the game can have: half its players holding a city, rounded up, and one more. Those who found none
   *  don't count, and a religion one of them founded before the rules said so (in an older save) is over and above it,
   *  so that it takes no other player's place.
   */
  religionsAllowed(): number {
    return (
      maxReligions(
        this._game.players
          .entries()
          .filter(
            (candidate) =>
              !isBarbarian(candidate) &&
              this.cities(candidate).length > 0 &&
              this.foundsReligions(candidate)
          ).length
      ) +
      this.founded()
        .entries()
        .filter((founded) => !this.foundsReligions(founded.founder())).length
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
   *  world has all the religions it can have, or they haven't the faith. The barbarians found none, nor does a player
   *  who isn't one of those who do (`foundsReligions`).
   */
  foundingRefusal(player: Player): FoundingRefusal | null {
    const founded = this.founded();

    if (isBarbarian(player)) {
      return 'barbarian';
    }

    if (!this.foundsReligions(player)) {
      return 'not-a-founder';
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

    if (this.store(player).value() < this.foundingCost(player)) {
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
    const left = this.foundingBeliefsLeft(),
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

    if (!this.store(player).spend(this.foundingCost(player))) {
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
    this.beliefsChanged();
    this.refresh(holyCity);

    return foundedReligion;
  }
}

export default ReligionState;
