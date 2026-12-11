"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const numbers_1 = require("../numbers");
const Build_1 = __importDefault(require("@civ-clone/core-city-build/Rules/Build"));
const Captured_1 = __importDefault(require("@civ-clone/core-city/Rules/Captured"));
const Cathedral_1 = __importDefault(require("@civ-clone/base-city-improvement-cathedral/Cathedral"));
const City_1 = __importDefault(require("@civ-clone/core-city/City"));
const CityGrowth_1 = __importDefault(require("@civ-clone/core-city-growth/CityGrowth"));
const Yield_1 = __importDefault(require("@civ-clone/core-city/Rules/Yield"));
const Faith_1 = __importDefault(require("@civ-clone/base-yield-faith/Faith"));
const FoundedReligion_1 = __importDefault(require("@civ-clone/core-religion/FoundedReligion"));
const Game_1 = __importDefault(require("@civ-clone/core-game/Game"));
const GreatProphet_1 = __importDefault(require("../GreatProphet"));
const Player_1 = __importDefault(require("@civ-clone/core-player/Player"));
const Religion_1 = __importDefault(require("@civ-clone/core-religion/Religion"));
const Shrine_1 = __importDefault(require("../Shrine"));
const Temple_1 = __importDefault(require("@civ-clone/base-city-improvement-temple/Temple"));
const TurnStart_1 = __importDefault(require("@civ-clone/core-player/Rules/TurnStart"));
const Beliefs_1 = require("@civ-clone/base-pantheon-beliefs/Beliefs");
const AnswerFoundingQuestion_1 = __importDefault(require("../Strategies/AnswerFoundingQuestion"));
const FoundPantheon_1 = __importDefault(require("@civ-clone/core-religion/FoundPantheon"));
const FoundReligion_1 = __importDefault(require("@civ-clone/core-religion/FoundReligion"));
const MandatoryPlayerAction_1 = __importDefault(require("@civ-clone/core-player/MandatoryPlayerAction"));
const PantheonOffered_1 = __importDefault(require("@civ-clone/core-religion/PantheonOffered"));
const ReligionOffered_1 = __importDefault(require("@civ-clone/core-religion/ReligionOffered"));
const BeliefRegistry_1 = require("@civ-clone/core-religion/BeliefRegistry");
const ReligionRegistry_1 = require("@civ-clone/core-religion/ReligionRegistry");
const Beliefs_2 = require("@civ-clone/base-religion-beliefs/Beliefs");
const numbers_2 = require("../numbers");
const chai_1 = require("chai");
const keysChanged_1 = require("@civ-clone/core-registry/keysChanged");
const FoundedReligion_2 = require("@civ-clone/core-religion/FoundedReligion");
const registerRules_1 = __importDefault(require("../registerRules"));
const state_1 = require("../lib/state");
const LastingPressure_1 = require("../LastingPressure");
const GoodyHuts_1 = require("../GoodyHuts");
const GoodyHut_1 = __importDefault(require("@civ-clone/core-goody-hut/GoodyHut"));
const Action_1 = __importDefault(require("@civ-clone/core-goody-hut/Rules/Action"));
const Action_2 = __importDefault(require("@civ-clone/core-goody-hut/Action"));
const Criterion_1 = __importDefault(require("@civ-clone/core-rule/Criterion"));
const Effect_1 = __importDefault(require("@civ-clone/core-rule/Effect"));
class TestReligion extends Religion_1.default {
}
class RivalReligion extends Religion_1.default {
}
let ids = 0;
// Stand-ins for what the rules read of a city, its owner and its size: enough for the registries, which check type.
const cityOf = (player, size = 3) => {
    const id = ++ids, tile = {}, state = { destroyed: false, player }, city = Object.assign(Object.create(City_1.default.prototype), {
        destroy: () => {
            state.destroyed = true;
        },
        destroyed: () => state.destroyed,
        id: () => `City-${id}`,
        player: () => state.player,
        // As a capture does: the registries index cities by owner.
        take: (by) => {
            state.player = by;
            (0, keysChanged_1.keysChanged)(city);
        },
        tile: () => tile,
    }), growth = Object.assign(Object.create(CityGrowth_1.default.prototype), {
        city: () => city,
        destroyed: () => false,
        id: () => `CityGrowth-${id}`,
        size: () => size,
    });
    return Object.assign(city, { growth });
};
const setUp = () => {
    const game = new Game_1.default();
    (0, registerRules_1.default)(game);
    const state = (0, state_1.stateOf)(game), player = new Player_1.default(game.rules), add = (city) => {
        game.cities.register(city);
        game.cityGrowth.register(city.growth);
    }, rule = (Type, id) => game.rules.get(Type).find((rule) => rule.id() === id);
    return { add, game, player, rule, state };
};
describe('religion rules', () => {
    describe('the Shrine', () => {
        it('should be built by any player, with a pantheon or not', () => {
            const { game } = setUp();
            (0, chai_1.expect)(game.rules
                .get(Build_1.default)
                .map((rule) => rule.id())
                .filter((id) => /shrine/.test(id !== null && id !== void 0 ? id : ''))).to.eql([]);
        });
        it('should gather faith in its city while it stands, and be lost when the city is taken', () => {
            const { add, game, player, rule } = setUp(), city = cityOf(player), faith = rule(Yield_1.default, 'religion:city/yield/shrine'), captured = rule(Captured_1.default, 'religion:city/captured/shrine');
            add(city);
            (0, chai_1.expect)(faith.validate(city, [])).to.equal(false);
            const shrine = new Shrine_1.default(city, game.rules);
            game.cityImprovements.register(shrine);
            (0, chai_1.expect)(faith.validate(city, [])).to.equal(true);
            const yielded = faith.process(city, []);
            (0, chai_1.expect)(yielded).to.be.instanceOf(Faith_1.default);
            (0, chai_1.expect)(yielded.value()).to.equal(numbers_1.SHRINE_FAITH);
            captured.process(city, new Player_1.default(game.rules), player, null);
            (0, chai_1.expect)(shrine.destroyed()).to.equal(true);
            (0, chai_1.expect)(faith.validate(city, [])).to.equal(false);
        });
        it('should say what faith it gathers, for the Civilopedia', () => {
            const { rule } = setUp();
            (0, chai_1.expect)(rule(Yield_1.default, 'religion:city/yield/shrine').descriptions()).to.deep.equal([
                {
                    type: 'city_yield',
                    subject: Shrine_1.default,
                    yield: Faith_1.default,
                    value: numbers_1.SHRINE_FAITH,
                },
            ]);
        });
    });
    describe('the Cathedral', () => {
        it('should gather faith in its city while it stands, besides what the rule set has it do, and say so', () => {
            const { add, game, player, rule } = setUp(), city = cityOf(player), faith = rule(Yield_1.default, 'religion:city/yield/cathedral');
            add(city);
            (0, chai_1.expect)(faith.validate(city, [])).to.equal(false);
            const cathedral = new Cathedral_1.default(city, game.rules);
            game.cityImprovements.register(cathedral);
            (0, chai_1.expect)(faith.validate(city, [])).to.equal(true);
            (0, chai_1.expect)(faith.process(city, []).value()).to.equal(numbers_1.CATHEDRAL_FAITH);
            (0, chai_1.expect)(faith.descriptions()).to.deep.equal([
                {
                    type: 'city_yield',
                    subject: Cathedral_1.default,
                    yield: Faith_1.default,
                    value: numbers_1.CATHEDRAL_FAITH,
                },
            ]);
            cathedral.destroy();
            (0, chai_1.expect)(faith.validate(city, [])).to.equal(false);
        });
    });
    describe('the Temple', () => {
        it('should gather faith in its city, besides what the rule set has it do, and say so', () => {
            const { add, game, player, rule } = setUp(), city = cityOf(player), faith = rule(Yield_1.default, 'religion:city/yield/temple');
            add(city);
            (0, chai_1.expect)(faith.validate(city, [])).to.equal(false);
            const temple = new Temple_1.default(city, game.rules);
            game.cityImprovements.register(temple);
            (0, chai_1.expect)(faith.validate(city, [])).to.equal(true);
            const yielded = faith.process(city, []);
            (0, chai_1.expect)(yielded).to.be.instanceOf(Faith_1.default);
            (0, chai_1.expect)(yielded.value()).to.equal(numbers_1.TEMPLE_FAITH);
            (0, chai_1.expect)(faith.descriptions()).to.deep.equal([
                {
                    type: 'city_yield',
                    subject: Temple_1.default,
                    yield: Faith_1.default,
                    value: numbers_1.TEMPLE_FAITH,
                },
            ]);
            // Once it's gone, as when it's sold or destroyed, its city gathers no more.
            temple.destroy();
            (0, chai_1.expect)(faith.validate(city, [])).to.equal(false);
        });
    });
    describe('a city’s faith', () => {
        it('should come from following a religion, not from the city itself', () => {
            const { add, game, player } = setUp(), city = cityOf(player);
            add(city);
            (0, chai_1.expect)(game.rules
                .get(Yield_1.default)
                .filter((rule) => rule.validate(city, []))
                .map((rule) => rule.process(city, []))
                .filter((yielded) => yielded instanceof Faith_1.default)).to.eql([]);
            (0, chai_1.expect)(game.rules
                .get(Yield_1.default)
                .map((rule) => rule.id())
                .filter((id) => id === 'religion:city/yield/faith')).to.eql([]);
        });
    });
    describe('a hut', () => {
        // A game whose rule set's huts give `opens` units something, as Civ1's give anyone but a Barbarian.
        const faithOf = (goodyHut, unit) => goodyHut
            .actions(unit)
            .find((action) => action instanceof GoodyHuts_1.FaithGoodyHut), huts = (opens) => {
            const context = setUp(), { game, player } = context, goodyHut = new GoodyHut_1.default({}, game.rules), unit = { player: () => player };
            game.rules.register(new Action_1.default('test:goody-hut/action/gold', new Criterion_1.default((hut, by) => opens(by)), new Effect_1.default((hut, by) => new Action_2.default(hut, by))));
            return { ...context, goodyHut, unit };
        };
        it('should be one more of what a hut gives, where the set’s own give something', () => {
            const { goodyHut, unit } = huts(() => true), actions = goodyHut.actions(unit);
            (0, chai_1.expect)(actions.length).to.equal(2);
            (0, chai_1.expect)(actions.filter((action) => action instanceof GoodyHuts_1.FaithGoodyHut).length).to.equal(1);
        });
        it('should give nothing to a unit the set’s own give nothing, which scatters it', () => {
            const { goodyHut, unit } = huts(() => false);
            (0, chai_1.expect)(goodyHut.actions(unit)).to.eql([]);
        });
        it('should give a pantheon’s worth before a religion is founded, and fifty and rumours of a prophet after', () => {
            const { add, game, goodyHut, player, state, unit } = huts(() => true), before = faithOf(goodyHut, unit);
            (0, chai_1.expect)(before.constructor).to.equal(GoodyHuts_1.FaithGoodyHut);
            (0, chai_1.expect)(before.amount()).to.equal(state.pantheonCost());
            before.perform();
            (0, chai_1.expect)(state.store(player).value()).to.equal(state.pantheonCost());
            const holy = cityOf(player);
            add(holy);
            game
                .extension(FoundedReligion_2.foundedReligions)
                .register(new FoundedReligion_1.default(TestReligion, player, holy, 1, game.extension(FoundedReligion_2.foundedReligions)));
            const after = faithOf(goodyHut, unit);
            (0, chai_1.expect)(after).to.be.instanceOf(GoodyHuts_1.ProphetRumoursGoodyHut);
            (0, chai_1.expect)(after.amount()).to.equal(numbers_1.GOODY_HUT_FAITH);
            after.perform();
            (0, chai_1.expect)(state.store(player).value()).to.equal(state.pantheonCost() + numbers_1.GOODY_HUT_FAITH);
        });
        it('should be tagged for saves, apart from the faith yield', () => {
            (0, chai_1.expect)([GoodyHuts_1.FaithGoodyHut.type, GoodyHuts_1.ProphetRumoursGoodyHut.type]).to.eql([
                'FaithGoodyHut',
                'ProphetRumoursGoodyHut',
            ]);
        });
    });
    describe('pressure', () => {
        // A player whose holy city of size `size` follows its religion, with cities at the distances given from it, in a
        //  line on the same side.
        const pressing = (size, ...distances) => {
            const context = setUp(), { add, game, player, rule, state } = context, placed = (city, at) => {
                const tile = {
                    at,
                    distanceFrom: (other) => Math.abs(at - other.at),
                };
                return Object.assign(city, { tile: () => tile });
            }, holy = placed(cityOf(player, size), 0), others = distances.map((distance) => placed(cityOf(player, 3), distance)), founded = new FoundedReligion_1.default(TestReligion, player, holy, 1, game.extension(FoundedReligion_2.foundedReligions));
            [holy, ...others].forEach(add);
            game.extension(FoundedReligion_2.foundedReligions).register(founded);
            // As founding converts it.
            state
                .pressures()
                .add(holy, founded, numbers_1.FOUNDING_PRESSURE + size * numbers_1.PRESSURE_PER_CITIZEN);
            const turnStart = rule(TurnStart_1.default, 'religion:player/turn-start/pressure'), pressureOf = (city) => {
                var _a, _b;
                return (_b = (_a = state
                    .pressures()
                    .forCity(city)
                    .find((pressure) => pressure.religion() === founded)) === null || _a === void 0 ? void 0 : _a.value()) !== null && _b !== void 0 ? _b : 0;
            }, turns = (count) => {
                for (let turn = 0; turn < count; turn++) {
                    turnStart.process(player);
                }
            };
            return { ...context, founded, holy, others, pressureOf, turns };
        };
        it('should level out near a holy city, rather than build up for ever', () => {
            const { others: [near], pressureOf, turns, } = pressing(3, 1);
            turns(200);
            const level = (numbers_1.NEIGHBOUR_PRESSURE * numbers_1.HOLY_CITY_MULTIPLIER) / numbers_1.PRESSURE_FADE;
            (0, chai_1.expect)(pressureOf(near)).to.be.within(level * 0.95, level);
            turns(100);
            (0, chai_1.expect)(pressureOf(near)).to.be.within(level * 0.95, level);
        });
        it('should keep a holy city its own as it grows, however long it has been', () => {
            const { founded, holy, pressureOf, state, turns } = pressing(12);
            turns(300);
            (0, chai_1.expect)(pressureOf(holy)).to.be.at.least(numbers_1.FOUNDING_PRESSURE + 12 * numbers_1.PRESSURE_PER_CITIZEN);
            (0, chai_1.expect)(state.majority(holy)).to.equal(founded);
        });
        it('should keep a holy city its own against what lasts there of another religion', () => {
            const { founded, game, holy, player, state, turns } = pressing(3), rival = new FoundedReligion_1.default(RivalReligion, player, cityOf(player, 1), 1, game.extension(FoundedReligion_2.foundedReligions));
            game.extension(FoundedReligion_2.foundedReligions).register(rival);
            // Missionaries' spreads of another religion, there before it was founded, and founding outweighing them.
            state.pressures().add(holy, rival, 8 * numbers_1.MISSIONARY_PRESSURE);
            game
                .extension(LastingPressure_1.lastingPressures)
                .add(holy, rival, 8 * numbers_1.MISSIONARY_PRESSURE);
            state.pressures().add(holy, founded, 8 * numbers_1.MISSIONARY_PRESSURE);
            state.refresh(holy);
            console.log('DBG', state.pressures().forCity(holy).map((p) => [p.religion() === founded, p.value()]), state.majority(holy) === founded, state.size(holy));
            (0, chai_1.expect)(state.majority(holy)).to.equal(founded);
            turns(200);
            console.log('DBG2', state.pressures().forCity(holy).map((p) => [p.religion() === founded, p.value()]));
            (0, chai_1.expect)(state.majority(holy)).to.equal(founded);
        });
        it('should keep what a Missionary spread, and fade the rest to nothing', () => {
            const { founded, game, others: [spreadTo, faded], pressureOf, state, turns, } = pressing(1, 20, 40);
            // A Missionary's two spreads, which win the size 3 city over.
            state.pressures().add(spreadTo, founded, 2 * numbers_1.MISSIONARY_PRESSURE);
            game
                .extension(LastingPressure_1.lastingPressures)
                .add(spreadTo, founded, 2 * numbers_1.MISSIONARY_PRESSURE);
            state.pressures().add(faded, founded, 2 * numbers_1.MISSIONARY_PRESSURE);
            turns(200);
            (0, chai_1.expect)(pressureOf(spreadTo)).to.equal(2 * numbers_1.MISSIONARY_PRESSURE);
            (0, chai_1.expect)(state.majority(spreadTo)).to.equal(founded);
            (0, chai_1.expect)(state.pressures().forCity(faded)).to.eql([]);
        });
        it('should fade what a save from before it holds, down to what lasts', () => {
            const { founded, holy, others: [near], pressureOf, state, turns, } = pressing(3, 1);
            // As a long game left them, when nothing faded.
            state.pressures().add(near, founded, 26000);
            state.pressures().add(holy, founded, 40000);
            turns(100);
            (0, chai_1.expect)(pressureOf(near)).to.be.at.most((numbers_1.NEIGHBOUR_PRESSURE * numbers_1.HOLY_CITY_MULTIPLIER) / numbers_1.PRESSURE_FADE);
            (0, chai_1.expect)(state.majority(holy)).to.equal(founded);
        });
    });
    describe('the Great Prophet', () => {
        const born = [], build = GreatProphet_1.default.build;
        beforeEach(() => {
            born.length = 0;
            // Only where it is born: making a unit needs a world.
            GreatProphet_1.default.build = ((city) => {
                born.push(city);
                return null;
            });
        });
        afterEach(() => {
            // Its own stub gone, it builds as `Unit` does again.
            delete GreatProphet_1.default.build;
            (0, chai_1.expect)(GreatProphet_1.default.build).to.equal(build);
        });
        // A player who founded a religion in their first city, with `faith`, and a second city.
        const founder = (faith) => {
            const context = setUp(), { add, game, player, rule, state } = context, holy = cityOf(player), other = cityOf(player);
            add(holy);
            add(other);
            game
                .extension(FoundedReligion_2.foundedReligions)
                .register(new FoundedReligion_1.default(TestReligion, player, holy, 1, game.extension(FoundedReligion_2.foundedReligions)));
            state.store(player).add(faith);
            return {
                ...context,
                birth: rule(TurnStart_1.default, 'religion:player/turn-start/great-prophet'),
                holy,
                other,
            };
        };
        it('should be born in the holy city once its founder has the faith, which it spends', () => {
            const { birth, holy, player, state } = founder(numbers_1.GREAT_PROPHET_FAITH + 5);
            birth.process(player);
            (0, chai_1.expect)(born.map((city) => city.id())).to.eql([holy.id()]);
            (0, chai_1.expect)(state.store(player).value()).to.equal(5);
        });
        it('should wait for the faith, and spend none', () => {
            const { birth, player, state } = founder(numbers_1.GREAT_PROPHET_FAITH - 1);
            birth.process(player);
            (0, chai_1.expect)(born.map((city) => city.id())).to.eql([]);
            (0, chai_1.expect)(state.store(player).value()).to.equal(numbers_1.GREAT_PROPHET_FAITH - 1);
        });
        it('should be born in another of its founder’s cities when the holy city is taken or gone', () => {
            const taken = founder(numbers_1.GREAT_PROPHET_FAITH), gone = founder(numbers_1.GREAT_PROPHET_FAITH);
            taken.holy.take(new Player_1.default(taken.game.rules));
            taken.birth.process(taken.player);
            gone.holy.destroy();
            gone.birth.process(gone.player);
            (0, chai_1.expect)(born.map((city) => city.id())).to.eql([
                taken.other.id(),
                gone.other.id(),
            ]);
        });
        it('should not be born to a player with no city, and spend nothing', () => {
            const { birth, holy, other, player, state } = founder(numbers_1.GREAT_PROPHET_FAITH);
            holy.destroy();
            other.destroy();
            birth.process(player);
            (0, chai_1.expect)(born.map((city) => city.id())).to.eql([]);
            (0, chai_1.expect)(state.store(player).value()).to.equal(numbers_1.GREAT_PROPHET_FAITH);
        });
        it('should not be born while another lives, but may once it is gone', () => {
            const { birth, game, holy, player } = founder(2 * numbers_1.GREAT_PROPHET_FAITH), state = { destroyed: false }, living = Object.assign(Object.create(GreatProphet_1.default.prototype), {
                city: () => null,
                destroyed: () => state.destroyed,
                id: () => 'Unit-1',
                player: () => player,
                tile: () => ({}),
            });
            game.units.register(living);
            birth.process(player);
            (0, chai_1.expect)(born.map((city) => city.id())).to.eql([]);
            state.destroyed = true;
            birth.process(player);
            (0, chai_1.expect)(born.map((city) => city.id())).to.eql([holy.id()]);
        });
        it('should not be born to a player who founded no religion', () => {
            const { birth, game, state } = founder(numbers_1.GREAT_PROPHET_FAITH), stranger = new Player_1.default(game.rules);
            state.store(stranger).add(numbers_1.GREAT_PROPHET_FAITH);
            birth.process(stranger);
            (0, chai_1.expect)(born.map((city) => city.id())).to.eql([]);
        });
    });
    describe('founding, the first time', () => {
        // A player with a city, a pantheon belief and a religion to found, and the faith for both.
        const offered = () => {
            const context = setUp(), { add, game, player, state } = context;
            add(cityOf(player));
            game.extension(BeliefRegistry_1.pantheonBeliefs).register(Beliefs_1.WanderingTeachers);
            game.extension(BeliefRegistry_1.religionBeliefs).register(Beliefs_2.Devotion);
            game.extension(ReligionRegistry_1.religions).register(TestReligion);
            state.store(player).add(numbers_2.FIRST_PANTHEON_COST + numbers_2.FIRST_FOUNDING_COST);
            const kinds = () => player.actions().map((action) => action.constructor.name);
            return { ...context, kinds };
        };
        it('should be a question the player must answer, not a standing offer', () => {
            const { kinds, player } = offered();
            (0, chai_1.expect)(kinds()).to.include.members([
                'PantheonOffered',
                'ReligionOffered',
            ]);
            (0, chai_1.expect)(kinds()).not.to.include.members(['FoundPantheon']);
            (0, chai_1.expect)(kinds()).not.to.include.members(['FoundReligion']);
            (0, chai_1.expect)(player
                .actions()
                .filter((action) => action instanceof PantheonOffered_1.default ||
                action instanceof ReligionOffered_1.default)
                .every((action) => action instanceof MandatoryPlayerAction_1.default)).to.equal(true);
        });
        it('should stand as an offer, and not be asked again, once the player says not now', () => {
            const { kinds, player } = offered();
            player
                .actions()
                .filter((action) => action instanceof PantheonOffered_1.default ||
                action instanceof ReligionOffered_1.default)
                .forEach((action) => action.decline());
            (0, chai_1.expect)(kinds()).to.include.members(['FoundPantheon', 'FoundReligion']);
            (0, chai_1.expect)(kinds()).not.to.include.members(['PantheonOffered']);
            (0, chai_1.expect)(kinds()).not.to.include.members(['ReligionOffered']);
        });
        it('should found from the question, only with a belief it offers, spending the faith', () => {
            const { player, state } = offered(), question = player
                .actions()
                .find((action) => action instanceof PantheonOffered_1.default);
            (0, chai_1.expect)(question.offer()).to.equal(question.value().id());
            (0, chai_1.expect)(player
                .actions()
                .find((action) => action instanceof ReligionOffered_1.default)
                .choose(null)).to.equal(false);
            (0, chai_1.expect)(question.choose(Beliefs_1.WanderingTeachers)).to.equal(true);
            (0, chai_1.expect)(state.belief(player)).to.equal(Beliefs_1.WanderingTeachers);
            (0, chai_1.expect)(state.store(player).value()).to.equal(numbers_2.FIRST_FOUNDING_COST);
            (0, chai_1.expect)(player.actions().some((action) => action instanceof PantheonOffered_1.default)).to.equal(false);
        });
        it('should be answered by a computer player, founding where it can', () => {
            const { game, player, state } = offered(), strategy = new AnswerFoundingQuestion_1.default(game.rules, state);
            player
                .actions()
                .filter((action) => action instanceof PantheonOffered_1.default ||
                action instanceof ReligionOffered_1.default)
                .forEach((action) => {
                (0, chai_1.expect)(strategy.handles(action)).to.equal(true);
                (0, chai_1.expect)(strategy.attempt(action)).to.equal(true);
            });
            (0, chai_1.expect)(state.belief(player)).to.equal(Beliefs_1.WanderingTeachers);
            (0, chai_1.expect)(state.founded().byFounder(player)).not.to.equal(null);
            (0, chai_1.expect)(player
                .actions()
                .filter((action) => action instanceof PantheonOffered_1.default ||
                action instanceof ReligionOffered_1.default ||
                action instanceof FoundPantheon_1.default ||
                action instanceof FoundReligion_1.default)).to.eql([]);
        });
        it('should be answered not now by a computer player that cannot found', () => {
            const { game, player, state } = offered(), strategy = new AnswerFoundingQuestion_1.default(game.rules, state), [question] = player
                .actions()
                .filter((action) => action instanceof PantheonOffered_1.default);
            // The faith gone since it was asked.
            state.store(player).spend(state.store(player).value());
            (0, chai_1.expect)(strategy.attempt(question)).to.equal(true);
            (0, chai_1.expect)(state.asked(player, 'pantheon')).to.equal(true);
        });
    });
});
//# sourceMappingURL=rules.test.js.map