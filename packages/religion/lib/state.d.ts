import Pantheon, { PantheonRegistry } from '@civ-clone/core-religion/Pantheon';
import { BeliefKind, BeliefType } from '@civ-clone/core-religion/Belief';
import Enhancement, {
  EnhancementRegistry,
} from '@civ-clone/core-religion/Enhancement';
import EnhancementOffer from '@civ-clone/core-religion/EnhancementOffer';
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
import { BuildableInstance } from '@civ-clone/core-city-build/Buildable';
import FoundingOffer from '@civ-clone/core-religion/FoundingOffer';
import { ProphetsBornRegistry } from '../ProphetsBorn';
import GreatProphet from '../GreatProphet';
import Missionary from '../Missionary';
import Unit from '@civ-clone/core-unit/Unit';
import Game from '@civ-clone/core-game/Game';
import Player from '@civ-clone/core-player/Player';
import { FoundingKind } from '../FoundingAsked';
import { UnitReligionRegistry } from '../UnitReligion';
/** The religion state of `game`, once its rules are registered. */
export declare const stateOf: (game: Game) => ReligionState | null;
export type { FoundingKind } from '../FoundingAsked';
/** Why a player can't found a pantheon or a religion now. */
export type FoundingRefusal =
  | 'barbarian'
  | 'not-a-founder'
  | 'founded'
  | 'no-city'
  | 'none-left'
  | 'faith';
