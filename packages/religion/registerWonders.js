"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerWonders = exports.hasWonder = exports.requiresHolyCity = exports.holyCity = exports.requiresAdvance = void 0;
const numbers_1 = require("./numbers");
const Wonders_1 = require("./Wonders");
const Requirement_1 = require("@civ-clone/core-requirement/Requirement");
const BuildPriority_1 = __importDefault(require("@civ-clone/core-city-build/Rules/BuildPriority"));
const Build_1 = __importDefault(require("@civ-clone/core-city-build/Rules/Build"));
const BulidingComplete_1 = __importDefault(require("@civ-clone/core-city-build/Rules/BulidingComplete"));
const CeremonialBurial_1 = __importDefault(require("@civ-clone/base-science-advance-ceremonialburial/CeremonialBurial"));
const Yield_1 = __importDefault(require("@civ-clone/core-city/Rules/Yield"));
const Criterion_1 = __importDefault(require("@civ-clone/core-rule/Criterion"));
const Description_1 = __importDefault(require("@civ-clone/core-rule/Description"));
const Effect_1 = __importDefault(require("@civ-clone/core-rule/Effect"));
const ExtraSpreads_1 = __importDefault(require("./Rules/ExtraSpreads"));
const Faith_1 = __importDefault(require("@civ-clone/base-yield-faith/Faith"));
const GreatProphet_1 = __importDefault(require("./GreatProphet"));
const Missionary_1 = __importDefault(require("./Missionary"));
const Monotheism_1 = __importDefault(require("@civ-clone/base-science-advance-monotheism/Monotheism"));
const Philosophy_1 = __importDefault(require("@civ-clone/base-science-advance-philosophy/Philosophy"));
const ReligionAdvance_1 = __importDefault(require("@civ-clone/base-science-advance-religion/ReligionAdvance"));
const BuildCost_1 = require("@civ-clone/core-city-build/Rules/BuildCost");
/**
 * The advance a city's player needs before it can build each religious Wonder, as the sets' own Wonders have theirs:
 *  entries in the game's `requirements`, so the Civilopedia says "Needs …". Each is an advance every set has, of the
 *  same class in each: Ceremonial Burial and Philosophy are in Civilization's and Civilization II's alike. Monotheism is
 *  only Civilization II's, so Hagia Sophia and Borobudur need one of Monotheism or, under Civilization's sets, which
 *  have no Monotheism, Religion, the advance Civilization's Michelangelo's Chapel needs: a player can only ever
 *  discover the one their set has.
 */
exports.requiresAdvance = [
    ...(0, Requirement_1.table)('religion:city/build/requires-advance', 'requires', [
        [Wonders_1.Stonehenge, CeremonialBurial_1.default],
        [Wonders_1.GreatMosqueOfDjenne, Philosophy_1.default],
    ]),
    ...(0, Requirement_1.table)('religion:city/build/requires-advance', 'requires', [
        [Wonders_1.HagiaSophia, Monotheism_1.default, ReligionAdvance_1.default],
        [Wonders_1.Borobudur, Monotheism_1.default, ReligionAdvance_1.default],
    ], { mode: 'any' }),
];
/**
 * A city that is the holy city of a religion, any player's, as it stands now: one taken from the religion's founder is
 *  still its holy city, now its new owner's. A holy city stays one for as long as it stands.
 */
exports.holyCity = new Requirement_1.Condition('religion:holy-city');
/**
 * Borobudur is built only in a holy city (`holyCity`). Like the advances, an entry in the game's `requirements`, so the
 *  Civilopedia and the reasons a city can't build it say so, and its rule shares its id.
 */
exports.requiresHolyCity = (0, Requirement_1.table)('religion:city/build/requires-holy-city', 'requires', [[Wonders_1.Borobudur, exports.holyCity]], { range: 'city' });
/** Whether `city` stands and has a `WonderType` standing in it. */
const hasWonder = (game, city, WonderType) => city !== null &&
    !city.destroyed() &&
    game.wonders
        .getByCity(city)
        .some((wonder) => wonder instanceof WonderType && !wonder.destroyed());
exports.hasWonder = hasWonder;
/**
 * The religious Wonders, when the Religion add-on is on: Civilization V's Stonehenge, Great Mosque of Djenné, Hagia
 *  Sophia and Borobudur, adapted. That each is built once in the world, that a completed one is the world's, and how a
 *  computer player wants any Wonder are the set's own rules, which apply to every Wonder.
 */
