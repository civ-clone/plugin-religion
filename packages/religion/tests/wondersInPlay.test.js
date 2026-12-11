"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const numbers_1 = require("../numbers");
const Wonders_1 = require("../Wonders");
const buildRules_1 = require("@civ-clone/base-wonder/lib/buildRules");
const City_1 = __importDefault(require("@civ-clone/core-city/City"));
const CityBuild_1 = __importDefault(require("@civ-clone/core-city-build/CityBuild"));
const Created_1 = __importDefault(require("@civ-clone/core-unit/Rules/Created"));
const Effect_1 = __importDefault(require("@civ-clone/core-rule/Effect"));
const Game_1 = __importDefault(require("@civ-clone/core-game/Game"));
const Generator_1 = __importDefault(require("@civ-clone/core-world-generator/Generator"));
const GreatProphet_1 = __importDefault(require("../GreatProphet"));
const Missionary_1 = __importDefault(require("../Missionary"));
const Monotheism_1 = __importDefault(require("@civ-clone/base-science-advance-monotheism/Monotheism"));
const Player_1 = __importDefault(require("@civ-clone/core-player/Player"));
const PlayerResearch_1 = __importDefault(require("@civ-clone/core-science/PlayerResearch"));
const Terrain_1 = __importDefault(require("@civ-clone/core-terrain/Terrain"));
const World_1 = __importDefault(require("@civ-clone/core-world/World"));
const Yield_1 = __importDefault(require("@civ-clone/core-yield/Yield"));
const chai_1 = require("chai");
const registerRules_1 = __importDefault(require("../registerRules"));
const lifecycleRules_1 = require("@civ-clone/base-wonder/lib/lifecycleRules");
class Plains extends Terrain_1.default {
}
// A world of plains, for real cities to stand on and real units to be made on.
class PlainsGenerator extends Generator_1.default {
    async generate() {
        return new Array(this.height() * this.width())
            .fill(0)
            .map(() => new Plains());
    }
}
/**
 * A real game with the Wonder rules every set has: Civilization II's, as `civ2-wonder` registers them from
 *  `base-wonder` (a Wonder is built once in the world; a completed one is registered in `game.wonders`), registered
 *  before the add-on, as a set is. Civilization's (`civ1-wonder`) are the same rules, written out in that package;
 *  neither set's package can be installed here, as each depends on others from git. Two cities of one player who knows
 *  Monotheism, each building, and the units the rules make, as a set's `Created` rule sees them.
 */
const setUp = async () => {
    const game = new Game_1.default(), made = [];
    game.rules.register((0, buildRules_1.builtOnceRule)('civ2-wonder', game.wonders, game.cityImprovements), ...(0, lifecycleRules_1.wonderBuiltRules)(game.cityBuilds, game.wonders, game.engine), new Created_1.default(new Effect_1.default((unit) => made.push(unit))));
    (0, registerRules_1.default)(game);
    const world = await new World_1.default(new PlainsGenerator(3, 3), game.rules, game.landMasses).build(), player = new Player_1.default(game.rules), research = new PlayerResearch_1.default(player, game.advances, game.rules), cityAt = (x, name) => {
        const city = new City_1.default(player, world.get(x, 1), name, game.rules), cityBuild = new CityBuild_1.default(city, game.availableCityBuildItems, game.rules);
        game.cities.register(city);
        game.cityBuilds.register(cityBuild);
        return [city, cityBuild];
    };
    game.playerResearch.register(research);
    research.addAdvance(Monotheism_1.default);
    const [city, cityBuild] = cityAt(0, 'First'), [, otherBuild] = cityAt(2, 'Second');
    return { city, cityBuild, game, made, otherBuild, player };
};
// Whether `cityBuild` is offered `WonderType`.
const offered = (cityBuild, WonderType) => cityBuild.available().some((buildItem) => buildItem.item() === WonderType);
// Builds `WonderType` in `cityBuild`'s city, with all the shields it needs, through the build's own completion.
const complete = (cityBuild, WonderType) => {
    cityBuild.build(WonderType);
    cityBuild.add(new Yield_1.default(cityBuild.cost().value()));
    return cityBuild.check();
};
describe('religious Wonders, with the sets’ Wonder rules', () => {
    [
        [Wonders_1.Borobudur, Missionary_1.default, numbers_1.BOROBUDUR_MISSIONARIES],
        [Wonders_1.HagiaSophia, GreatProphet_1.default, numbers_1.HAGIA_SOPHIA_PROPHETS],
    ].forEach(([WonderType, UnitType, count]) => it(`${WonderType.name} should be built once in the world, and make its units in its city, once`, async () => {
        const { city, cityBuild, game, made, otherBuild, player } = await setUp();
        (0, chai_1.expect)(offered(cityBuild, WonderType)).to.equal(true);
        (0, chai_1.expect)(offered(otherBuild, WonderType)).to.equal(true);
        const built = complete(cityBuild, WonderType);
        (0, chai_1.expect)(built).to.be.instanceOf(WonderType);
        (0, chai_1.expect)(game.wonders.getByCity(city)).to.eql([built]);
        // The set's rule: built, it's offered nowhere again.
        (0, chai_1.expect)(offered(otherBuild, WonderType)).to.equal(false);
        (0, chai_1.expect)(offered(cityBuild, WonderType)).to.equal(false);
        // Made by `Unit.build`, each its own type only, in the city, its player's, homed there.
        (0, chai_1.expect)(made.length).to.equal(count);
        made.forEach((unit) => {
            (0, chai_1.expect)(unit.constructor).to.equal(UnitType);
            (0, chai_1.expect)(unit.tile()).to.equal(city.tile());
            (0, chai_1.expect)(unit.player()).to.equal(player);
            (0, chai_1.expect)(unit.city()).to.equal(city);
        });
        // Completing nothing more makes nothing more.
        (0, chai_1.expect)(cityBuild.check()).to.equal(null);
        (0, chai_1.expect)(made.length).to.equal(count);
    }));
});
//# sourceMappingURL=wondersInPlay.test.js.map