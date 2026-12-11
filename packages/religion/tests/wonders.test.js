"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const numbers_1 = require("../numbers");
const Wonders_1 = require("../Wonders");
const BuildPriority_1 = __importDefault(require("@civ-clone/core-city-build/Rules/BuildPriority"));
const Build_1 = __importDefault(require("@civ-clone/core-city-build/Rules/Build"));
const BulidingComplete_1 = __importDefault(require("@civ-clone/core-city-build/Rules/BulidingComplete"));
const CeremonialBurial_1 = __importDefault(require("@civ-clone/base-science-advance-ceremonialburial/CeremonialBurial"));
const City_1 = __importDefault(require("@civ-clone/core-city/City"));
const CityBuild_1 = __importDefault(require("@civ-clone/core-city-build/CityBuild"));
const Yield_1 = __importDefault(require("@civ-clone/core-city/Rules/Yield"));
const ExtraSpreads_1 = __importDefault(require("../Rules/ExtraSpreads"));
const Faith_1 = __importDefault(require("@civ-clone/base-yield-faith/Faith"));
const FoundedReligion_1 = __importDefault(require("@civ-clone/core-religion/FoundedReligion"));
const Game_1 = __importDefault(require("@civ-clone/core-game/Game"));
const GreatProphet_1 = __importDefault(require("../GreatProphet"));
const Missionary_1 = __importDefault(require("../Missionary"));
const Monotheism_1 = __importDefault(require("@civ-clone/base-science-advance-monotheism/Monotheism"));
const Philosophy_1 = __importDefault(require("@civ-clone/base-science-advance-philosophy/Philosophy"));
const Player_1 = __importDefault(require("@civ-clone/core-player/Player"));
const PlayerResearch_1 = __importDefault(require("@civ-clone/core-science/PlayerResearch"));
const Religion_1 = __importDefault(require("@civ-clone/core-religion/Religion"));
const ReligionAdvance_1 = __importDefault(require("@civ-clone/base-science-advance-religion/ReligionAdvance"));
const chai_1 = require("chai");
const FoundedReligion_2 = require("@civ-clone/core-religion/FoundedReligion");
const registerRules_1 = __importDefault(require("../registerRules"));
const state_1 = require("../lib/state");
class TestReligion extends Religion_1.default {
}
let ids = 0;
// A stand-in for what the rules read of a city: enough for the registries, which check type.
const cityOf = (player) => {
    const id = ++ids, tile = {}, state = { destroyed: false };
    return Object.assign(Object.create(City_1.default.prototype), {
        destroy: () => {
            state.destroyed = true;
        },
        destroyed: () => state.destroyed,
        id: () => `City-${id}`,
        player: () => player,
        tile: () => tile,
    });
};
// A stand-in Missionary, or Great Prophet, homed in `home`.
const unitOf = (UnitType, player, home) => Object.assign(Object.create(UnitType.prototype), {
    city: () => home,
    destroyed: () => false,
    id: () => `Unit-${++ids}`,
    player: () => player,
});
const setUp = () => {
    const game = new Game_1.default();
    (0, registerRules_1.default)(game);
    const state = (0, state_1.stateOf)(game), player = new Player_1.default(game.rules), city = cityOf(player), rule = (Type, id) => game.rules.get(Type).find((rule) => rule.id() === id), 
    // The Wonder built in `in`, as the set's rule for a completed Wonder registers it.
    build = (WonderType, in_ = city) => {
        const wonder = new WonderType(in_, game.rules);
        game.wonders.register(wonder);
        return wonder;
    }, found = () => game
        .extension(FoundedReligion_2.foundedReligions)
        .register(new FoundedReligion_1.default(TestReligion, player, city, 1, game.extension(FoundedReligion_2.foundedReligions)));
    game.cities.register(city);
    return { build, city, found, game, player, rule, state };
};
describe('religious Wonders', () => {
    it('should be offered only when the Religion add-on registers them, and be saved by name', () => {
        const { game } = setUp(), wonders = [Wonders_1.Stonehenge, Wonders_1.GreatMosqueOfDjenne, Wonders_1.HagiaSophia, Wonders_1.Borobudur];
        wonders.forEach((WonderType) => {
            (0, chai_1.expect)(game.availableCityBuildItems.includes(WonderType)).to.equal(true);
            (0, chai_1.expect)(game.classes.get(WonderType.name)).to.equal(WonderType);
        });
        (0, chai_1.expect)(new Game_1.default().availableCityBuildItems.includes(Wonders_1.Stonehenge)).to.equal(false);
    });
    describe('each needs its advance', () => {
        [
            [Wonders_1.Stonehenge, CeremonialBurial_1.default],
            [Wonders_1.GreatMosqueOfDjenne, Philosophy_1.default],
            [Wonders_1.HagiaSophia, Monotheism_1.default],
            [Wonders_1.HagiaSophia, ReligionAdvance_1.default],
            [Wonders_1.Borobudur, Monotheism_1.default],
            [Wonders_1.Borobudur, ReligionAdvance_1.default],
        ].forEach(([WonderType, AdvanceType]) => it(`${WonderType.name}, with ${AdvanceType.name}`, () => {
            var _a;
            const { city, game, player, rule } = setUp(), id = `religion:city/build/requires-advance/${WonderType.name}`, build = rule(Build_1.default, id), available = () => build.process(city, WonderType).validate();
            // Said in the Civilopedia, from the game's requirements.
            (0, chai_1.expect)((_a = game.requirements.getById(id)) === null || _a === void 0 ? void 0 : _a.targets).to.include(AdvanceType);
            // A player with no research at all, as in a game without science.
            (0, chai_1.expect)(available()).to.equal(false);
            const research = new PlayerResearch_1.default(player, game.advances, game.rules);
            game.playerResearch.register(research);
            (0, chai_1.expect)(available()).to.equal(false);
            research.addAdvance(AdvanceType);
            (0, chai_1.expect)(available()).to.equal(true);
            // Not another Wonder's.
            (0, chai_1.expect)(build.validate(city, Wonders_1.Stonehenge === WonderType ? Wonders_1.Borobudur : Wonders_1.Stonehenge)).to.equal(false);
        }));
    });
    describe('Stonehenge', () => {
        it('should gather faith in its city while it stands, and say so', () => {
            const { build, city, player, rule } = setUp(), faith = rule(Yield_1.default, 'religion:city/yield/stonehenge'), elsewhere = cityOf(player);
            (0, chai_1.expect)(faith.validate(city, [])).to.equal(false);
            build(Wonders_1.Stonehenge);
            (0, chai_1.expect)(faith.validate(city, [])).to.equal(true);
            (0, chai_1.expect)(faith.validate(elsewhere, [])).to.equal(false);
            const yielded = faith.process(city, []);
            (0, chai_1.expect)(yielded).to.be.instanceOf(Faith_1.default);
            (0, chai_1.expect)(yielded.value()).to.equal(numbers_1.STONEHENGE_FAITH);
            (0, chai_1.expect)(faith.descriptions()).to.deep.equal([
                {
                    type: 'city_yield',
                    subject: Wonders_1.Stonehenge,
                    yield: Faith_1.default,
                    value: numbers_1.STONEHENGE_FAITH,
                },
            ]);
            // Lost with its city.
            city.destroy();
            (0, chai_1.expect)(faith.validate(city, [])).to.equal(false);
        });
        it('should not gather faith for another Wonder', () => {
            const { build, city, rule } = setUp();
            build(Wonders_1.HagiaSophia);
            (0, chai_1.expect)(rule(Yield_1.default, 'religion:city/yield/stonehenge').validate(city, [])).to.equal(false);
        });
    });
    describe('the Great Mosque of Djenné', () => {
        it('should let a Missionary or Great Prophet homed in its city spread once more, and no other', () => {
            const { build, city, player, state } = setUp(), other = cityOf(player), missionary = unitOf(Missionary_1.default, player, city), prophet = unitOf(GreatProphet_1.default, player, city), fromElsewhere = unitOf(Missionary_1.default, player, other), homeless = unitOf(Missionary_1.default, player, null);
            (0, chai_1.expect)(state.spreadsOf(missionary)).to.equal(numbers_1.MISSIONARY_SPREADS);
            build(Wonders_1.GreatMosqueOfDjenne);
            (0, chai_1.expect)(state.spreadsOf(missionary)).to.equal(numbers_1.MISSIONARY_SPREADS + numbers_1.GREAT_MOSQUE_OF_DJENNE_SPREADS);
            (0, chai_1.expect)(state.spreadsOf(prophet)).to.equal(numbers_1.GREAT_PROPHET_SPREADS + numbers_1.GREAT_MOSQUE_OF_DJENNE_SPREADS);
            (0, chai_1.expect)(state.spreadsOf(fromElsewhere)).to.equal(numbers_1.MISSIONARY_SPREADS);
            (0, chai_1.expect)(state.spreadsOf(homeless)).to.equal(numbers_1.MISSIONARY_SPREADS);
            // Not once its city is lost.
            city.destroy();
            (0, chai_1.expect)(state.spreadsOf(missionary)).to.equal(numbers_1.MISSIONARY_SPREADS);
        });
        it('should not help a unit of another player homed there', () => {
            const { build, city, game, state } = setUp(), stranger = unitOf(Missionary_1.default, new Player_1.default(game.rules), city);
            build(Wonders_1.GreatMosqueOfDjenne);
            (0, chai_1.expect)(state.spreadsOf(stranger)).to.equal(numbers_1.MISSIONARY_SPREADS);
        });
        it('should say what it does, for the Civilopedia', () => {
            const { rule } = setUp();
            (0, chai_1.expect)(rule(ExtraSpreads_1.default, 'religion:unit/extra-spreads/great-mosque-of-djenne').descriptions()).to.deep.equal([
                {
                    type: 'religion_extra_spreads',
                    subject: Wonders_1.GreatMosqueOfDjenne,
                    value: numbers_1.GREAT_MOSQUE_OF_DJENNE_SPREADS,
                },
            ]);
        });
    });
    describe('completed', () => {
        const made = [], prophetBuild = GreatProphet_1.default.build, missionaryBuild = Missionary_1.default.build;
        beforeEach(() => {
            made.length = 0;
            // Only what is made, and where: making a unit needs a world. Each its own, as a stub on `Missionary` would be
            //  `GreatProphet`'s too.
            GreatProphet_1.default.build = ((city) => {
                made.push(['GreatProphet', city]);
                return null;
            });
            Missionary_1.default.build = ((city) => {
                made.push(['Missionary', city]);
                return null;
            });
        });
        afterEach(() => {
            delete GreatProphet_1.default.build;
            delete Missionary_1.default.build;
            (0, chai_1.expect)(GreatProphet_1.default.build).to.equal(prophetBuild);
            (0, chai_1.expect)(Missionary_1.default.build).to.equal(missionaryBuild);
        });
        const complete = (game, city, WonderType) => {
            const cityBuild = Object.assign(Object.create(CityBuild_1.default.prototype), {
                city: () => city,
            });
            game.rules.process(BulidingComplete_1.default, cityBuild, new WonderType(city, game.rules));
        };
        const names = () => made.map(([name]) => name);
        it('Hagia Sophia should give a Great Prophet in its city, with a religion or without', () => {
            const { city, found, game, rule } = setUp();
            complete(game, city, Wonders_1.HagiaSophia);
            (0, chai_1.expect)(names()).to.eql(Array(numbers_1.HAGIA_SOPHIA_PROPHETS).fill('GreatProphet'));
            (0, chai_1.expect)(made.every(([, where]) => where === city)).to.equal(true);
            found();
            complete(game, city, Wonders_1.HagiaSophia);
            (0, chai_1.expect)(names()).to.eql(Array(2 * numbers_1.HAGIA_SOPHIA_PROPHETS).fill('GreatProphet'));
            (0, chai_1.expect)(rule(BulidingComplete_1.default, 'religion:city/building-complete/hagia-sophia').descriptions()).to.deep.equal([
                {
                    type: 'religion_free_units',
                    subject: Wonders_1.HagiaSophia,
                    unit: GreatProphet_1.default,
                    value: numbers_1.HAGIA_SOPHIA_PROPHETS,
                },
            ]);
        });
        it('Borobudur should give Missionaries in its city', () => {
            const { city, game, rule } = setUp();
            complete(game, city, Wonders_1.Borobudur);
            (0, chai_1.expect)(names()).to.eql(Array(numbers_1.BOROBUDUR_MISSIONARIES).fill('Missionary'));
            (0, chai_1.expect)(made.every(([, where]) => where === city)).to.equal(true);
            (0, chai_1.expect)(rule(BulidingComplete_1.default, 'religion:city/building-complete/borobudur').descriptions()).to.deep.equal([
                {
                    type: 'religion_free_units',
                    subject: Wonders_1.Borobudur,
                    unit: Missionary_1.default,
                    value: numbers_1.BOROBUDUR_MISSIONARIES,
                },
            ]);
        });
        it('should give nothing for the other Wonders', () => {
            const { city, game } = setUp();
            complete(game, city, Wonders_1.Stonehenge);
            complete(game, city, Wonders_1.GreatMosqueOfDjenne);
            (0, chai_1.expect)(names()).to.eql([]);
        });
    });
    describe('a computer player', () => {
        it('should not want the Wonders that need a religion until its player has founded one', () => {
            const { city, found, rule } = setUp(), priority = rule(BuildPriority_1.default, 'religion:city/build-priority/religious-wonder-needs-a-religion'), cityBuild = Object.assign(Object.create(CityBuild_1.default.prototype), {
                city: () => city,
            });
            [Wonders_1.GreatMosqueOfDjenne, Wonders_1.HagiaSophia, Wonders_1.Borobudur].forEach((WonderType) => {
                (0, chai_1.expect)(priority.validate(cityBuild, WonderType, [])).to.equal(true);
                (0, chai_1.expect)(priority.process(cityBuild, WonderType, [])).to.equal(numbers_1.RELIGIOUS_WONDER_UNWANTED);
            });
            (0, chai_1.expect)(priority.validate(cityBuild, Wonders_1.Stonehenge, [])).to.equal(false);
            found();
            [Wonders_1.GreatMosqueOfDjenne, Wonders_1.HagiaSophia, Wonders_1.Borobudur].forEach((WonderType) => (0, chai_1.expect)(priority.validate(cityBuild, WonderType, [])).to.equal(false));
        });
    });
});
//# sourceMappingURL=wonders.test.js.map