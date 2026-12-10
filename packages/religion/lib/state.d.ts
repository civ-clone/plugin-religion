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
import FoundingOffer from '@civ-clone/core-religion/FoundingOffer';
import Game from '@civ-clone/core-game/Game';
import Player from '@civ-clone/core-player/Player';
/** What the add-on reads of a game's religion, faith and cities: one per game. */
export declare class ReligionState {
  private _game;
  private _offers;
  private _pantheonOffers;
  private _turn;
  constructor(game: Game, turn: () => number);
  founded(): FoundedReligionRegistry;
  pressures(): CityPressureRegistry;
  store(player: Player): FaithStore;
  size(city: City): number;
  /** The religion `city` follows, if any. */
  majority(city: City): FoundedReligion | null;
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
  /** How many times each of `player`'s Missionaries can spread their religion. */
  missionarySpreads(player: Player): number;
  /** What founding the next pantheon costs. */
  pantheonCost(): number;
  /**
   * The beliefs `player` can found a pantheon on now, or null when they can't: one each, while they have the faith and
   *  a belief is left to them, and none for the barbarians.
   */
  pantheonBeliefsFor(player: Player): BeliefType[] | null;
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
  /** What founding the next religion costs. */
  foundingCost(): number;
  /**
   * What `player` is offered to found, if anything, as the same `FoundingOffer` for as long as its religion and cost
   *  stay the same: a client tells an offer that has changed by its id.
   */
  offer(player: Player): FoundingOffer | null;
  /**
   * The religion `player` would found now, or null when they can't: one each, while there are religions left, and none
   *  for the barbarians.
   */
  offerFor(player: Player): ReligionType | null;
  /**
   * Founds `religion` for `player` with `belief`, if they still can: spends the faith, and converts their oldest city
   *  standing, its holy city. Where religion beliefs are left, `belief` must be one of them; where none are, none.
   */
  found(
    player: Player,
    religion: ReligionType,
    belief: BeliefType | null
  ): FoundedReligion | null;
}
export default ReligionState;