export declare class ReligionState {
  private _beliefNeeds;
  private _beliefsChanged;
  private _beliefWeights;
  private _enhancementOffers;
  private _enhancing;
  private _game;
  private _offers;
  private _setsOwn;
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
  /**
   * Gives `belief` a weight of its own, for a computer player choosing among beliefs: a number, or worked out for the
   *  player choosing. More is wanted more.
   */
  weigh(
    belief: BeliefType,
    weight: number | ((player: Player) => number)
  ): void;
  /** How much `player` wants `belief`: its own weight, its weight in BELIEF_WEIGHTS, or BELIEF_WEIGHT. */
  beliefWeight(belief: BeliefType, player: Player): number;
  /** What `player` chooses from `offered` for `picks`: the beliefs they want most, one each. */
  chooseBeliefs(
    picks: (BeliefKind | null)[],
    offered: BeliefType[],
    player: Player
  ): BeliefType[];
  /** What `player` would found a religion with now: the founding beliefs they want most, one of each kind left. */
  foundingChoice(player: Player): BeliefType[];
  /**
   * What `unit` spreading `religion` presses on `city`: its own pressure (`pressureOf`), less where the city follows
   *  another religion that holds Watchful Elders.
   */
  spreadPressure(
    unit: Missionary,
    city: City,
    religion: FoundedReligion
  ): number;
  /** The religion `player` founded, if any. */
  religionOf(player: Player): FoundedReligion | null;
  unitReligions(): UnitReligionRegistry;
  /**
   * The religion `unit` carries, which it spreads, if any: a Great Prophet its player's own; a Missionary or an
   *  Inquisitor what its city followed when it was made, or, where that isn't known (one made where nothing was followed, or from a save from
   *  before it was kept), its player's own.
   */
  religionOfUnit(unit: Unit): FoundedReligion | null;
  /**
   * How many Missionaries of `religion` `player` has, counting those their cities following it are building: not Great
   *  Prophets, which come besides them, nor Missionaries of another religion, which take none of its places.
   */
  missionariesOf(player: Player, religion: FoundedReligion): number;
  /**
   * Whether a computer player would have `religion` spread to `city`: one not following it, nor guarded against it, and,
   *  for a religion that isn't their own, not following their own either.
   */
  worthSpreading(
    player: Player,
    religion: FoundedReligion,
    city: City
  ): boolean;
  /** Every player's Inquisitors, by the religion each is recorded as carrying. */
  inquisitors(): Unit[];
  /** The Inquisitors of `city`'s player standing in it or beside it. */
  guards(city: City): Unit[];
  /** Whether an Inquisitor of another religion keeps `religion` from being spread in `city`. */
  guarded(city: City, religion: FoundedReligion): boolean;
  /** The religions other than `religion` that any of `city`'s citizens follow, the most followed first. */
  otherReligions(city: City, religion: FoundedReligion): FoundedReligion[];
  private othersFollowed;
  /**
   * Whether `city` has enough of other religions for an Inquisitor of `religion` to be worth using on it: it follows another religion, or enough of
   *  its citizens do (HERESY_WORTH_PERCENT).
   */
  heretical(city: City, religion: FoundedReligion): boolean;
  /**
   * Whether a computer player who holds `city` spends an Inquisitor of `religion` on it: one that's `heretical`, but not a
   *  holy city they've taken, which presses its own religion on itself again each turn until a Great Prophet ends that
   *  (`extinguish`), whose price the Inquisitors' would eat.
   */
  worthCleansing(city: City, religion: FoundedReligion): boolean;
  /** Whether a Missionary or a Great Prophet has spread a religion other than `religion` in `city`. */
  preachedTo(city: City, religion: FoundedReligion): boolean;
  /** Every religion but `religion` loses all its hold on `city`, what lasts of it included. */
  removeHeresy(city: City, religion: FoundedReligion): void;
  /** `religion`'s holy city, while it is still one: not once extinguished (`extinguish`), nor destroyed. */
  holyCityOf(religion: FoundedReligion): City | null;
  /** Where `player`'s Great Prophets of `religion` are born: its holy city, or, not holding that, their oldest city. */
  prophetsCity(player: Player, religion: FoundedReligion): City | null;
  /** The religions `city` is the holy city of. */
  holyTo(city: City): FoundedReligion[];
  /** The religion `city` is the holy city of that its player didn't found, if any. */
  takenHolyCityOf(city: City): FoundedReligion | null;
  /** `player`'s cities that are the holy city of a religion they didn't found, where they founded one themselves. */
  extinguishable(player: Player): City[];
  /**
   * Whether `player`, a computer one, spends no faith on Missionaries or Inquisitors, but keeps it for the Great Prophet
   *  that ends a holy city they've taken: one on the land it's born on, for it to walk to. That city presses its
   *  religion on itself and on their cities near it each turn, so there'd always be one more to buy, and never the faith
   *  for the Prophet. Only for their first few (`PROPHETS_SAVED_FOR`), so they don't save for ever for one that can't get
   *  there, or that costs thousands.
   */
  savingForProphet(player: Player): boolean;
  /**
   * `city` is the holy city of `religion` no more, for good, and those in it who followed `religion` follow `by`: all its
   *  hold there passes to `by`, and lasts, as what a Great Prophet spreads does. Elsewhere `religion` carries on.
   */
  extinguish(city: City, religion: FoundedReligion, by: FoundedReligion): void;
  /** Whether the religion `player` founded holds `belief`. */
  holdsFor(player: Player, belief: BeliefType): boolean;
  /** How near, in squares, cities following `religion` press it on other cities. */
  neighbourDistance(religion: FoundedReligion): number;
  /** What `player` pays in faith for `item`, whose listed price is `listed`: as the rules have it (`FaithPrice`). */
  price(player: Player, item: Function, listed: number): number;
  /** What a Missionary of `religion`, their own unless given, costs `player` bought with faith. */
  missionaryFaithCost(
    player: Player,
    religion?: FoundedReligion | null
  ): number;
  /** What an Inquisitor of `religion` costs `player`, which only faith buys. */
  inquisitorFaithCost(player: Player, religion: FoundedReligion): number;
  prophetsBorn(): ProphetsBornRegistry;
  /**
   * A Great Prophet born in `city`, of its player's faith or given to them, counted, and given the next name no other in
   *  the game has had, until they have all been given.
   */
  bearProphet(city: City, ofFaith: boolean): GreatProphet;
  /**
   * The faith at which a Great Prophet is born to `player`, the founder of a religion: dearer for each they've had born of
   *  it (`GreatProphetPrice`), less a share with Chosen Voice, as they pay it (`price`).
   */
  greatProphetFaith(player: Player): number;
  /** How many times each of `player`'s Missionaries of `religion`, their own unless given, can spread it. */
  missionarySpreads(player: Player, religion?: FoundedReligion | null): number;
  /** What founding the next pantheon costs `player`. */
  pantheonCost(player: Player): number;
  /**
   * The next pantheon's listed price, whoever founds it: more for each founded by those who found them
   *  (`foundsReligions`).
   */
  listedPantheonCost(): number;
  /** Calls `listener` each time a pantheon is founded, or a religion founded or enhanced, so beliefs are held. */
  whenBeliefsChange(listener: () => void): void;
  private beliefsChanged;
  /**
   * Says `belief` does something only where the game has one of the terrain features `features` names, as Civ2's
   *  Buffalo, which Civ1 hasn't: it's offered only in a game that has one.
   */
  needs(belief: BeliefType, features: string[]): void;
  /**
   * Whether `belief` does something in this game: it needs nothing, or the game has a terrain feature it needs. A game
   *  that says nothing of its terrain features (`availableTerrainFeatures`) is taken to have them all.
   */
  available(belief: BeliefType): boolean;
  /** The pantheon beliefs not yet taken, which a pantheon founded now may be founded on, of those that do something. */
  private pantheonBeliefsLeft;
  /**
   * The beliefs `player` can found a pantheon on now, or null when they can't (`pantheonRefusal`): one each, while they
   *  have the faith and a belief is left to them, and none for the barbarians.
   */
  pantheonBeliefsFor(player: Player): BeliefType[] | null;
  /**
   * Why `player` can't found a pantheon now, or null when they can: they have one, they hold no city, every belief is
   *  taken, or they haven't the faith. The barbarians found none, nor does a player who isn't one of those who do
   *  (`foundsReligions`).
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
  /** The religion beliefs no religion holds yet, which a religion founded now may be founded with, of those that do something. */
  religionBeliefsLeft(): BeliefType[];
  /**
   * The religion beliefs a religion founded now may be founded with: those no religion holds yet, but enhancer beliefs,
   *  which come with enhancing.
   */
  foundingBeliefsLeft(): BeliefType[];
  /** Whether `religion` holds `belief`. */
  holds(religion: FoundedReligion | null, belief: BeliefType): boolean;
  /**
   * What `city` can buy with its player's faith now, and for how much: a Missionary, in a city following a
   *  religion, whoever founded it, and an Inquisitor too, once that religion is enhanced; in one following a religion holding Open Doors, the set's Temple, then its Cathedral,
   *  where the set lets the city build it and it has none; and with Gathering Halls, a Gathering Hall, where it has
   *  none. Each only while the player has the faith.
   */
  private offersIn;
  /**
   * The set's own `Building`: the build item that is it, or extends it, if the set has one; the most derived, where
   *  more than one does. Worked out again only when the build items change.
   */
  private setsOwn;
  /** Whether the set's rules let `city` build `Item` now, without asking about every other item. */
  private canBuild;
  /**
   * What `city` is offered to buy with its player's faith, each the same `FaithPurchase` for as long as its item, its
   *  cost and whose the city is stay the same, and, for a Missionary or an Inquisitor, the religion it would carry, so a client can name
   *  it by its id, and buys what it was shown.
   */
  purchasesIn(city: City): FaithPurchase[];
  /** The Missionary `city` is offered to buy with its player's faith, if any (`purchasesIn`). */
  purchase(city: City): FaithPurchase | null;
  /** Everything `player`'s cities can buy with faith now. */
  purchases(player: Player): FaithPurchase[];
  /**
   * Buys `purchase` for `player`, if it's still one of the city's offers and the city is still theirs: spends the
   *  faith, and the item is made in the city, as if built there. A building bought is no longer built there too, and
   *  is recorded as bought with faith, so it sells for nothing. What was made, or null.
   */
  buy(player: Player, purchase: FaithPurchase): BuildableInstance | null;
  enhancements(): EnhancementRegistry;
  /**
   * What enhancing `religion` takes, one belief each: what completes its set, as Civilization V's has a founder belief,
   *  two follower beliefs and an enhancer belief. A religion founded with one belief, as before beliefs had kinds, is
   *  offered the rest of the set. None once it is enhanced.
   */
  enhancementPicks(religion: FoundedReligion): BeliefKind[];
  /**
   * The beliefs `religion` may be enhanced with: those of the kinds it takes that no religion holds yet, but the founder
   *  and follower beliefs kept for the religions still to be founded.
   */
  enhancementBeliefs(religion: FoundedReligion): BeliefType[];
  /**
   * Whether `unit` can enhance its player's religion now: a Great Prophet that hasn't spread it yet, in or beside its
   *  holy city while they hold it, the religion not yet enhanced and a belief left to enhance it with.
   */
  canEnhance(unit: Unit): boolean;
  /** Whether `unit`, a Missionary or a Great Prophet, hasn't spread its religion yet. */
  unspent(unit: Unit): boolean;
  /** The unit `player` has set out to enhance their religion with, until they answer or it no longer can. */
  enhancing(player: Player): Unit | null;
  /** `unit` sets out to enhance its player's religion, if it can: its player is then asked what with. */
  requestEnhancement(unit: Unit): void;
  /**
   * What `player` is offered to enhance their religion with, by the unit they set out to with, as the same
   *  `EnhancementOffer` for as long as it stays the same; none once that unit can no longer enhance it.
   */
  enhancementOffer(player: Player): EnhancementOffer | null;
  /** Not now: `player` no longer sets out to enhance their religion, and keeps the unit. */
  declineEnhancement(player: Player): void;
  /**
   * Enhances `player`'s religion with `beliefs`, if `offer` is still what they're offered and they fill it: the unit is
   *  used up. The enhancement, or null.
   */
  enhance(
    player: Player,
    offer: EnhancementOffer,
    beliefs: BeliefType[]
  ): Enhancement | null;
  /** What founding the next religion costs `player`: more for each founded by those who found them (`foundsReligions`). */
  foundingCost(player: Player): number;
  /**
   * What `player` is offered to found, if anything, as the same `FoundingOffer` for as long as its religions, cost and
   *  beliefs stay the same: a client tells an offer that has changed by its id.
   */
  offer(player: Player): FoundingOffer | null;
  /** Whether `player` is one of those who found pantheons and religions: unless a rule says not (`FoundsReligions`). */
  foundsReligions(player: Player): boolean;
  /**
   * How many religions the game can have: half its players holding a city, rounded up, and one more. Those who found none
   *  don't count, and a religion one of them founded before the rules said so (in an older save) is over and above it,
   *  so that it takes no other player's place.
   */
  religionsAllowed(): number;
  /** How many more religions the world can have: no more than it has left to found. */
  religionsLeft(): number;
  /**
   * Why `player` can't found a religion now, or null when they can: they have founded one, they hold no city, the
   *  world has all the religions it can have, or they haven't the faith. The barbarians found none, nor does a player
   *  who isn't one of those who do (`foundsReligions`).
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
