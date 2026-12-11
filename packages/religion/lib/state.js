"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ReligionState = exports.stateOf = void 0;
const isBarbarian_1 = __importDefault(require("@civ-clone/base-civilization-barbarian/isBarbarian"));
const numbers_1 = require("../numbers");
const Pantheon_1 = __importStar(require("@civ-clone/core-religion/Pantheon"));
const PantheonOffer_1 = __importDefault(require("@civ-clone/core-religion/PantheonOffer"));
const Beliefs_1 = require("@civ-clone/base-pantheon-beliefs/Beliefs");
const BeliefRegistry_1 = require("@civ-clone/core-religion/BeliefRegistry");
const HeldBelief_1 = __importStar(require("@civ-clone/core-religion/HeldBelief"));
const FoundedReligion_1 = __importStar(require("@civ-clone/core-religion/FoundedReligion"));
const CityPressure_1 = require("@civ-clone/core-religion/CityPressure");
const FaithStore_1 = require("@civ-clone/base-yield-faith/FaithStore");
const Founded_1 = __importDefault(require("@civ-clone/core-religion/Rules/Founded"));
const FaithPurchase_1 = __importDefault(require("@civ-clone/core-religion/FaithPurchase"));
const FoundingOffer_1 = __importDefault(require("@civ-clone/core-religion/FoundingOffer"));
const ExtraSpreads_1 = __importDefault(require("../Rules/ExtraSpreads"));
const GreatProphet_1 = __importDefault(require("../GreatProphet"));
const Missionary_1 = __importDefault(require("../Missionary"));
const MajorityChanged_1 = __importDefault(require("@civ-clone/core-religion/Rules/MajorityChanged"));
const CityMajority_1 = require("@civ-clone/core-religion/CityMajority");
const FoundingAsked_1 = require("../FoundingAsked");
const followers_1 = require("@civ-clone/core-religion/followers");
const ReligionRegistry_1 = require("@civ-clone/core-religion/ReligionRegistry");
/** What the add-on reads of a game's religion, faith and cities: one per game. */
// The religion state of each game, by the game, for what reads it outside the rules: the data the client is sent.
const states = new WeakMap();
/** The religion state of `game`, once its rules are registered. */
const stateOf = (game) => { var _a; return (_a = states.get(game)) !== null && _a !== void 0 ? _a : null; };
exports.stateOf = stateOf;
class ReligionState {
    constructor(game, turn) {
        this._offers = new WeakMap();
        this._purchases = new WeakMap();
        this._pantheonOffers = new WeakMap();
        this._game = game;
        states.set(game, this);
        this._turn = turn;
    }
    /**
     * Whether `player` has been asked whether to found `kind`, and answered: once each, the first time they could, as a
     *  question they must answer (`PantheonOffered`, `ReligionOffered`), and a standing offer after. Saved
     *  (`FoundingAsked`).
     */
    asked(player, kind) {
        return this._game.extension(FoundingAsked_1.foundingAsked).has(player, kind);
    }
    /** `player` has answered whether to found `kind`: from now on it is a standing offer. */
    answered(player, kind) {
        this._game.extension(FoundingAsked_1.foundingAsked).add(player, kind);
    }
    founded() {
        return this._game.extension(FoundedReligion_1.foundedReligions);
    }
    pressures() {
        return this._game.extension(CityPressure_1.cityPressures);
    }
    store(player) {
        return this._game.extension(FaithStore_1.faithStores).forPlayer(player);
    }
    size(city) {
        return this._game.cityGrowth.getByCity(city).size();
    }
    /** The religion `city` follows, if any. */
    majority(city) {
        return (0, followers_1.majority)(this.pressures().forCity(city), this.size(city), numbers_1.PRESSURE_PER_CITIZEN);
    }
    /** How many of `city`'s citizens follow `religion`. */
    followersOf(city, religion) {
        var _a, _b;
        return ((_b = (_a = (0, followers_1.followers)(this.pressures().forCity(city), this.size(city), numbers_1.PRESSURE_PER_CITIZEN).find((following) => following.religion === religion)) === null || _a === void 0 ? void 0 : _a.followers) !== null && _b !== void 0 ? _b : 0);
    }
    /** `player`'s cities, without those destroyed, which the registry keeps. */
    cities(player) {
        return this._game.cities
            .getByPlayer(player)
            .filter((city) => !city.destroyed());
    }
    /**
     * Whether `city` follows another religion than it was last known to, as `MajorityChanged` says to the rules if so.
     *  Called wherever its pressure changes, and each turn for a city that grew or shrank since.
     */
    refresh(city) {
        const now = city.destroyed() ? null : this.majority(city), before = this._game.extension(CityMajority_1.cityMajorities).record(city, now);
        if (now !== before) {
            this._game.rules.process(MajorityChanged_1.default, city, before, now);
        }
    }
    pantheons() {
        return this._game.extension(Pantheon_1.pantheons);
    }
    /** The belief `player`'s pantheon holds, if they have one. */
    belief(player) {
        return this.pantheons().beliefOf(player);
    }
    /** How many times `unit`, a Missionary or a Great Prophet, can spread its religion. */
    spreadsOf(unit) {
        return ((unit instanceof GreatProphet_1.default
            ? numbers_1.GREAT_PROPHET_SPREADS
            : this.missionarySpreads(unit.player())) +
            // And as many more as the rules add, as the Great Mosque of Djenné does for its city's.
            this._game.rules
                .process(ExtraSpreads_1.default, unit)
                .reduce((total, extra) => total + extra, 0));
    }
    /** What each spread of `unit`, a Missionary or a Great Prophet, presses on the city. */
    pressureOf(unit) {
        return unit instanceof GreatProphet_1.default
            ? numbers_1.GREAT_PROPHET_PRESSURE
            : numbers_1.MISSIONARY_PRESSURE;
    }
    /** How many times each of `player`'s Missionaries can spread their religion. */
    missionarySpreads(player) {
        return (numbers_1.MISSIONARY_SPREADS +
            (this.belief(player) === Beliefs_1.WanderingTeachers
                ? numbers_1.WANDERING_TEACHERS_SPREADS
                : 0));
    }
    /** What founding the next pantheon costs. */
    pantheonCost() {
        return numbers_1.FIRST_PANTHEON_COST + numbers_1.NEXT_PANTHEON_COST * this.pantheons().length;
    }
    /**
     * The beliefs `player` can found a pantheon on now, or null when they can't: one each, while they have the faith and
     *  a belief is left to them, and none for the barbarians.
     */
    pantheonBeliefsFor(player) {
        if ((0, isBarbarian_1.default)(player) ||
            this.pantheons().byPlayer(player) !== null ||
            this.cities(player).length === 0 ||
            this.store(player).value() < this.pantheonCost()) {
            return null;
        }
        const beliefs = this._game
            .extension(BeliefRegistry_1.pantheonBeliefs)
            .entries()
            .filter((belief) => !numbers_1.PANTHEON_BELIEFS_EXCLUSIVE ||
            this.pantheons().byBelief(belief).length === 0);
        return beliefs.length === 0 ? null : beliefs;
    }
    /**
     * Why `player` can't found a pantheon now, or null when they can: they have one, they hold no city, every belief is
     *  taken, or they haven't the faith. The barbarians found none.
     */
    pantheonRefusal(player) {
        if ((0, isBarbarian_1.default)(player)) {
            return 'barbarian';
        }
        if (this.pantheons().byPlayer(player) !== null) {
            return 'founded';
        }
        if (this.cities(player).length === 0) {
            return 'no-city';
        }
        if (this._game
            .extension(BeliefRegistry_1.pantheonBeliefs)
            .entries()
            .every((belief) => numbers_1.PANTHEON_BELIEFS_EXCLUSIVE &&
            this.pantheons().byBelief(belief).length > 0)) {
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
    pantheonOffer(player) {
        const beliefs = this.pantheonBeliefsFor(player);
        if (beliefs === null) {
            this._pantheonOffers.delete(player);
            return null;
        }
        const cost = this.pantheonCost(), known = this._pantheonOffers.get(player);
        if (known !== undefined &&
            known.cost() === cost &&
            known.beliefs().length === beliefs.length &&
            known.beliefs().every((belief, index) => belief === beliefs[index])) {
            return known;
        }
        const offer = new PantheonOffer_1.default(beliefs, cost);
        this._pantheonOffers.set(player, offer);
        return offer;
    }
    /** Founds `player`'s pantheon on `belief`, if they still can: spends the faith. */
    foundPantheon(player, belief) {
        var _a;
        const cost = this.pantheonCost();
        if (!((_a = this.pantheonBeliefsFor(player)) !== null && _a !== void 0 ? _a : []).includes(belief) ||
            !this.store(player).spend(cost)) {
            return null;
        }
        const registry = this.pantheons(), pantheon = new Pantheon_1.default(player, belief, this._turn(), registry);
        registry.register(pantheon);
        this._pantheonOffers.delete(player);
        return pantheon;
    }
    heldBeliefs() {
        return this._game.extension(HeldBelief_1.heldBeliefs);
    }
    /** The religion beliefs no religion holds yet, which a religion founded now may be founded with. */
    religionBeliefsLeft() {
        const held = this.heldBeliefs();
        return this._game
            .extension(BeliefRegistry_1.religionBeliefs)
            .entries()
            .filter((belief) => !held.isHeld(belief));
    }
    /** Whether `religion` holds `belief`. */
    holds(religion, belief) {
        return this.heldBeliefs().holds(religion, belief);
    }
    /**
     * What `city` is offered to buy with its player's faith, if anything, as the same `FaithPurchase` for as long as its
     *  item and cost stay the same: a Missionary, in a city following the religion its player founded, while they have
     *  the faith.
     */
    purchase(city) {
        const player = city.player(), religion = this.founded().byFounder(player);
        if (religion === null ||
            city.destroyed() ||
            this.store(player).value() < numbers_1.MISSIONARY_FAITH_COST ||
            this.majority(city) !== religion) {
            this._purchases.delete(city);
            return null;
        }
        const known = this._purchases.get(city);
        if (known !== undefined &&
            known.item() === Missionary_1.default &&
            known.cost() === numbers_1.MISSIONARY_FAITH_COST) {
            return known;
        }
        const purchase = new FaithPurchase_1.default(city, Missionary_1.default, numbers_1.MISSIONARY_FAITH_COST);
        this._purchases.set(city, purchase);
        return purchase;
    }
    /** The cities of `player`'s that can buy something with faith now. */
    purchases(player) {
        return this.cities(player)
            .map((city) => this.purchase(city))
            .filter((purchase) => purchase !== null);
    }
    /**
     * Buys `purchase` for `player`, if it's still the city's offer and the city is still theirs: spends the faith, and the
     *  item is made in the city, as if built there. The unit made, or null.
     */
    buy(player, purchase) {
        const city = purchase.city();
        if (city.player() !== player ||
            this.purchase(city) !== purchase ||
            !this.store(player).spend(purchase.cost())) {
            return null;
        }
        this._purchases.delete(city);
        return purchase.item().build(city, this._game.rules);
    }
    /** What founding the next religion costs. */
    foundingCost() {
        return numbers_1.FIRST_FOUNDING_COST + numbers_1.NEXT_FOUNDING_COST * this.founded().length;
    }
    /**
     * What `player` is offered to found, if anything, as the same `FoundingOffer` for as long as its religion and cost
     *  stay the same: a client tells an offer that has changed by its id.
     */
    offer(player) {
        const religion = this.offerFor(player);
        if (religion === null) {
            this._offers.delete(player);
            return null;
        }
        const cost = this.foundingCost(), beliefs = this.religionBeliefsLeft(), known = this._offers.get(player);
        if (known !== undefined &&
            known.religion() === religion &&
            known.cost() === cost &&
            known.beliefs().length === beliefs.length &&
            known.beliefs().every((belief, index) => belief === beliefs[index])) {
            return known;
        }
        const offer = new FoundingOffer_1.default(religion, cost, beliefs);
        this._offers.set(player, offer);
        return offer;
    }
    /** How many religions the game can have: half its players holding a city, and one more. */
    religionsAllowed() {
        return (0, numbers_1.maxReligions)(this._game.players
            .entries()
            .filter((candidate) => !(0, isBarbarian_1.default)(candidate) && this.cities(candidate).length > 0).length);
    }
    /** How many more religions the world can have: no more than it has left to found. */
    religionsLeft() {
        const founded = this.founded();
        return Math.max(0, Math.min(this.religionsAllowed() - founded.length, this._game
            .extension(ReligionRegistry_1.religions)
            .entries()
            .filter((religion) => founded.byReligion(religion) === null).length));
    }
    /**
     * Why `player` can't found a religion now, or null when they can: they have founded one, they hold no city, the
     *  world has all the religions it can have, or they haven't the faith. The barbarians found none.
     */
    foundingRefusal(player) {
        const founded = this.founded();
        if ((0, isBarbarian_1.default)(player)) {
            return 'barbarian';
        }
        if (founded.byFounder(player) !== null) {
            return 'founded';
        }
        if (this.cities(player).length === 0) {
            return 'no-city';
        }
        if (founded.length >= this.religionsAllowed() ||
            this._game
                .extension(ReligionRegistry_1.religions)
                .entries()
                .every((religion) => founded.byReligion(religion) !== null)) {
            return 'none-left';
        }
        if (this.store(player).value() < this.foundingCost()) {
            return 'faith';
        }
        return null;
    }
    /**
     * The religion `player` would found now, or null when they can't: one each, while there are religions left, and none
     *  for the barbarians.
     */
    offerFor(player) {
        var _a;
        const founded = this.founded(), 
        // The barbarians found none, nor count towards how many there can be.
        players = this._game.players
            .entries()
            .filter((candidate) => !(0, isBarbarian_1.default)(candidate) && this.cities(candidate).length > 0).length;
        if ((0, isBarbarian_1.default)(player) ||
            founded.byFounder(player) !== null ||
            this.cities(player).length === 0 ||
            founded.length >= (0, numbers_1.maxReligions)(players) ||
            this.store(player).value() < this.foundingCost()) {
            return null;
        }
        return ((_a = this._game
            .extension(ReligionRegistry_1.religions)
            .entries()
            .find((religion) => founded.byReligion(religion) === null)) !== null && _a !== void 0 ? _a : null);
    }
    /**
     * Founds `religion` for `player` with `belief`, if they still can: spends the faith, and converts their oldest city
     *  standing, its holy city. Where religion beliefs are left, `belief` must be one of them; where none are, none.
     */
    found(player, religion, belief) {
        const left = this.religionBeliefsLeft();
        if (this.offerFor(player) !== religion ||
            (belief === null ? left.length > 0 : !left.includes(belief))) {
            return null;
        }
        const [holyCity] = this.cities(player), founded = this.founded();
        if (!this.store(player).spend(this.foundingCost())) {
            return null;
        }
        const foundedReligion = new FoundedReligion_1.default(religion, player, holyCity, this._turn(), founded);
        founded.register(foundedReligion);
        if (belief !== null) {
            const held = this.heldBeliefs();
            held.register(new HeldBelief_1.default(foundedReligion, belief, held));
        }
        this._offers.delete(player);
        // As in Civilization V, the holy city converts: its new religion outweighs no religion and every other there
        //  together, by FOUNDING_PRESSURE more, so most of its citizens follow it.
        const converting = numbers_1.FOUNDING_PRESSURE +
            this.size(holyCity) * numbers_1.PRESSURE_PER_CITIZEN +
            this.pressures()
                .forCity(holyCity)
                .reduce((sum, pressure) => sum + pressure.value(), 0);
        // Once is enough unless a great weight of others there leaves its share only just over half, which rounding
        //  citizens out between religions can tie: each addition after makes its share plainly the most.
        for (let added = 0; added < 4 && (added === 0 || this.majority(holyCity) !== foundedReligion); added++) {
            this.pressures().add(holyCity, foundedReligion, converting);
        }
        // Founded first, so a rule told of the holy city's change of religion has already heard of the religion.
        this._game.rules.process(Founded_1.default, foundedReligion);
        this.refresh(holyCity);
        return foundedReligion;
    }
}
exports.ReligionState = ReligionState;
exports.default = ReligionState;
//# sourceMappingURL=state.js.map