const registerWonders = (game, state) => {
    const religiousWonders = [
        Wonders_1.GreatMosqueOfDjenne,
        Wonders_1.HagiaSophia,
        Wonders_1.Borobudur,
    ], 
    // Whether `city`'s player has discovered `target`. A player with no research (in a game without science) has
    //  discovered nothing.
    discovered = (city, target) => game.playerResearch
        .getBy('player', city.player())
        .some((research) => research.completed(target)), 
    // Whether `city` meets `target`: is a holy city, for `holyCity`, or its player has discovered the advance.
    holds = (city, target) => target instanceof Requirement_1.Condition && target.id === exports.holyCity.id
        ? state
            .founded()
            .entries()
            .some((founded) => founded.holyCity() === city)
        : target instanceof Requirement_1.Condition
            ? false
            : discovered(city, target), 
    // Units made in `city`, as if built there: each carries the religion the city follows, or else, once
    //  they have founded one, its player's own (`religionOfUnit`).
    give = (city, UnitType, count) => {
        for (let made = 0; made < count; made++) {
            UnitType.build(city, game.rules);
        }
    };
    game.classes.register(Wonders_1.Stonehenge, Wonders_1.GreatMosqueOfDjenne, Wonders_1.HagiaSophia, Wonders_1.Borobudur);
    game.availableCityBuildItems.register(Wonders_1.Stonehenge, Wonders_1.GreatMosqueOfDjenne, Wonders_1.HagiaSophia, Wonders_1.Borobudur);
    game.requirements.add((entry) => entry.relation !== 'requires'
        ? []
        : [
            new Build_1.default(entry.id, entry.subject, new Criterion_1.default((city, BuildItem) => BuildItem === entry.subject), new Effect_1.default((city) => new Criterion_1.default(() => (0, Requirement_1.met)(entry, (target) => holds(city, target))))),
        ], ...exports.requiresAdvance, ...exports.requiresHolyCity);
    game.rules.register(...(0, BuildCost_1.buildCost)(Wonders_1.Stonehenge, numbers_1.STONEHENGE_COST, 'religion:city/build-cost'), ...(0, BuildCost_1.buildCost)(Wonders_1.GreatMosqueOfDjenne, numbers_1.GREAT_MOSQUE_OF_DJENNE_COST, 'religion:city/build-cost'), ...(0, BuildCost_1.buildCost)(Wonders_1.HagiaSophia, numbers_1.HAGIA_SOPHIA_COST, 'religion:city/build-cost'), ...(0, BuildCost_1.buildCost)(Wonders_1.Borobudur, numbers_1.BOROBUDUR_COST, 'religion:city/build-cost'), 
    // Stonehenge gathers faith in its city.
    new Yield_1.default('religion:city/yield/stonehenge', new Criterion_1.default((city) => (0, exports.hasWonder)(game, city, Wonders_1.Stonehenge)), new Effect_1.default(() => new Faith_1.default(numbers_1.STONEHENGE_FAITH, 'religion:stonehenge')), new Description_1.default({
        type: 'city_yield',
        subject: Wonders_1.Stonehenge,
        yield: Faith_1.default,
        value: numbers_1.STONEHENGE_FAITH,
    })), 
    // The Great Mosque of Djenné: a Missionary or Great Prophet homed in its city, the city that built it or that it was
    //  born or bought in unless it has been rehomed since, spreads once more. Asked at each spread, so one homed there
    //  when its city is lost, or the Wonder with it, has no more than any other from then on.
    new ExtraSpreads_1.default('religion:unit/extra-spreads/great-mosque-of-djenne', new Criterion_1.default((unit) => {
        const home = unit.city();
        return (home !== null &&
            home.player() === unit.player() &&
            (0, exports.hasWonder)(game, home, Wonders_1.GreatMosqueOfDjenne));
    }), new Effect_1.default(() => numbers_1.GREAT_MOSQUE_OF_DJENNE_SPREADS), new Description_1.default({
        type: 'religion_extra_spreads',
        subject: Wonders_1.GreatMosqueOfDjenne,
        value: numbers_1.GREAT_MOSQUE_OF_DJENNE_SPREADS,
    })), 
    // Hagia Sophia: a Great Prophet is born in its city when it's completed, besides any living, as a gift: the faith a
    //  Great Prophet is born of is neither needed nor spent. As in Civilization V, it's given whether or not its player
    //  has founded a religion. Without one it can't spread yet (`spreadableAt` and `UseMissionary` ask for the religion
    //  its player has founded when it would spread), and waits until they have; while it lives no Great Prophet is born
    //  of their faith, as only one is at a time.
    new BulidingComplete_1.default('religion:city/building-complete/hagia-sophia', new Criterion_1.default((cityBuild, built) => built instanceof Wonders_1.HagiaSophia), new Effect_1.default((cityBuild) => {
        for (let made = 0; made < numbers_1.HAGIA_SOPHIA_PROPHETS; made++) {
            state.bearProphet(cityBuild.city(), false);
        }
    }), new Description_1.default({
        type: 'religion_free_units',
        subject: Wonders_1.HagiaSophia,
        unit: GreatProphet_1.default,
        value: numbers_1.HAGIA_SOPHIA_PROPHETS,
    })), 
    // Borobudur: Missionaries appear in its city when it's completed. As with Hagia Sophia's Great Prophet, they're
    //  given whether or not its player has founded a religion, and each carries what its city follows, or, where it follows nothing, spreads the one they found, once they have.
    new BulidingComplete_1.default('religion:city/building-complete/borobudur', new Criterion_1.default((cityBuild, built) => built instanceof Wonders_1.Borobudur), new Effect_1.default((cityBuild) => give(cityBuild.city(), Missionary_1.default, numbers_1.BOROBUDUR_MISSIONARIES)), new Description_1.default({
        type: 'religion_free_units',
        subject: Wonders_1.Borobudur,
        unit: Missionary_1.default,
        value: numbers_1.BOROBUDUR_MISSIONARIES,
    })), 
    // A computer player, or a city on Auto, wants the Wonders that do nothing without a religion only once its player
    //  has founded one: this takes away what the set's rule for any Wonder gives them until then.
    new BuildPriority_1.default('religion:city/build-priority/religious-wonder-needs-a-religion', new Criterion_1.default((cityBuild, BuildItem) => religiousWonders.includes(BuildItem)), new Criterion_1.default((cityBuild) => state.founded().byFounder(cityBuild.city().player()) === null), new Effect_1.default(() => numbers_1.RELIGIOUS_WONDER_UNWANTED)));
};
exports.registerWonders = registerWonders;
exports.default = exports.registerWonders;
//# sourceMappingURL=registerWonders.js.map