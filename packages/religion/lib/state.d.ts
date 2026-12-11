import Pantheon, { PantheonRegistry } from '@civ-clone/core-religion/Pantheon';
import { BeliefType } from '@civ-clone/core-religion/Belief';
import PantheonOffer from '@civ-clone/core-religion/PantheonOffer';
import { HeldBeliefRegistry } from '@civ-clone/core-religion/HeldBelief';
import FoundedReligion, {
  FoundedReligionRegistry,
} from '@civ-clone/core-religion/FoundedReligion';
import { ReligionType } from '@civ-clone/core-religion/Religion';
import City from '@civ-clone/core-city/City';
import { CityPressureRegistry } from '@civ-clone/core-religion/CityPressure';
import { FaithStore } from '@civ-clone/base-yield-faith/FaithStore';
import FaithPurchase from '@civ-clone/core-religion/FaithPurchase';
import FoundingOffer from '@civ-clone/core-religion/FoundingOffer';
import Missionary from '../Missionary';
import Unit from '@civ-clone/core-unit/Unit';
import Game from '@civ-clone/core-game/Game';
import Player from '@civ-clone/core-player/Player';
import { FoundingKind } from '../FoundingAsked';
/** The religion state of `game`, once its rules are registered. */
export declare const stateOf: (game: Game) => ReligionState | null;
export type { FoundingKind } from '../FoundingAsked';
/** Why a player can't found a pantheon or a religion now. */
export type FoundingRefusal =
  | 'barbarian'
  | 'founded'
  | 'no-city'
  | 'none-left'
  | 'faith';
export declare class ReligionState {
  private _game;
  private _offers;
  private _purchases;
  private _pantheonOffers;
  private _turn;
  constructor(game: Game, turn: () => number);
  /**
   * Whether `player` has been asked whether to found `kind`, and answered: once each, the first time they could, as a
   *  question they must answer (`PantheonOffered`, `ReligionOffered`), and a standing offer after. Saved
   *  (`FoundingAsked`).
   */
  asked(player: Player, kind: FoundingKind): boolean;
  /** `player` has answered whether to found `kind`: from now on it is a standing offer. */
  answered(player: Player, kind: FoundingKind): void;
  founded(): FoundedReligionRegistry;
  pressures(): CityPressureRegistry;
  store(player: Player): FaithStore;
  size(city: City): number;
  /** The religion `city` follows, if any. */
  majority(city: City): FoundedReligion | null;
  /** How many of `city`'s citizens follow `religion`. */
  followersOf(city: City, religion: FoundedReligion): number;
  /** `player`'s cities, without those destroyed, which the registry keeps. */
  cities(player: Player): City[];
  /**
   * Whether `city` follows another religion than it was last known to, as `MajorityChanged` says to the rules if so.
   *  Called wherever its pressure changes, and each turn for a city that grew or shrank since.
   */
  refresh(city: City): void;
  pantheons(): PantheonRegistry;
  /** The belief `player`'s pantheon holds, if they have one. */
  belief(player: Player): BeliefType | null;
  /** How many times `unit`, a Missionary or a Great Prophet, can spread its religion. */
  spreadsOf(unit: Missionary): number;
  /** What each spread of `unit`, a Missionary or a Great Prophet, presses on the city. */
  pressureOf(unit: Missionary): number;
  /** How many times each of `player`'s Missionaries can spread their religion. */
  missionarySpreads(player: Player): number;
  /** What founding the next pantheon costs. */
  pantheonCost(): number;
  /** The pantheon beliefs not yet taken, which a pantheon founded now may be founded on. */
  private pantheonBeliefsLeft;
  /**
   * The beliefs `player` can found a pantheon on now, or null when they can't (`pantheonRefusal`): one each, while they
   *  have the faith and a belief is left to them, and none for the barbarians.
   */
  pantheonBeliefsFor(player: Player): BeliefType[] | null;
  /**
   * Why `player` can't found a pantheon now, or null when they can: they have one, they hold no city, every belief is
   *  taken, or they haven't the faith. The barbarians found none.
   */
  pantheonRefusal(player: Player): FoundingRefusal | null;
  /**
   * What `player` is offered to found a pantheon on, if anything, as the same `PantheonOffer` for as long as its
   *  beliefs and cost stay the same, as `offer` keeps a founding offer.
   */
  pantheonOffer(player: Player): PantheonOffer | null;
  /** Founds `player`'s pantheon on `belief`, if they still can: spends the faith. */
  foundPantheon(player: Player, belief: BeliefType): Pantheon | null;
  heldBeliefs(): HeldBeliefRegistry;
  /** The religion beliefs no religion holds yet, which a religion founded now may be founded with. */
  religionBeliefsLeft(): BeliefType[];
  /** Whether `religion` holds `belief`. */
  holds(religion: FoundedReligion | null, belief: BeliefType): boolean;
  /**
   * What `city` is offered to buy with its player's faith, if anything, as the same `FaithPurchase` for as long as its
   *  item and cost stay the same: a Missionary, in a city following the religion its player founded, while they have
   *  the faith.
   */
  purchase(city: City): FaithPurchase | null;
  /** The cities of `player`'s that can buy something with faith now. */
  purchases(player: Player): FaithPurchase[];
  /**
   * Buys `purchase` for `player`, if it's still the city's offer and the city is still theirs: spends the faith, and the
   *  item is made in the city, as if built there. The unit made, or null.
   */
  buy(player: Player, purchase: FaithPurchase): Unit | null;
  /** What founding the next religion costs. */
  foundingCost(): number;
  /**
   * What `player` is offered to found, if anything, as the same `FoundingOffer` for as long as its religions, cost and
   *  beliefs stay the same: a client tells an offer that has changed by its id.
   */
  offer(player: Player): FoundingOffer | null;
  /** How many religions the game can have: half its players holding a city, rounded up, and one more. */
  religionsAllowed(): number;
  /** How many more religions the world can have: no more than it has left to found. */
  religionsLeft(): number;
  /**
   * Why `player` can't found a religion now, or null when they can: they have founded one, they hold no city, the
   *  world has all the religions it can have, or they haven't the faith. The barbarians found none.
   */
  foundingRefusal(player: Player): FoundingRefusal | null;
  /**
   * The religions `player` may choose from to found now, in the order the game has them, or none when they can't
   *  (`foundingRefusal`): every one not yet founded, one each, while the world has room for more, and none for the
   *  barbarians.
   */
  religionsFor(player: Player): ReligionType[];
  /**
   * The first religion `player` may found now (`religionsFor`), which a computer player founds, or null when they
   *  can't.
   */
  offerFor(player: Player): ReligionType | null;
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
  ): FoundedReligion | null;
}
export default ReligionState;
