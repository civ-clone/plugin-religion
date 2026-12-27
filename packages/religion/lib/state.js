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
const Belief_1 = require("@civ-clone/core-religion/Belief");
const Beliefs_1 = require("@civ-clone/base-religion-beliefs/Beliefs");
const Enhancement_1 = __importStar(require("@civ-clone/core-religion/Enhancement"));
const EnhancementOffer_1 = __importDefault(require("@civ-clone/core-religion/EnhancementOffer"));
const FoundsReligions_1 = __importDefault(require("@civ-clone/core-religion/Rules/FoundsReligions"));
const MissionarySpreads_1 = require("../MissionarySpreads");
const choosing_1 = __importDefault(require("./choosing"));
const DataObject_1 = require("@civ-clone/core-data-object/DataObject");
const PantheonOffer_1 = __importDefault(require("@civ-clone/core-religion/PantheonOffer"));
const Beliefs_2 = require("@civ-clone/base-pantheon-beliefs/Beliefs");
const BeliefRegistry_1 = require("@civ-clone/core-religion/BeliefRegistry");
const HeldBelief_1 = __importStar(require("@civ-clone/core-religion/HeldBelief"));
const FoundedReligion_1 = __importStar(require("@civ-clone/core-religion/FoundedReligion"));
const CityPressure_1 = require("@civ-clone/core-religion/CityPressure");
const FaithStore_1 = require("@civ-clone/base-yield-faith/FaithStore");
const Founded_1 = __importDefault(require("@civ-clone/core-religion/Rules/Founded"));
const FaithPurchase_1 = __importDefault(require("@civ-clone/core-religion/FaithPurchase"));
const Build_1 = __importDefault(require("@civ-clone/core-city-build/Rules/Build"));
const buildRulesFor_1 = require("@civ-clone/core-city-build/lib/buildRulesFor");
const Cathedral_1 = __importDefault(require("@civ-clone/base-city-improvement-cathedral/Cathedral"));
const CityImprovement_1 = __importDefault(require("@civ-clone/core-city-improvement/CityImprovement"));
const Temple_1 = __importDefault(require("@civ-clone/base-city-improvement-temple/Temple"));
const Beliefs_3 = require("@civ-clone/base-religion-beliefs/Beliefs");
const GatheringHall_1 = __importDefault(require("../GatheringHall"));
const numbers_2 = require("../numbers");
const FoundingOffer_1 = __importDefault(require("@civ-clone/core-religion/FoundingOffer"));
const ExtraSpreads_1 = __importDefault(require("../Rules/ExtraSpreads"));
const FaithPrice_1 = __importDefault(require("../Rules/FaithPrice"));
const GreatProphetPrice_1 = __importDefault(require("../Rules/GreatProphetPrice"));
const prophetNames_1 = require("../prophetNames");
const ProphetsBorn_1 = require("../ProphetsBorn");
const GreatProphet_1 = __importDefault(require("../GreatProphet"));
const Missionary_1 = __importDefault(require("../Missionary"));
const Inquisitor_1 = __importDefault(require("../Inquisitor"));
const ExtinguishedHolyCity_1 = require("../ExtinguishedHolyCity");
const ExtinguishedHolyCity_2 = __importDefault(require("../ExtinguishedHolyCity"));
const LastingPressure_1 = require("../LastingPressure");
const MajorityChanged_1 = __importDefault(require("@civ-clone/core-religion/Rules/MajorityChanged"));
const CityMajority_1 = require("@civ-clone/core-religion/CityMajority");
const FoundingAsked_1 = require("../FoundingAsked");
const FaithBought_1 = require("../FaithBought");
const UnitReligion_1 = require("../UnitReligion");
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
        this._beliefNeeds = new Map();
        this._beliefsChanged = [];
        this._beliefWeights = new Map();
        this._enhancementOffers = new WeakMap();
        this._enhancing = new WeakMap();
        this._offers = new WeakMap();
        this._setsOwn = new Map();
        this._purchases = new WeakMap();
        // The holy cities a computer player has saved for the Prophet to end, and since which turn: not saved with the game.
        this._savedFor = new WeakMap();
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
        const pressures = this.pressures().forCity(city);
        // Nothing pressed on it, it follows nothing, whatever its size: one just founded may have none yet.
        return pressures.length === 0
            ? null
            : (0, followers_1.majority)(pressures, this.size(city), numbers_1.PRESSURE_PER_CITIZEN);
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
            ? numbers_1.GREAT_PROPHET_SPREADS +
                (this.holdsFor(unit.player(), Beliefs_1.ProphetsChorusBelief)
                    ? numbers_1.PROPHETS_CHORUS_SPREADS
                    : 0)
            : this.missionarySpreads(unit.player(), this.religionOfUnit(unit))) +
            // And as many more as the rules add, as the Great Mosque of Djenné does for its city's.
            this._game.rules
                .process(ExtraSpreads_1.default, unit)
                .reduce((total, extra) => total + extra, 0));
    }
    /** What each spread of `unit`, a Missionary or a Great Prophet, presses on the city. */
    pressureOf(unit) {
        const prophet = unit instanceof GreatProphet_1.default;
        return Math.round((prophet ? numbers_1.GREAT_PROPHET_PRESSURE : numbers_1.MISSIONARY_PRESSURE) *
            (prophet && this.holdsFor(unit.player(), Beliefs_1.ChosenVoiceBelief)
                ? 1 + numbers_1.CHOSEN_VOICE_PERCENT / 100
                : 1) *
            (!prophet && this.holds(this.religionOfUnit(unit), Beliefs_1.BurningZealBelief)
                ? 1 + numbers_1.BURNING_ZEAL_PERCENT / 100
                : 1));
    }
    /**
     * Gives `belief` a weight of its own, for a computer player choosing among beliefs: a number, or worked out for the
     *  player choosing. More is wanted more.
     */
    weigh(belief, weight) {
        this._beliefWeights.set(belief, typeof weight === 'number' ? () => weight : weight);
    }
    /** How much `player` wants `belief`: its own weight, its weight in BELIEF_WEIGHTS, or BELIEF_WEIGHT. */
    beliefWeight(belief, player) {
        var _a, _b, _c;
        return ((_c = (_b = (_a = this._beliefWeights.get(belief)) === null || _a === void 0 ? void 0 : _a(player)) !== null && _b !== void 0 ? _b : numbers_1.BELIEF_WEIGHTS[(0, DataObject_1.typeNameOf)(belief)]) !== null && _c !== void 0 ? _c : numbers_1.BELIEF_WEIGHT);
    }
    /** What `player` chooses from `offered` for `picks`: the beliefs they want most, one each. */
    chooseBeliefs(picks, offered, player) {
        return (0, choosing_1.default)(picks, offered, (belief) => this.beliefWeight(belief, player));
    }
    /** What `player` would found a religion with now: the founding beliefs they want most, one of each kind left. */
    foundingChoice(player) {
        const left = this.foundingBeliefsLeft();
        return this.chooseBeliefs((0, Belief_1.foundingPicks)(left), left, player);
    }
    /**
     * What `unit` spreading `religion` presses on `city`: its own pressure (`pressureOf`), less where the city follows
     *  another religion that holds Watchful Elders.
     */
    spreadPressure(unit, city, religion) {
        const follows = this.majority(city);
        return Math.round(this.pressureOf(unit) *
            (follows !== null &&
                follows !== religion &&
                this.holds(follows, Beliefs_1.WatchfulEldersBelief)
                ? 1 - numbers_1.WATCHFUL_ELDERS_PERCENT / 100
                : 1));
    }
    /** The religion `player` founded, if any. */
    religionOf(player) {
        return this.founded().byFounder(player);
    }
    unitReligions() {
        return this._game.extension(UnitReligion_1.unitReligions);
    }
    /**
     * The religion `unit` carries, which it spreads, if any: a Great Prophet its player's own; a Missionary or an
     *  Inquisitor what its city followed when it was made, or, where that isn't known (one made where nothing was followed, or from a save from
     *  before it was kept), its player's own.
     */
    religionOfUnit(unit) {
        var _a;
        return ((_a = (unit instanceof GreatProphet_1.default ? null : this.unitReligions().of(unit))) !== null && _a !== void 0 ? _a : this.religionOf(unit.player()));
    }
    /**
     * How many Missionaries of `religion` `player` has, counting those their cities following it are building: not Great
     *  Prophets, which come besides them, nor Missionaries of another religion, which take none of its places.
     */
    missionariesOf(player, religion) {
        return (this._game.units
            .getByPlayer(player)
            .filter((unit) => unit instanceof Missionary_1.default &&
            !(unit instanceof GreatProphet_1.default) &&
            !unit.destroyed() &&
            this.religionOfUnit(unit) === religion).length +
            this.cities(player).filter((city) => {
                var _a;
                return ((_a = this._game.cityBuilds.getByCity(city).building()) === null || _a === void 0 ? void 0 : _a.item()) ===
                    Missionary_1.default && this.majority(city) === religion;
            }).length);
    }
    /**
     * Whether a computer player would have `religion` spread to `city`: one not following it, nor guarded against it, and,
     *  for a religion that isn't their own, not following their own either.
     */
    worthSpreading(player, religion, city) {
        const follows = this.majority(city);
        return (follows !== religion &&
            (follows === null || follows !== this.religionOf(player)) &&
            !this.guarded(city, religion));
    }
    /** Every player's Inquisitors, by the religion each is recorded as carrying. */
    inquisitors() {
        return this.unitReligions()
            .entries()
            .map((carried) => carried.unit())
            .filter((unit) => unit instanceof Inquisitor_1.default && !unit.destroyed());
    }
    /** The Inquisitors of `city`'s player standing in it or beside it. */
    guards(city) {
        const tile = city.tile();
        return this.inquisitors().filter((unit) => unit.player() === city.player() &&
            (unit.tile() === tile || unit.tile().isNeighbourOf(tile)));
    }
    /** Whether an Inquisitor of another religion keeps `religion` from being spread in `city`. */
    guarded(city, religion) {
        return this.guards(city).some((unit) => this.religionOfUnit(unit) !== religion);
    }
    /** The religions other than `religion` that any of `city`'s citizens follow, the most followed first. */
    otherReligions(city, religion) {
        return this.othersFollowed(city, religion).map((following) => following.religion);
    }
    othersFollowed(city, religion) {
        const pressures = this.pressures().forCity(city);
        return pressures.length === 0
            ? []
            : (0, followers_1.followers)(pressures, this.size(city), numbers_1.PRESSURE_PER_CITIZEN)
                .filter((following) => following.religion !== religion && following.followers > 0)
                .sort((a, b) => b.followers - a.followers);
    }
    /**
     * Whether `city` has enough of other religions for an Inquisitor of `religion` to be worth using on it: it follows another religion, or enough of
     *  its citizens do (HERESY_WORTH_PERCENT).
     */
    heretical(city, religion) {
        const others = this.othersFollowed(city, religion);
        if (others.length === 0) {
            return false;
        }
        const follows = this.majority(city);
        return ((follows !== null && follows !== religion) ||
            others.reduce((sum, { followers }) => sum + followers, 0) * 100 >=
                this.size(city) * numbers_1.HERESY_WORTH_PERCENT);
    }
    /**
     * Whether a computer player who holds `city` spends an Inquisitor of `religion` on it: one that's `heretical`, but not a
     *  holy city they've taken, which presses its own religion on itself again each turn until a Great Prophet ends that
     *  (`extinguish`), whose price the Inquisitors' would eat.
     */
    worthCleansing(city, religion) {
        return (this.heretical(city, religion) &&
            this.holyTo(city).every((holy) => holy === religion));
    }
    /** Whether a Missionary or a Great Prophet has spread a religion other than `religion` in `city`. */
    preachedTo(city, religion) {
        return this._game
            .extension(LastingPressure_1.lastingPressures)
            .entries()
            .some((lasting) => lasting.city() === city &&
            lasting.religion() !== religion &&
            lasting.value() > 0);
    }
    /** Every religion but `religion` loses all its hold on `city`, what lasts of it included. */
    removeHeresy(city, religion) {
        this.pressures()
            .forCity(city)
            .filter((pressure) => pressure.religion() !== religion)
            .forEach((pressure) => this.pressures().unregister(pressure));
        const lasting = this._game.extension(LastingPressure_1.lastingPressures);
        lasting.unregister(...lasting
            .entries()
            .filter((other) => other.city() === city && other.religion() !== religion));
        this.refresh(city);
    }
    /** `religion`'s holy city, while it is still one: not once extinguished (`extinguish`), nor destroyed. */
    holyCityOf(religion) {
        const city = religion.holyCity();
        return city.destroyed() ||
            this._game.extension(ExtinguishedHolyCity_1.extinguishedHolyCities).has(religion)
            ? null
            : city;
    }
    /** Where `player`'s Great Prophets of `religion` are born: its holy city, or, not holding that, their oldest city. */
    prophetsCity(player, religion) {
        var _a;
        const holyCity = this.holyCityOf(religion);
        return holyCity !== null && holyCity.player() === player
            ? holyCity
            : (_a = this.cities(player)[0]) !== null && _a !== void 0 ? _a : null;
    }
    /** The religions `city` is the holy city of. */
    holyTo(city) {
        return this.founded()
            .entries()
            .filter((religion) => this.holyCityOf(religion) === city);
    }
    /** The religion `city` is the holy city of that its player didn't found, if any. */
    takenHolyCityOf(city) {
        var _a;
        return ((_a = this.holyTo(city).find((religion) => religion.founder() !== city.player())) !== null && _a !== void 0 ? _a : null);
    }
    /** `player`'s cities that are the holy city of a religion they didn't found, where they founded one themselves. */
    extinguishable(player) {
        return this.religionOf(player) === null
            ? []
            : this.founded()
                .entries()
                .filter((religion) => religion.founder() !== player)
                .map((religion) => this.holyCityOf(religion))
                .filter((city, index, all) => city !== null &&
                city.player() === player &&
                all.indexOf(city) === index);
    }
    /**
     * Whether `player`, a computer one, spends no faith on Missionaries or Inquisitors, but keeps it for the Great Prophet
     *  that ends a holy city they've taken: one on the land it's born on, for it to walk to. That city presses its
     *  religion on itself and on their cities near it each turn, so there'd always be one more to buy, and never the faith
     *  for the Prophet. For `TURNS_SAVED_FOR_PROPHET` turns from when they first save for each, and no longer.
     */
    savingForProphet(player) {
        const taken = this.extinguishable(player), religion = taken.length === 0 ? null : this.religionOf(player), born = religion === null ? null : this.prophetsCity(player, religion), landOf = (city) => this._game.landMasses.getByTile(city.tile()), land = born === null ? null : landOf(born), turn = this._game.turn.value();
        return (land !== null &&
            taken
                .filter((city) => landOf(city) === land)
                .some((city) => {
                const known = this._savedFor.get(city), since = (known === null || known === void 0 ? void 0 : known.player) === player ? known.since : turn;
                this._savedFor.set(city, { player, since });
                return turn < since + numbers_1.TURNS_SAVED_FOR_PROPHET;
            }));
    }
    /**
     * `city` is the holy city of `religion` no more, for good, and those in it who followed `religion` follow `by`: all its
     *  hold there passes to `by`, and lasts, as what a Great Prophet spreads does. Elsewhere `religion` carries on.
     */
    extinguish(city, religion, by) {
        const ended = this._game.extension(ExtinguishedHolyCity_1.extinguishedHolyCities), lasting = this._game.extension(LastingPressure_1.lastingPressures), pressure = this.pressures()
            .forCity(city)
            .find((pressure) => pressure.religion() === religion);
        if (!ended.has(religion)) {
            ended.register(new ExtinguishedHolyCity_2.default(religion, this._turn(), ended));
        }
        lasting.unregister(...lasting
            .entries()
            .filter((other) => other.city() === city && other.religion() === religion));
        if (pressure !== undefined) {
            this.pressures().unregister(pressure);
            this.pressures().add(city, by, pressure.value());
            lasting.add(city, by, pressure.value());
        }
        this.refresh(city);
    }
    /** Whether the religion `player` founded holds `belief`. */
    holdsFor(player, belief) {
        return this.holds(this.religionOf(player), belief);
    }
    /** How near, in squares, cities following `religion` press it on other cities. */
    neighbourDistance(religion) {
        return this.holds(religion, Beliefs_1.LongRoadsBelief)
            ? numbers_1.LONG_ROADS_DISTANCE
            : numbers_1.NEIGHBOUR_DISTANCE;
    }
    /** What `player` pays in faith for `item`, whose listed price is `listed`: as the rules have it (`FaithPrice`). */
    price(player, item, listed) {
        return Math.round(this._game.rules
            .process(FaithPrice_1.default, listed, player, item)
            .reduce((price, ratio) => price * ratio, listed));
    }
    /** What a Missionary of `religion`, their own unless given, costs `player` bought with faith. */
    missionaryFaithCost(player, religion = this.religionOf(player)) {
        return this.price(player, Missionary_1.default, Math.round(numbers_1.MISSIONARY_FAITH_COST *
            (this.holds(religion, Beliefs_1.HumbleOrdersBelief)
                ? 1 - numbers_1.HUMBLE_ORDERS_PERCENT / 100
                : 1)));
    }
    /** What an Inquisitor of `religion` costs `player`, which only faith buys. */
    inquisitorFaithCost(player, religion) {
        return this.price(player, Inquisitor_1.default, Math.round(numbers_1.INQUISITOR_FAITH_COST *
            (this.holds(religion, Beliefs_1.HumbleOrdersBelief)
                ? 1 - numbers_1.HUMBLE_ORDERS_PERCENT / 100
                : 1)));
    }
    prophetsBorn() {
        return this._game.extension(ProphetsBorn_1.prophetsBorn);
    }
    /**
     * A Great Prophet born in `city`, of its player's faith or given to them, counted, and given the next name no other in
     *  the game has had, until they have all been given.
     */
    bearProphet(city, ofFaith) {
        const born = this.prophetsBorn(), prophet = GreatProphet_1.default.build(city, this._game.rules), name = prophetNames_1.prophetNames[born.total()];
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
    greatProphetFaith(player) {
        const had = this.prophetsBorn().ofFaith(player), [listed = (0, numbers_1.greatProphetPrice)(had)] = this._game.rules.process(GreatProphetPrice_1.default, player, had);
        return this.price(player, GreatProphet_1.default, Math.round(listed *
            (this.holdsFor(player, Beliefs_1.ChosenVoiceBelief)
                ? 1 - numbers_1.CHOSEN_VOICE_DISCOUNT_PERCENT / 100
                : 1)));
    }
    /** How many times each of `player`'s Missionaries of `religion`, their own unless given, can spread it. */
    missionarySpreads(player, religion = this.religionOf(player)) {
        return (numbers_1.MISSIONARY_SPREADS +
            (this.belief(player) === Beliefs_2.WanderingTeachersBelief
                ? numbers_1.WANDERING_TEACHERS_SPREADS
                : 0) +
            (this.holds(religion, Beliefs_1.RetoldTalesBelief) ? numbers_1.RETOLD_TALES_SPREADS : 0));
    }
    /** What founding the next pantheon costs `player`. */
    pantheonCost(player) {
        return this.price(player, Pantheon_1.default, this.listedPantheonCost());
    }
    /**
     * The next pantheon's listed price, whoever founds it: more for each founded by those who found them
     *  (`foundsReligions`).
     */
    listedPantheonCost() {
        return (numbers_1.FIRST_PANTHEON_COST +
            numbers_1.NEXT_PANTHEON_COST *
                this.pantheons()
                    .entries()
                    .filter((pantheon) => this.foundsReligions(pantheon.player())).length);
    }
    /** Calls `listener` each time a pantheon is founded, or a religion founded or enhanced, so beliefs are held. */
    whenBeliefsChange(listener) {
        this._beliefsChanged.push(listener);
    }
    beliefsChanged() {
        this._beliefsChanged.forEach((listener) => listener());
    }
    /**
     * Says `belief` does something only where the game has one of the terrain features `features` names, as Civ2's
     *  Buffalo, which Civ1 hasn't: it's offered only in a game that has one.
     */
    needs(belief, features) {
        this._beliefNeeds.set(belief, features);
    }
    /**
     * Whether `belief` does something in this game: it needs nothing, or the game has a terrain feature it needs. A game
     *  that says nothing of its terrain features (`availableTerrainFeatures`) is taken to have them all.
     */
    available(belief) {
        const needs = this._beliefNeeds.get(belief);
        if (needs === undefined) {
            return true;
        }
        const features = this._game.availableTerrainFeatures
            .entries()
            .map((Feature) => (0, DataObject_1.typeNameOf)(Feature));
        return (features.length === 0 || needs.some((name) => features.includes(name)));
    }
    /** The pantheon beliefs not yet taken, which a pantheon founded now may be founded on, of those that do something. */
    pantheonBeliefsLeft() {
        return this._game
            .extension(BeliefRegistry_1.pantheonBeliefs)
            .entries()
            .filter((belief) => this.available(belief) &&
            (!numbers_1.PANTHEON_BELIEFS_EXCLUSIVE ||
                this.pantheons().byBelief(belief).length === 0));
    }
    /**
     * The beliefs `player` can found a pantheon on now, or null when they can't (`pantheonRefusal`): one each, while they
     *  have the faith and a belief is left to them, and none for the barbarians.
     */
    pantheonBeliefsFor(player) {
        return this.pantheonRefusal(player) === null
            ? this.pantheonBeliefsLeft()
            : null;
    }
    /**
     * Why `player` can't found a pantheon now, or null when they can: they have one, they hold no city, every belief is
     *  taken, or they haven't the faith. The barbarians found none, nor does a player who isn't one of those who do
     *  (`foundsReligions`).
     */
    pantheonRefusal(player) {
        if ((0, isBarbarian_1.default)(player)) {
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
    pantheonOffer(player) {
        const beliefs = this.pantheonBeliefsFor(player);
        if (beliefs === null) {
            this._pantheonOffers.delete(player);
            return null;
        }
        const cost = this.pantheonCost(player), known = this._pantheonOffers.get(player);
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
        const cost = this.pantheonCost(player);
        if (!((_a = this.pantheonBeliefsFor(player)) !== null && _a !== void 0 ? _a : []).includes(belief) ||
            !this.store(player).spend(cost)) {
            return null;
        }
        const registry = this.pantheons(), pantheon = new Pantheon_1.default(player, belief, this._turn(), registry);
        registry.register(pantheon);
        this._pantheonOffers.delete(player);
        this.beliefsChanged();
        return pantheon;
    }
    heldBeliefs() {
        return this._game.extension(HeldBelief_1.heldBeliefs);
    }
    /** The religion beliefs no religion holds yet, which a religion founded now may be founded with, of those that do something. */
    religionBeliefsLeft() {
        const held = this.heldBeliefs();
        return this._game
            .extension(BeliefRegistry_1.religionBeliefs)
            .entries()
            .filter((belief) => !held.isHeld(belief) && this.available(belief));
    }
    /**
     * The religion beliefs a religion founded now may be founded with: those no religion holds yet, but enhancer beliefs,
     *  which come with enhancing.
     */
    foundingBeliefsLeft() {
        return this.religionBeliefsLeft().filter((belief) => (0, Belief_1.kindOf)(belief) !== 'enhancer');
    }
    /** Whether `religion` holds `belief`. */
    holds(religion, belief) {
        return this.heldBeliefs().holds(religion, belief);
    }
    /**
     * What `city` can buy with its player's faith now, and for how much: a Missionary, in a city following a
     *  religion, whoever founded it, and an Inquisitor too, once that religion is enhanced; in one following a religion holding Open Doors, the set's Temple, then its Cathedral,
     *  where the set lets the city build it and it has none; and with Gathering Halls, a Gathering Hall, where it has
     *  none. Each only while the player has the faith.
     */
    offersIn(city) {
        if (city.destroyed()) {
            return [];
        }
        const player = city.player(), faith = this.store(player).value(), 
        // As cheap as it is for any religion, until what the city follows is known.
        cheapest = this.founded()
            .entries()
            .find((founded, index, all) => this.holds(founded, Beliefs_1.HumbleOrdersBelief) || index === all.length - 1), missionaryLeast = this.missionaryFaithCost(player, cheapest !== null && cheapest !== void 0 ? cheapest : null), inquisitorLeast = cheapest === undefined
            ? Infinity
            : this.inquisitorFaithCost(player, cheapest), templeCost = this.price(player, Temple_1.default, numbers_2.OPEN_DOORS_TEMPLE_FAITH), cathedralCost = this.price(player, Cathedral_1.default, numbers_2.OPEN_DOORS_CATHEDRAL_FAITH), hallCost = this.price(player, GatheringHall_1.default, numbers_2.GATHERING_HALL_COST);
        // The cheap check first: with too little faith for anything, nothing is worked out.
        if (faith <
            Math.min(missionaryLeast, inquisitorLeast, templeCost, cathedralCost, hallCost)) {
            return [];
        }
        const follows = this.majority(city), offers = [];
        if (follows !== null) {
            offers.push([Missionary_1.default, this.missionaryFaithCost(player, follows)]);
            if (this.enhancements().isEnhanced(follows)) {
                offers.push([Inquisitor_1.default, this.inquisitorFaithCost(player, follows)]);
            }
        }
        if (faith >= Math.min(templeCost, cathedralCost) &&
            this.holds(follows, Beliefs_3.OpenDoorsBelief)) {
            const has = (Building) => this._game.cityImprovements
                .getByCity(city)
                .some((improvement) => improvement instanceof Building), next = !has(Temple_1.default)
                ? [Temple_1.default, templeCost]
                : !has(Cathedral_1.default)
                    ? [Cathedral_1.default, cathedralCost]
                    : null, Item = next === null ? null : this.setsOwn(next[0]);
            if (next !== null && Item !== null && this.canBuild(city, Item)) {
                offers.push([Item, next[1]]);
            }
        }
        // Gathering Halls: a hall only faith buys, which the set needn't know.
        if (faith >= hallCost &&
            this.holds(follows, Beliefs_3.GatheringHallsBelief) &&
            !this._game.cityImprovements
                .getByCity(city)
                .some((improvement) => improvement instanceof GatheringHall_1.default) &&
            this.canBuild(city, GatheringHall_1.default)) {
            offers.push([GatheringHall_1.default, hallCost]);
        }
        return offers.filter(([, cost]) => faith >= cost);
    }
    /**
     * The set's own `Building`: the build item that is it, or extends it, if the set has one; the most derived, where
     *  more than one does. Worked out again only when the build items change.
     */
    setsOwn(Building) {
        var _a;
        const entries = this._game.availableCityBuildItems.entries(), known = this._setsOwn.get(Building);
        if (known !== undefined && known[0] === entries.length) {
            return known[1];
        }
        const candidates = entries.filter((Item) => Item === Building || Item.prototype instanceof Building), found = (_a = candidates.find((Item) => !candidates.some((other) => other !== Item && other.prototype instanceof Item))) !== null && _a !== void 0 ? _a : null;
        this._setsOwn.set(Building, [entries.length, found]);
        return found;
    }
    /** Whether the set's rules let `city` build `Item` now, without asking about every other item. */
    canBuild(city, Item) {
        return (0, buildRulesFor_1.buildRulesFor)(this._game.rules.get(Build_1.default), Item)
            .filter((rule) => rule.validate(city, Item))
            .every((rule) => rule.process(city, Item).validate());
    }
    /**
     * What `city` is offered to buy with its player's faith, each the same `FaithPurchase` for as long as its item, its
     *  cost and whose the city is stay the same, and, for a Missionary or an Inquisitor, the religion it would carry, so a client can name
     *  it by its id, and buys what it was shown.
     */
    purchasesIn(city) {
        var _a;
        const offers = this.offersIn(city), player = city.player(), known = (_a = this._purchases.get(city)) !== null && _a !== void 0 ? _a : new Map(), kept = new Map(), purchases = offers.map(([Item, cost]) => {
            const carries = Item === Missionary_1.default || Item === Inquisitor_1.default
                ? this.majority(city)
                : null, existing = known.get(Item), purchase = existing !== undefined &&
                existing.purchase.cost() === cost &&
                existing.player === player &&
                existing.carries === carries
                ? existing.purchase
                : new FaithPurchase_1.default(city, Item, cost);
            kept.set(Item, { carries, player, purchase });
            return purchase;
        });
        if (kept.size === 0) {
            this._purchases.delete(city);
        }
        else {
            this._purchases.set(city, kept);
        }
        return purchases;
    }
    /** The Missionary `city` is offered to buy with its player's faith, if any (`purchasesIn`). */
    purchase(city) {
        var _a;
        return ((_a = this.purchasesIn(city).find((purchase) => purchase.item() === Missionary_1.default)) !== null && _a !== void 0 ? _a : null);
    }
    /** Everything `player`'s cities can buy with faith now. */
    purchases(player) {
        return this.cities(player).flatMap((city) => this.purchasesIn(city));
    }
    /**
     * Buys `purchase` for `player`, if it's still one of the city's offers and the city is still theirs: spends the
     *  faith, and the item is made in the city, as if built there. A building bought is no longer built there too, and
     *  is recorded as bought with faith, so it sells for nothing. What was made, or null.
     */
    buy(player, purchase) {
        var _a, _b;
        const city = purchase.city();
        if (city.player() !== player ||
            !this.purchasesIn(city).includes(purchase) ||
            !this.store(player).spend(purchase.cost())) {
            return null;
        }
        (_a = this._purchases.get(city)) === null || _a === void 0 ? void 0 : _a.delete(purchase.item());
        const made = purchase.item().build(city, this._game.rules);
        // A building bought with faith sells for nothing (`religion:city-improvement/sell/faith-bought`).
        if (made instanceof CityImprovement_1.default) {
            this._game.extension(FaithBought_1.faithBought).add(made);
            // Nor is it built there any more. A city with no build record has nothing to stop.
            (_b = this._game.cityBuilds
                .filter((cityBuild) => cityBuild.city() === city)[0]) === null || _b === void 0 ? void 0 : _b.revalidate();
        }
        return made;
    }
    enhancements() {
        return this._game.extension(Enhancement_1.enhancements);
    }
    /**
     * What enhancing `religion` takes, one belief each: what completes its set, as Civilization V's has a founder belief,
     *  two follower beliefs and an enhancer belief. A religion founded with one belief, as before beliefs had kinds, is
     *  offered the rest of the set. None once it is enhanced.
     */
    enhancementPicks(religion) {
        if (this.enhancements().isEnhanced(religion)) {
            return [];
        }
        const held = this.heldBeliefs().byReligion(religion).map(Belief_1.kindOf), count = (kind) => held.filter((heldKind) => heldKind === kind).length;
        return [
            ...(count('founder') === 0 ? ['founder'] : []),
            ...new Array(Math.max(0, 2 - count('follower'))).fill('follower'),
            ...(count('enhancer') === 0 ? ['enhancer'] : []),
        ];
    }
    /**
     * The beliefs `religion` may be enhanced with: those of the kinds it takes that no religion holds yet, but the founder
     *  and follower beliefs kept for the religions still to be founded.
     */
    enhancementBeliefs(religion) {
        const picks = this.enhancementPicks(religion), left = this.religionBeliefsLeft(), reserved = this.religionsLeft(), 
        // A founder or follower belief is kept for each religion still to be founded, so enhancing early never leaves a
        //  religion founded later without one.
        spare = (kind) => kind === 'enhancer' ||
            left.filter((belief) => (0, Belief_1.kindOf)(belief) === kind).length > reserved;
        return left.filter((belief) => {
            const kind = (0, Belief_1.kindOf)(belief);
            return picks.includes(kind) && spare(kind);
        });
    }
    /**
     * Whether `unit` can enhance its player's religion now: a Great Prophet that hasn't spread it yet, in or beside its
     *  holy city while they hold it, the religion not yet enhanced and a belief left to enhance it with.
     */
    canEnhance(unit) {
        const religion = this.religionOf(unit.player());
        if (religion === null ||
            !(unit instanceof GreatProphet_1.default) ||
            unit.destroyed() ||
            this.enhancementBeliefs(religion).length === 0) {
            return false;
        }
        const holyCity = this.holyCityOf(religion);
        return (holyCity !== null &&
            holyCity.player() === unit.player() &&
            (unit.tile() === holyCity.tile() ||
                unit.tile().isNeighbourOf(holyCity.tile())) &&
            this.unspent(unit));
    }
    /** Whether `unit`, a Missionary or a Great Prophet, hasn't spread its religion yet. */
    unspent(unit) {
        return !this._game
            .extension(MissionarySpreads_1.missionarySpreads)
            .entries()
            .some((spreads) => spreads.unit() === unit && spreads.used() > 0);
    }
    /** The unit `player` has set out to enhance their religion with, until they answer or it no longer can. */
    enhancing(player) {
        var _a;
        const unit = (_a = this._enhancing.get(player)) !== null && _a !== void 0 ? _a : null;
        if (unit !== null && !this.canEnhance(unit)) {
            this.declineEnhancement(player);
            return null;
        }
        return unit;
    }
    /** `unit` sets out to enhance its player's religion, if it can: its player is then asked what with. */
    requestEnhancement(unit) {
        if (this.canEnhance(unit)) {
            this._enhancing.set(unit.player(), unit);
        }
    }
    /**
     * What `player` is offered to enhance their religion with, by the unit they set out to with, as the same
     *  `EnhancementOffer` for as long as it stays the same; none once that unit can no longer enhance it.
     */
    enhancementOffer(player) {
        const unit = this.enhancing(player), religion = this.religionOf(player);
        if (unit === null || religion === null || !this.canEnhance(unit)) {
            this._enhancing.delete(player);
            this._enhancementOffers.delete(player);
            return null;
        }
        const picks = this.enhancementPicks(religion), beliefs = this.enhancementBeliefs(religion), known = this._enhancementOffers.get(player), same = (list, other) => list.length === other.length &&
            list.every((item, index) => item === other[index]);
        if (known !== undefined &&
            known.unit() === unit &&
            same(known.picks(), picks) &&
            same(known.beliefs(), beliefs)) {
            return known;
        }
        const offer = new EnhancementOffer_1.default(religion, unit, beliefs, picks);
        this._enhancementOffers.set(player, offer);
        return offer;
    }
    /** Not now: `player` no longer sets out to enhance their religion, and keeps the unit. */
    declineEnhancement(player) {
        this._enhancing.delete(player);
        this._enhancementOffers.delete(player);
    }
    /**
     * Enhances `player`'s religion with `beliefs`, if `offer` is still what they're offered and they fill it: the unit is
     *  used up. The enhancement, or null.
     */
    enhance(player, offer, beliefs) {
        if (this.enhancementOffer(player) !== offer || !offer.accepts(beliefs)) {
            return null;
        }
        const religion = offer.religion(), held = this.heldBeliefs(), registry = this.enhancements(), enhancement = new Enhancement_1.default(religion, this._turn(), registry);
        beliefs.forEach((belief) => held.register(new HeldBelief_1.default(religion, belief, held)));
        registry.register(enhancement);
        this.beliefsChanged();
        this.declineEnhancement(player);
        offer.unit().destroy();
        return enhancement;
    }
    /** What founding the next religion costs `player`: more for each founded by those who found them (`foundsReligions`). */
    foundingCost(player) {
        return this.price(player, FoundedReligion_1.default, numbers_1.FIRST_FOUNDING_COST +
            numbers_1.NEXT_FOUNDING_COST *
                this.founded()
                    .entries()
                    .filter((founded) => this.foundsReligions(founded.founder())).length);
    }
    /**
     * What `player` is offered to found, if anything, as the same `FoundingOffer` for as long as its religions, cost and
     *  beliefs stay the same: a client tells an offer that has changed by its id.
     */
    offer(player) {
        const religions = this.religionsFor(player);
        if (religions.length === 0) {
            this._offers.delete(player);
            return null;
        }
        const cost = this.foundingCost(player), beliefs = this.foundingBeliefsLeft(), known = this._offers.get(player), same = (list, other) => list.length === other.length &&
            list.every((item, index) => item === other[index]);
        if (known !== undefined &&
            known.cost() === cost &&
            same(known.religions(), religions) &&
            same(known.beliefs(), beliefs)) {
            return known;
        }
        const offer = new FoundingOffer_1.default(religions, cost, beliefs);
        this._offers.set(player, offer);
        return offer;
    }
    /** Whether `player` is one of those who found pantheons and religions: unless a rule says not (`FoundsReligions`). */
    foundsReligions(player) {
        return this._game.rules
            .process(FoundsReligions_1.default, player)
            .every((founds) => founds);
    }
    /**
     * How many religions the game can have: half its players holding a city, rounded up, and one more. Those who found none
     *  don't count, and a religion one of them founded before the rules said so (in an older save) is over and above it,
     *  so that it takes no other player's place.
     */
    religionsAllowed() {
        return ((0, numbers_1.maxReligions)(this._game.players
            .entries()
            .filter((candidate) => !(0, isBarbarian_1.default)(candidate) &&
            this.cities(candidate).length > 0 &&
            this.foundsReligions(candidate)).length) +
            this.founded()
                .entries()
                .filter((founded) => !this.foundsReligions(founded.founder())).length);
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
     *  world has all the religions it can have, or they haven't the faith. The barbarians found none, nor does a player
     *  who isn't one of those who do (`foundsReligions`).
     */
    foundingRefusal(player) {
        const founded = this.founded();
        if ((0, isBarbarian_1.default)(player)) {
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
        if (founded.length >= this.religionsAllowed() ||
            this._game
                .extension(ReligionRegistry_1.religions)
                .entries()
                .every((religion) => founded.byReligion(religion) !== null)) {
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
    religionsFor(player) {
        if (this.foundingRefusal(player) !== null) {
            return [];
        }
        const founded = this.founded();
        return this._game
            .extension(ReligionRegistry_1.religions)
            .entries()
            .filter((religion) => founded.byReligion(religion) === null);
    }
    /**
     * The first religion `player` may found now (`religionsFor`), which a computer player founds, or null when they
     *  can't.
     */
    offerFor(player) {
        var _a;
        return (_a = this.religionsFor(player)[0]) !== null && _a !== void 0 ? _a : null;
    }
    /**
     * Founds `religion` for `player` with `beliefs`, if they still can and it's one they may choose (`religionsFor`): spends
     *  the faith, and converts their oldest city standing, its holy city. Where religion beliefs are left, `beliefs` must
     *  be one of each kind left of them (`foundingPicks`); where none are, none. A single belief, or null, is a list of
     *  it, or of none.
     */
    found(player, religion, beliefs) {
        const left = this.foundingBeliefsLeft(), chosen = beliefs === null ? [] : Array.isArray(beliefs) ? beliefs : [beliefs];
        if (!this.religionsFor(player).includes(religion) ||
            !(0, Belief_1.fillsPicks)((0, Belief_1.foundingPicks)(left), left, chosen)) {
            return null;
        }
        const [holyCity] = this.cities(player), founded = this.founded();
        if (!this.store(player).spend(this.foundingCost(player))) {
            return null;
        }
        const foundedReligion = new FoundedReligion_1.default(religion, player, holyCity, this._turn(), founded);
        founded.register(foundedReligion);
        const held = this.heldBeliefs();
        chosen.forEach((belief) => held.register(new HeldBelief_1.default(foundedReligion, belief, held)));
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
        this.beliefsChanged();
        this.refresh(holyCity);
        return foundedReligion;
    }
}
exports.ReligionState = ReligionState;
exports.default = ReligionState;
//# sourceMappingURL=state.js.map