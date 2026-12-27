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
exports.register = exports.STRATEGY_PRIORITY = void 0;
const Action_1 = require("@civ-clone/core-unit/Rules/Action");
const numbers_1 = require("./numbers");
const FoundingAsked_1 = __importDefault(require("./FoundingAsked"));
const MissionarySpreads_1 = __importStar(require("./MissionarySpreads"));
const LastingPressure_1 = __importStar(require("./LastingPressure"));
const GreatProphetPrice_1 = __importDefault(require("./Rules/GreatProphetPrice"));
const ProphetsBorn_1 = __importDefault(require("./ProphetsBorn"));
const UnitReligion_1 = __importDefault(require("./UnitReligion"));
const Created_1 = __importDefault(require("@civ-clone/core-unit/Rules/Created"));
const Transferred_1 = __importDefault(require("@civ-clone/core-unit/Rules/Transferred"));
const Low_1 = __importDefault(require("@civ-clone/core-rule/Priorities/Low"));
const prophetNames_1 = require("./prophetNames");
const GoodyHuts_1 = require("./GoodyHuts");
const Action_2 = __importDefault(require("@civ-clone/core-goody-hut/Rules/Action"));
const CityMajority_1 = require("@civ-clone/core-religion/CityMajority");
const BuildMissionary_1 = __importDefault(require("./Strategies/BuildMissionary"));
const BuildShrine_1 = __importDefault(require("./Strategies/BuildShrine"));
const Captured_1 = __importDefault(require("@civ-clone/core-city/Rules/Captured"));
const Shrine_1 = __importDefault(require("./Shrine"));
const Temple_1 = __importDefault(require("@civ-clone/base-city-improvement-temple/Temple"));
const BuyMissionary_1 = __importDefault(require("./Strategies/BuyMissionary"));
const BuyWithFaith_1 = __importDefault(require("@civ-clone/core-religion/BuyWithFaith"));
const BuildPriority_1 = __importDefault(require("@civ-clone/core-city-build/Rules/BuildPriority"));
const Build_1 = __importDefault(require("@civ-clone/core-city-build/Rules/Build"));
const Cathedral_1 = __importDefault(require("@civ-clone/base-city-improvement-cathedral/Cathedral"));
const Destroyed_1 = __importDefault(require("@civ-clone/core-city/Rules/Destroyed"));
const Yield_1 = __importDefault(require("@civ-clone/core-city/Rules/Yield"));
const Criterion_1 = __importDefault(require("@civ-clone/core-rule/Criterion"));
const Description_1 = __importDefault(require("@civ-clone/core-rule/Description"));
const Effect_1 = __importDefault(require("@civ-clone/core-rule/Effect"));
const Faith_1 = __importDefault(require("@civ-clone/base-yield-faith/Faith"));
const FoundPantheon_1 = __importDefault(require("@civ-clone/core-religion/FoundPantheon"));
const FoundPantheonNow_1 = __importDefault(require("./Strategies/FoundPantheonNow"));
const FoundReligion_1 = __importDefault(require("@civ-clone/core-religion/FoundReligion"));
const FoundReligionNow_1 = __importDefault(require("./Strategies/FoundReligionNow"));
const AnswerFoundingQuestion_1 = __importDefault(require("./Strategies/AnswerFoundingQuestion"));
const PantheonOffered_1 = __importDefault(require("@civ-clone/core-religion/PantheonOffered"));
const ReligionOffered_1 = __importDefault(require("@civ-clone/core-religion/ReligionOffered"));
const EnhanceReligion_1 = __importDefault(require("@civ-clone/core-religion/EnhanceReligion"));
const EnhanceReligionNow_1 = __importDefault(require("./Strategies/EnhanceReligionNow"));
const EnhancementSought_1 = __importDefault(require("@civ-clone/core-religion/Rules/EnhancementSought"));
const ReligionEnhancementOffered_1 = __importDefault(require("@civ-clone/core-religion/ReligionEnhancementOffered"));
const Beliefs_1 = require("@civ-clone/base-religion-beliefs/Beliefs");
const Beliefs_2 = require("@civ-clone/base-pantheon-beliefs/Beliefs");
const IgnoresZoneOfControl_1 = __importDefault(require("@civ-clone/base-unit-trait-ignores-zone-of-control/IgnoresZoneOfControl"));
const GreatProphet_1 = __importDefault(require("./GreatProphet"));
const Inquisitor_1 = __importDefault(require("./Inquisitor"));
const registerInquisitor_1 = __importDefault(require("./registerInquisitor"));
const Missionary_1 = __importDefault(require("./Missionary"));
const NonCombatant_1 = __importDefault(require("@civ-clone/base-unit-trait-non-combatant/NonCombatant"));
const Action_3 = __importDefault(require("@civ-clone/core-player/Rules/Action"));
const Priority_1 = __importDefault(require("@civ-clone/core-rule/Priority"));
const Priority_2 = __importDefault(require("@civ-clone/core-strategy/Rules/Priority"));
const state_1 = __importDefault(require("./lib/state"));
const Spread_1 = __importDefault(require("@civ-clone/core-religion/Rules/Spread"));
const SpreadReligion_1 = __importDefault(require("@civ-clone/core-religion/SpreadReligion"));
const TurnStart_1 = __importDefault(require("@civ-clone/core-player/Rules/TurnStart"));
const Destroyed_2 = __importDefault(require("@civ-clone/core-unit/Rules/Destroyed"));
const UseMissionary_1 = __importDefault(require("./Strategies/UseMissionary"));
const registerWonders_1 = __importDefault(require("./registerWonders"));
const Converted_1 = __importStar(require("./Converted"));
const FaithBought_1 = __importStar(require("./FaithBought"));
const Destroyed_3 = __importDefault(require("@civ-clone/core-city-improvement/Rules/Destroyed"));
const Sell_1 = __importDefault(require("@civ-clone/core-treasury/Rules/Sell"));
const SpendCost_1 = __importDefault(require("@civ-clone/core-treasury/SpendCost"));
const High_1 = __importDefault(require("@civ-clone/core-rule/Priorities/High"));
const GatheringHall_1 = __importDefault(require("./GatheringHall"));
const Founded_1 = __importDefault(require("@civ-clone/core-religion/Rules/Founded"));
const Gold_1 = __importDefault(require("@civ-clone/base-city-yield-gold/Gold"));
const MajorityChanged_1 = __importDefault(require("@civ-clone/core-religion/Rules/MajorityChanged"));
const Research_1 = __importDefault(require("@civ-clone/core-science/Yields/Research"));
const numbers_2 = require("./numbers");
const Beliefs_3 = require("@civ-clone/base-religion-beliefs/Beliefs");
const registerBeliefRules_1 = __importDefault(require("./registerBeliefRules"));
const BuildCost_1 = require("@civ-clone/core-city-build/Rules/BuildCost");
const defaultGame_1 = require("@civ-clone/core-game/defaultGame");
const registerHolySite_1 = __importDefault(require("./registerHolySite"));
const UnitTraits_1 = require("@civ-clone/core-unit/Rules/UnitTraits");
const Yield_2 = require("@civ-clone/core-unit/Rules/Yield");
/** Where the add-on's strategies come among a computer player's: before the set's, for the actions they handle. */
exports.STRATEGY_PRIORITY = 100;
/** The religion, faith and Missionary rules of the tickable religion, and its computer players' strategies, in `game`. */
const register = (game) => {
    // Whether the faith-bought sale rule is asking the others what they sell for, so it answers nothing itself.
    let askingSale = false;
    const state = new state_1.default(game, () => game.turn.value()), 
    // What the other `Sell` rules sell `improvement` for, in a resource one of its owner's treasuries is of, as that
    //  treasury takes the first value in its own (`PlayerTreasury#sell`), or else the first: null where none sells it
    //  now.
    otherSaleValue = (improvement) => {
        var _a, _b;
        if (askingSale) {
            return null;
        }
        askingSale = true;
        try {
            const values = game.rules.process(Sell_1.default, improvement), owner = improvement.city().player(), kept = game.playerTreasuries
                .filter((treasury) => treasury.player() === owner)
                .map((treasury) => treasury.yield());
            return ((_b = (_a = values.find((value) => kept.includes(value.resource()))) !== null && _a !== void 0 ? _a : values[0]) !== null && _b !== void 0 ? _b : null);
        }
        finally {
            askingSale = false;
        }
    }, cityAt = (tile) => game.cities.getByTile(tile), 
    // The religion the unit carries, which it would spread to the city at `tile`, any player's, their own
    //  included, unless every one of its citizens follows it already, as in Civilization V.
    spreadableAt = (unit, tile) => {
        const city = cityAt(tile), religion = state.religionOfUnit(unit);
        return city === null ||
            religion === null ||
            state.followersOf(city, religion) >= state.size(city) ||
            // An Inquisitor of the city's player keeps it out.
            state.guarded(city, religion)
            ? null
            : religion;
    }, 
    // What `source`, following `religion`, presses on `city` a turn: harder from a holy city, and as the pantheons of
    //  each side's players and the beliefs of each side's religions have it.
    // The religion `city` is the holy city of, if that religion holds Pilgrim Roads and its founder holds the city: a
    //  founder belief helps its founder alone, and again once they retake it.
    holyPilgrimRoads = (city) => {
        var _a;
        return (_a = state
            .founded()
            .entries()
            .find((founded) => state.holyCityOf(founded) === city &&
            founded.founder() === city.player() &&
            state.holds(founded, Beliefs_1.PilgrimRoadsBelief))) !== null && _a !== void 0 ? _a : null;
    }, 
    //  `follows` is what `city` followed at the start of the turn.
    // What Pilgrim Roads gives `city`: for its holy city, 1 for each PILGRIM_ROADS_CITIES cities following its religion, as
    //  last recorded; for any other, none.
    pilgrimRoadsFaith = (city) => {
        const religion = holyPilgrimRoads(city);
        return religion === null
            ? 0
            : Math.floor(game
                .extension(CityMajority_1.cityMajorities)
                .entries()
                .filter((majority) => majority.religion() === religion &&
                !majority.city().destroyed()).length / numbers_1.PILGRIM_ROADS_CITIES);
    }, pressureOn = (city, source, religion, follows) => Math.round(numbers_1.NEIGHBOUR_PRESSURE *
        (state.holyCityOf(religion) === source
            ? state.holds(religion, Beliefs_3.ShiningSeatBelief)
                ? numbers_2.SHINING_SEAT_MULTIPLIER
                : numbers_1.HOLY_CITY_MULTIPLIER
            : 1) *
        (state.belief(source.player()) === Beliefs_2.SacredFlameBelief
            ? 1 + numbers_1.SACRED_FLAME_PERCENT / 100
            : 1) *
        (state.belief(city.player()) === Beliefs_2.SteadfastHeartsBelief &&
            religion.founder() !== city.player()
            ? 1 - numbers_1.STEADFAST_HEARTS_PERCENT / 100
            : 1) *
        (state.holds(religion, Beliefs_1.FervourBelief)
            ? 1 + numbers_1.FERVOUR_PERCENT / 100
            : 1) *
        (follows !== religion && state.holds(follows, Beliefs_1.SanctuaryBelief)
            ? 1 - numbers_1.SANCTUARY_PERCENT / 100
            : 1)), 
    // How low `religion`'s pressure on `city` can fade: what Missionaries and Great Prophets spread there, and in its holy
    //  city as much as founding it pressed, which keeps the city its own against no religion as it grows and against
    //  everything that lasts there of the others'. It's worked out afresh for a holy city, so a save from before
    //  pressure faded keeps its holy cities too.
    lastingOn = (city, religion) => {
        const lasting = game.extension(LastingPressure_1.lastingPressures);
        return (lasting.of(city, religion) +
            (state.holyCityOf(religion) === city
                ? numbers_1.FOUNDING_PRESSURE +
                    state.size(city) * numbers_1.PRESSURE_PER_CITIZEN +
                    lasting
                        .entries()
                        .filter((other) => other.city() === city && other.religion() !== religion)
                        .reduce((sum, other) => sum + other.value(), 0)
                : 0));
    }, 
    // Each turn PRESSURE_FADE of each religion's pressure on `city` above what lasts fades, so a neighbour's levels out
    //  rather than building up for ever. The last of it goes too, and a religion with none left is forgotten there.
    fade = (city) => {
        const follows = state.majority(city), 
        // Deep Roots: the religion the city follows fades more slowly there.
        rootedIn = state.holds(follows, Beliefs_3.DeepRootsBelief) ? follows : null;
        state
            .pressures()
            .forCity(city)
            .forEach((pressure) => {
            const lasting = lastingOn(city, pressure.religion()), above = pressure.value() - lasting;
            if (above <= 0) {
                return;
            }
            pressure.add(-Math.ceil(above *
                (pressure.religion() === rootedIn
                    ? numbers_2.DEEP_ROOTS_FADE
                    : numbers_1.PRESSURE_FADE)));
            if (pressure.value() <= 0) {
                state.pressures().unregister(pressure);
            }
        });
    }, strategies = [
        new FoundPantheonNow_1.default(game.rules, state),
        new FoundReligionNow_1.default(game.rules, state),
        new AnswerFoundingQuestion_1.default(game.rules, state),
        new BuildMissionary_1.default(game.rules, game.cities, game.landMasses, game.units, state),
        new BuyMissionary_1.default(game.rules, game.cities, game.landMasses, state),
        new BuildShrine_1.default(game.rules, game.cityGrowth, game.cityImprovements, game.units, state),
        new UseMissionary_1.default(game.rules, game.cities, game.landMasses, game.pathFinders, game.turn, state),
    ];
    game.classes.register(GoodyHuts_1.FaithGoodyHut, FoundingAsked_1.default, GreatProphet_1.default, LastingPressure_1.default, Missionary_1.default, Converted_1.default, FaithBought_1.default, GatheringHall_1.default, MissionarySpreads_1.default, GoodyHuts_1.ProphetRumoursGoodyHut, ProphetsBorn_1.default, Shrine_1.default, UnitReligion_1.default);
    game.availableCityBuildItems.register(Missionary_1.default, Shrine_1.default);
    game.rules.register(
    // A city following a religion produces faith.
    new Yield_1.default('religion:city/yield/following-faith', new Criterion_1.default((city) => state.majority(city) !== null), new Effect_1.default(() => new Faith_1.default(numbers_1.FOLLOWING_CITY_FAITH, 'religion:following'))), 
    // Devotion: each city following a religion that holds it gathers more.
    new Yield_1.default('religion:city/yield/devotion', new Criterion_1.default((city) => state.holds(state.majority(city), Beliefs_1.DevotionBelief)), new Effect_1.default(() => new Faith_1.default(numbers_1.DEVOTION_FAITH, 'religion:devotion'))), 
    // Pilgrim Roads: a holy city whose religion holds it gathers more for the cities following it, wherever they are.
    new Yield_1.default('religion:city/yield/pilgrim-roads', new Criterion_1.default((city) => pilgrimRoadsFaith(city) > 0), new Effect_1.default((city) => new Faith_1.default(pilgrimRoadsFaith(city), 'religion:pilgrim-roads'))), 
    // Hearth Spirits: each of the pantheon's player's cities gathers more.
    new Yield_1.default('religion:city/yield/hearth-spirits', new Criterion_1.default((city) => state.belief(city.player()) === Beliefs_2.HearthSpiritsBelief), new Effect_1.default(() => new Faith_1.default(numbers_1.HEARTH_SPIRITS_FAITH, 'religion:hearth-spirits'))), 
    // A pantheon: offered while the player has the faith and a belief is left to them, and they've none yet. The first
    //  time, it's a question they must answer before their turn ends; once they have, a standing offer.
    new Action_3.default('religion:player/action/pantheon-offered', new Criterion_1.default((player) => !state.asked(player, 'pantheon') &&
        state.pantheonBeliefsFor(player) !== null), new Effect_1.default((player) => [
        new PantheonOffered_1.default(player, state.pantheonOffer(player), (founder, belief) => state.foundPantheon(founder, belief) !== null, (asked) => state.answered(asked, 'pantheon')),
    ])), new Action_3.default('religion:player/action/found-pantheon', new Criterion_1.default((player) => state.asked(player, 'pantheon') &&
        state.pantheonBeliefsFor(player) !== null), new Effect_1.default((player) => [
        new FoundPantheon_1.default(player, state.pantheonOffer(player), (founder, belief) => state.foundPantheon(founder, belief) !== null),
    ])), 
    // Buying with faith: a Missionary, offered in each city following a religion, and an Inquisitor once it's enhanced; a Temple, then a
    //  Cathedral, in any of their cities following a religion holding Open Doors; and a Gathering Hall, in any following
    //  one holding Gathering Halls; while they have the faith.
    new Action_3.default('religion:player/action/buy-with-faith', new Criterion_1.default(() => state.founded().length > 0), new Effect_1.default((player) => state
        .purchases(player)
        .map((purchase) => new BuyWithFaith_1.default(player, purchase, (buyer, bought) => state.buy(buyer, bought) !== null)))), 
    // Founding: offered while the player has the faith, there's a religion left, and they've founded none, with every
    //  religion not yet founded to choose from. The first time, it's a question they must answer before their turn
    //  ends; once they have, a standing offer. Only while it's the offer standing now: one held since another player
    //  founded, which changes what's left and what it costs, is refused.
    new Action_3.default('religion:player/action/religion-offered', new Criterion_1.default((player) => !state.asked(player, 'religion') && state.offerFor(player) !== null), new Effect_1.default((player) => {
        const offer = state.offer(player);
        return [
            new ReligionOffered_1.default(player, offer, (founder, religion, beliefs) => state.offer(founder) === offer &&
                state.found(founder, religion, beliefs) !== null, (asked) => state.answered(asked, 'religion')),
        ];
    })), new Action_3.default('religion:player/action/found-religion', new Criterion_1.default((player) => state.asked(player, 'religion') && state.offerFor(player) !== null), new Effect_1.default((player) => {
        const offer = state.offer(player);
        return [
            new FoundReligion_1.default(player, offer, (founder, religion, beliefs) => state.offer(founder) === offer &&
                state.found(founder, religion, beliefs) !== null),
        ];
    })), 
    // Enhancing: a Great Prophet that hasn't spread its religion, in or beside its holy city, sets out to enhance it, which
    //  takes none of its moves; its player is then asked what with, a question they must answer before their turn ends.
    //  Answered, the Prophet is used up; not now, it's kept, and can set out again.
    new Action_1.Action('religion:unit/action/enhance-religion', Action_1.hasMovesLeft, new Criterion_1.default((unit, to, from) => to === from), new Criterion_1.default((unit) => state.enhancing(unit.player()) === null && state.canEnhance(unit)), new Effect_1.default((unit, to, from) => new EnhanceReligion_1.default(from, to, unit, state.religionOf(unit.player()), game.rules))), new EnhancementSought_1.default('religion:unit/enhancement-sought', new Effect_1.default((unit) => state.requestEnhancement(unit))), new Action_3.default('religion:player/action/enhancement-offered', new Criterion_1.default((player) => state.enhancementOffer(player) !== null), new Effect_1.default((player) => [
        new ReligionEnhancementOffered_1.default(player, state.enhancementOffer(player), (enhancer, offer, beliefs) => state.enhance(enhancer, offer, beliefs) !== null, (asked) => state.declineEnhancement(asked)),
    ])), 
    // A Great Prophet is born to a religion's founder whose faith has reached its price (`greatProphetFaith`), one living at a
    //  time: in their holy city while it's theirs, or else their oldest city. Its faith is spent only once it's born.
    new TurnStart_1.default('religion:player/turn-start/great-prophet', new Effect_1.default((player) => {
        const religion = state.founded().byFounder(player);
        if (religion === null ||
            state.store(player).value() < state.greatProphetFaith(player) ||
            game.units
                .getByPlayer(player)
                .some((unit) => unit instanceof GreatProphet_1.default && !unit.destroyed())) {
            return;
        }
        const holyCity = state.holyCityOf(religion), [city = null] = holyCity !== null && holyCity.player() === player
            ? [holyCity]
            : state.cities(player);
        if (city === null ||
            !state.store(player).spend(state.greatProphetFaith(player))) {
            return;
        }
        state.bearProphet(city, true);
    })), 
    // What each costs, listed. After any other's, so another rule set can price them its own way.
    new GreatProphetPrice_1.default('religion:great-prophet/price', new Low_1.default(), new Effect_1.default((_, had) => (0, numbers_1.greatProphetPrice)(had))), 
    // A Great Prophet keeps its name when it changes hands: any other its old owner gave it is lost, as every unit's is.
    new Transferred_1.default('religion:unit/transferred/great-prophet-name', new Criterion_1.default((unit) => unit instanceof GreatProphet_1.default), new Effect_1.default((unit, _, __, previousName) => {
        if (typeof previousName === 'string' &&
            unit.name() === null &&
            prophetNames_1.prophetNames.includes(previousName)) {
            unit.setName(previousName);
        }
    })), 
    // Each turn a player's cities feel the religions of the cities near them, as their own press on theirs; a holy
    //  city harder, and on itself as well.
    new TurnStart_1.default('religion:player/turn-start/pressure', new Effect_1.default((player) => {
        const sources = game.cities
            .entries()
            .filter((city) => !city.destroyed())
            .map((city) => [
            city,
            state.majority(city),
        ])
            .filter((source) => source[1] !== null);
        state.cities(player).forEach((city) => {
            fade(city);
            const follows = state.majority(city);
            // A holy city presses its religion on itself too, whatever it follows, so it keeps it as it grows, and may
            //  come back to it.
            [
                ...sources.filter(([source, religion]) => source !== city &&
                    source.tile().distanceFrom(city.tile()) <=
                        state.neighbourDistance(religion)),
                ...state
                    .holyTo(city)
                    .map((religion) => [city, religion]),
            ].forEach(([source, religion]) => state
                .pressures()
                .add(city, religion, pressureOn(city, source, religion, follows)));
            // Against what it last followed: a city that grew or shrank since may have changed already.
            state.refresh(city);
        });
    })), 
    // The Missionary: built in a city following a religion, which it carries, and spreads to a city it stands in or beside.
    ...(0, BuildCost_1.buildCost)(Missionary_1.default, numbers_1.MISSIONARY_COST, 'religion:city/build-cost'), ...(0, Yield_2.unitYield)(Missionary_1.default, 0, 1, 2, 1), 
    // Its base yields too, which match its own type only: the Civilopedia shows them.
    ...(0, Yield_2.unitYield)(GreatProphet_1.default, 0, 1, 2, 1), 
    // A traveller, as Civ1's Diplomat and Caravan: it can't take a city, needs no shield of support in the sets that
    //  charge one, and passes enemy units as they do.
    ...(0, UnitTraits_1.unitTraits)('religion:unit/trait', Missionary_1.default, NonCombatant_1.default, IgnoresZoneOfControl_1.default), new Build_1.default('religion:city/build/missionary-needs-a-religion', Missionary_1.default, new Criterion_1.default((city, BuildItem) => BuildItem === Missionary_1.default), new Effect_1.default((city) => new Criterion_1.default(() => state.majority(city) !== null))), 
    // A Missionary, or an Inquisitor, carries what its city follows as it's made. A Great Prophet's is its player's own (`religionOfUnit`).
    new Created_1.default('religion:unit/created/religion', new Criterion_1.default((unit) => unit instanceof Inquisitor_1.default ||
        (unit instanceof Missionary_1.default && !(unit instanceof GreatProphet_1.default))), new Effect_1.default((unit) => {
        var _a;
        const city = unit.city(), 
        // A city can lose its majority as it grows and finish one in the same step, before its record is brought up
        //  to date: the Missionary carries what it was made following, as recorded.
        religion = city === null
            ? null
            : (_a = state.majority(city)) !== null && _a !== void 0 ? _a : game.extension(CityMajority_1.cityMajorities).forCity(city);
        if (religion !== null) {
            state.unitReligions().carry(unit, religion);
        }
    })), 
    // A city that comes to follow nothing stops building one, and one that comes to follow another religion pays what
    //  that religion's cost.
    new MajorityChanged_1.default('religion:city/majority-changed/missionary-build', new Criterion_1.default((city) => !city.destroyed()), new Effect_1.default((city, _, now) => game.cityBuilds
        .filter((cityBuild) => {
        var _a;
        return cityBuild.city() === city &&
            ((_a = cityBuild.building()) === null || _a === void 0 ? void 0 : _a.item()) === Missionary_1.default;
    })
        .forEach((cityBuild) => now === null ? cityBuild.revalidate() : cityBuild.reprice()))), 
    // One made where nothing was followed has its player's own religion, which it keeps as it changes hands.
    new Transferred_1.default('religion:unit/transferred/religion', new Criterion_1.default((unit) => unit instanceof Missionary_1.default &&
        !(unit instanceof GreatProphet_1.default) &&
        state.unitReligions().of(unit) === null), new Effect_1.default((unit, _, before) => {
        const religion = state.religionOf(before);
        if (religion !== null) {
            state.unitReligions().carry(unit, religion);
        }
    })), 
    // The Shrine: any city can build it, as Civilization V's needs only Pottery, and it's the first faith a player has,
    //  as no city gathers any of its own; gathers faith in its city; lost whenever the city is taken, as Civ1's Temple
    //  is, retaken by its founder or not.
    ...(0, BuildCost_1.buildCost)(Shrine_1.default, numbers_1.SHRINE_COST, 'religion:city/build-cost'), 
    // The Gathering Hall isn't on any city's build list, so only faith buys it; its cost in shields is what it sells
    //  for, and what a set's upkeep would be reckoned from, as any building's.
    ...(0, BuildCost_1.buildCost)(GatheringHall_1.default, numbers_1.GATHERING_HALL_SHIELDS, 'religion:city/build-cost'), new BuildPriority_1.default('religion:city/build-priority/shrine', new Criterion_1.default((cityBuild, BuildItem) => BuildItem === Shrine_1.default &&
        game.cityGrowth.getByCity(cityBuild.city()).size() >=
            numbers_1.SHRINE_FROM_SIZE &&
        // One who founds nothing has little to spend faith on.
        state.foundsReligions(cityBuild.city().player())), new Effect_1.default(() => numbers_1.SHRINE_PRIORITY)), new Yield_1.default('religion:city/yield/shrine', new Criterion_1.default((city) => game.cityImprovements
        .getByCity(city)
        .some((improvement) => improvement instanceof Shrine_1.default)), new Effect_1.default(() => new Faith_1.default(numbers_1.SHRINE_FAITH, 'religion:shrine')), new Description_1.default({
        type: 'city_yield',
        subject: Shrine_1.default,
        yield: Faith_1.default,
        value: numbers_1.SHRINE_FAITH,
    })), 
    // A Gathering Hall gathers faith, wherever it stands.
    new Yield_1.default('religion:city/yield/gathering-hall', new Criterion_1.default((city) => game.cityImprovements
        .getByCity(city)
        .some((improvement) => improvement instanceof GatheringHall_1.default)), new Effect_1.default(() => new Faith_1.default(numbers_1.GATHERING_HALL_FAITH, 'religion:gathering-hall')), new Description_1.default({
        type: 'city_yield',
        subject: GatheringHall_1.default,
        yield: Faith_1.default,
        value: numbers_1.GATHERING_HALL_FAITH,
    })), 
    // The rule set's own Temple gathers faith too, besides what the rule set has it do.
    new Yield_1.default('religion:city/yield/temple', new Criterion_1.default((city) => game.cityImprovements
        .getByCity(city)
        .some((improvement) => improvement instanceof Temple_1.default)), new Effect_1.default(() => new Faith_1.default(numbers_1.TEMPLE_FAITH, 'religion:temple')), new Description_1.default({
        type: 'city_yield',
        subject: Temple_1.default,
        yield: Faith_1.default,
        value: numbers_1.TEMPLE_FAITH,
    })), 
    // And its Cathedral, more.
    new Yield_1.default('religion:city/yield/cathedral', new Criterion_1.default((city) => game.cityImprovements
        .getByCity(city)
        .some((improvement) => improvement instanceof Cathedral_1.default)), new Effect_1.default(() => new Faith_1.default(numbers_1.CATHEDRAL_FAITH, 'religion:cathedral')), new Description_1.default({
        type: 'city_yield',
        subject: Cathedral_1.default,
        yield: Faith_1.default,
        value: numbers_1.CATHEDRAL_FAITH,
    })), new Captured_1.default('religion:city/captured/shrine', new Effect_1.default((city) => game.cityImprovements
        .getByCity(city)
        .filter((improvement) => improvement instanceof Shrine_1.default)
        .forEach((improvement) => improvement.destroy()))), 
    // From the city's tile or one beside it, as Civilization V's spreads from the city's lands: a Missionary can't
    //  walk into another player's city. The action is aimed at the city's tile, where it was offered, as a page asks
    //  for an order by the tile it is aimed at (`unit.actions(to)`); the Missionary stays where it stands.
    new Action_1.Action('religion:unit/action/spread-religion', Action_1.hasMovesLeft, new Criterion_1.default((unit, to, from) => to === from || to.isNeighbourOf(from)), new Criterion_1.default((unit) => unit instanceof Missionary_1.default), new Criterion_1.default((unit, to) => spreadableAt(unit, to) !== null), new Effect_1.default((unit, to, from) => new SpreadReligion_1.default(from, to, unit, cityAt(to), spreadableAt(unit, to), game.rules))), new Spread_1.default('religion:unit/spread/missionary', new Criterion_1.default((unit) => unit instanceof Missionary_1.default), new Effect_1.default((unit, city, religion) => {
        var _a;
        const pressure = state.spreadPressure(unit, city, religion), followed = state.majority(city);
        // Scholars' Exchange: research for the founder, for spreading into a city following another religion.
        if (unit.player() === religion.founder() &&
            followed !== null &&
            followed !== religion &&
            state.holds(religion, Beliefs_3.ScholarsExchangeBelief)) {
            // Through `filter`, as `getByPlayer` throws for a player without research of their own.
            (_a = game.playerResearch
                .filter((research) => research.player() === religion.founder())[0]) === null || _a === void 0 ? void 0 : _a.add(new Research_1.default(numbers_2.SCHOLARS_EXCHANGE_RESEARCH, 'religion:ScholarsExchangeBelief'));
        }
        // What it spreads lasts: only the pressure of the cities near it fades.
        state.pressures().add(city, religion, pressure);
        game.extension(LastingPressure_1.lastingPressures).add(city, religion, pressure);
        state.refresh(city);
        const spreads = game.extension(MissionarySpreads_1.missionarySpreads), used = spreads.forUnit(unit);
        // A spread is the Missionary's turn.
        unit.moves().set(0);
        if (used.use() >= state.spreadsOf(unit)) {
            spreads.unregister(used);
            unit.destroy();
        }
    })), 
    // Welcome Gifts and Convert Offerings: a city first following a religion, other than its holy city as it's founded,
    //  gives its founder gold and faith.
    new MajorityChanged_1.default('religion:city/majority-changed/converted', new Effect_1.default((city, before, now) => {
        var _a;
        if (now === null ||
            now.holyCity() === city ||
            !game.extension(Converted_1.converted).convert(city, now)) {
            return;
        }
        const founder = now.founder();
        if (state.holds(now, Beliefs_3.WelcomeGiftsBelief)) {
            // Through `filter`, as `getByPlayerAndType` throws for a player without a treasury of gold.
            (_a = game.playerTreasuries
                .filter((treasury) => treasury.player() === founder && treasury.yield() === Gold_1.default)[0]) === null || _a === void 0 ? void 0 : _a.add(numbers_2.WELCOME_GIFTS_GOLD);
        }
        if (state.holds(now, Beliefs_3.ConvertOfferingsBelief)) {
            state.store(founder).add(numbers_2.CONVERT_OFFERINGS_FAITH);
        }
    })), 
    // First Mission: a Missionary in the holy city as the religion is founded.
    new Founded_1.default('religion:religion/founded/first-mission', new Criterion_1.default((religion) => state.holds(religion, Beliefs_3.FirstMissionBelief)), new Effect_1.default((religion) => {
        state
            .unitReligions()
            .carry(Missionary_1.default.build(religion.holyCity(), game.rules), religion);
    })), 
    // A building bought with faith sells for nothing, so faith can't be turned into gold: buying a Gathering Hall for
    //  faith and selling it for gold each turn, say. Before the sets' own sale values, whose first a treasury takes,
    //  and only where one of them sells it now at all, as a set allows one sale a turn.
    new Sell_1.default('religion:city-improvement/sell/faith-bought', new High_1.default(), new Criterion_1.default((improvement) => game.extension(FaithBought_1.faithBought).has(improvement) &&
        otherSaleValue(improvement) !== null), new Effect_1.default((improvement) => new SpendCost_1.default(otherSaleValue(improvement).resource(), 0))), 
    // An improvement destroyed, sold or not, is forgotten.
    new Destroyed_3.default('religion:city-improvement/destroyed/faith-bought', new Effect_1.default((improvement) => game.extension(FaithBought_1.faithBought).forget(improvement))), 
    // A city destroyed follows nothing now, which the rules are told, and its religion's records go with it.
    new Destroyed_1.default('religion:city/destroyed', new Effect_1.default((city) => {
        state.refresh(city);
        const majorities = game.extension(CityMajority_1.cityMajorities);
        state.pressures().forget(city);
        game.extension(LastingPressure_1.lastingPressures).forget(city);
        game.extension(Converted_1.converted).forget(city);
        game
            .extension(FaithBought_1.faithBought)
            .entries()
            .filter((bought) => bought.improvement().city() === city)
            .forEach((bought) => game.extension(FaithBought_1.faithBought).forget(bought.improvement()));
        majorities.unregister(...majorities.entries().filter((majority) => majority.city() === city));
    })), 
    // A Missionary or an Inquisitor destroyed, its spreads and its religion are forgotten.
    new Destroyed_2.default('religion:unit/destroyed', new Criterion_1.default((unit) => unit instanceof Missionary_1.default || unit instanceof Inquisitor_1.default), new Effect_1.default((unit) => {
        const spreads = game.extension(MissionarySpreads_1.missionarySpreads);
        spreads.unregister(...spreads.entries().filter((used) => used.unit() === unit));
        state.unitReligions().forget(unit);
    })), 
    // The add-on's strategies come first, for the actions they handle: they are registered after the set's, which
    //  would otherwise take every city's choice and every unit's turn before them.
    ...strategies.map((strategy) => new Priority_2.default(`religion:strategy/priority/${strategy.constructor.name}`, new Criterion_1.default((action, candidate) => candidate === strategy), new Effect_1.default(() => new Priority_1.default(exports.STRATEGY_PRIORITY)))));
    // A hut can hold faith, as one more of the outcomes a hut picks from evenly, where the rule set's huts pick among the
    //  outcomes offered (Civ1's, through `Action` rules): only where the set's own would give the unit something, so a
    //  Barbarian or an aircraft, which scatters a hut, still gets nothing.
    //  While it asks the others, it gives nothing itself: another add-on's rule of the same kind, asking this one in turn,
    //  is answered rather than asked back without end.
    let askingOthers = false;
    const hutFaith = new Action_2.default('religion:goody-hut/action/faith', new Criterion_1.default((goodyHut, unit) => {
        if (askingOthers) {
            return false;
        }
        askingOthers = true;
        try {
            return game.rules
                .get(Action_2.default)
                .some((rule) => rule !== hutFaith && rule.validate(goodyHut, unit));
        }
        finally {
            askingOthers = false;
        }
    }), new Effect_1.default((goodyHut, unit) => state.founded().byFounder(unit.player()) === null
        ? new GoodyHuts_1.FaithGoodyHut(goodyHut, unit, state, state.listedPantheonCost())
        : new GoodyHuts_1.ProphetRumoursGoodyHut(goodyHut, unit, state, numbers_1.GOODY_HUT_FAITH)));
    game.rules.register(hutFaith);
    // The religious Wonders.
    (0, registerWonders_1.default)(game, state);
    // What the beliefs that change what a city makes do.
    (0, registerBeliefRules_1.default)(game, state);
    game.strategies.register(...strategies);
    // A Great Prophet enhances its religion before the Missionary's strategy would have it spread.
    const enhanceReligionNow = new EnhanceReligionNow_1.default(game.rules, game.landMasses, game.pathFinders, game.turn, state);
    game.rules.register(new Priority_2.default('religion:strategy/priority/EnhanceReligionNow', new Criterion_1.default((action, candidate) => candidate === enhanceReligionNow), new Effect_1.default(() => new Priority_1.default(exports.STRATEGY_PRIORITY - 1))));
    game.strategies.register(enhanceReligionNow);
    (0, registerInquisitor_1.default)(game, state, exports.STRATEGY_PRIORITY);
    // The Holy Site, and its strategy, after the Missionary's.
    (0, registerHolySite_1.default)(game, state, exports.STRATEGY_PRIORITY, strategies.find((strategy) => strategy instanceof UseMissionary_1.default));
};
exports.register = register;
// The plugin loader imports each package for this side effect.
(0, exports.register)(defaultGame_1.defaultGame);
exports.default = exports.register;
//# sourceMappingURL=registerRules.js.map