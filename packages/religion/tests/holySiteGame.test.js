"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const lifecycle_1 = require("@civ-clone/base-tile-improvement/lib/lifecycle");
const ActiveUnit_1 = __importDefault(require("@civ-clone/base-player-action-active-unit/ActiveUnit"));
const BuildHolySite_1 = __importDefault(require("../BuildHolySite"));
const Built_1 = __importDefault(require("@civ-clone/core-tile-improvement/Rules/Built"));
const City_1 = __importDefault(require("@civ-clone/core-city/City"));
const CityGrowth_1 = __importDefault(require("@civ-clone/core-city-growth/CityGrowth"));
const Yield_1 = __importDefault(require("@civ-clone/core-city/Rules/Yield"));
const Criterion_1 = __importDefault(require("@civ-clone/core-rule/Criterion"));
const Effect_1 = __importDefault(require("@civ-clone/core-rule/Effect"));
const Faith_1 = __importDefault(require("@civ-clone/base-yield-faith/Faith"));
const FoundedReligion_1 = __importDefault(require("@civ-clone/core-religion/FoundedReligion"));
const Game_1 = __importDefault(require("@civ-clone/core-game/Game"));
const Generator_1 = __importDefault(require("@civ-clone/core-world-generator/Generator"));
const GreatProphet_1 = __importDefault(require("../GreatProphet"));
const numbers_1 = require("../numbers");
const HolySite_1 = __importDefault(require("../HolySite"));
const Types_1 = require("@civ-clone/core-terrain/Types");
const Move_1 = __importDefault(require("@civ-clone/base-unit-action-move/Move"));
const Moved_1 = __importDefault(require("@civ-clone/core-unit/Rules/Moved"));
const Path_1 = __importDefault(require("@civ-clone/core-world-path/Path"));
const PathFinder_1 = __importDefault(require("@civ-clone/core-world-path/PathFinder"));
const PlaceHolySite_1 = __importDefault(require("../Strategies/PlaceHolySite"));
const Player_1 = __importDefault(require("@civ-clone/core-player/Player"));
const Priority_1 = __importDefault(require("@civ-clone/core-rule/Priority"));
const Religion_1 = __importDefault(require("@civ-clone/core-religion/Religion"));
const Removed_1 = __importDefault(require("@civ-clone/core-tile-improvement/Rules/Removed"));
const Tiles_1 = __importDefault(require("@civ-clone/core-city/Rules/Tiles"));
const Tileset_1 = __importDefault(require("@civ-clone/core-world/Tileset"));
const Action_1 = require("@civ-clone/core-unit/Rules/Action");
const Destroyed_1 = __importDefault(require("@civ-clone/core-unit/Rules/Destroyed"));
const ValidateMove_1 = __importDefault(require("@civ-clone/core-unit/Rules/ValidateMove"));
const WorkedTile_1 = __importDefault(require("@civ-clone/core-city/WorkedTile"));
const World_1 = __importDefault(require("@civ-clone/core-world/World"));
const chai_1 = require("chai");
const FoundedReligion_2 = require("@civ-clone/core-religion/FoundedReligion");
const reduceYields_1 = require("@civ-clone/core-yield/lib/reduceYields");
const registerRules_1 = __importDefault(require("../registerRules"));
const state_1 = require("../lib/state");
// The add-on in a game of the engine's own pieces: a world of real squares, a real city working them, a real Great
//  Prophet, and the tile improvements' `Built` and `Removed` rules every rule set registers (base-tile-improvement's).
//  Civ1's and Civ2's rule sets (civ1-city, civ2-city) aren't published to npm, so the little they'd add is stood in for
//  here, each as they have it: a city's squares, what its worked squares give it, a unit's moves and its end.
class TestReligion extends Religion_1.default {
}
class Plains extends Types_1.Land {
}
// A world of plains, `size` squares a side.
class PlainsGenerator extends Generator_1.default {
    async generate() {
        return new Array(this.height() * this.width())
            .fill(0)
            .map(() => new Plains());
    }
}
// The shortest way there, a square at a time, as a rule set's path finder finds it on open land.
class StraightPathFinder extends PathFinder_1.default {
    generate() {
        const path = new Path_1.default(this.start());
        let at = this.start();
        while (at !== this.end()) {
            [at] = at
                .getNeighbours()
                .sort((a, b) => a.distanceFrom(this.end()) - b.distanceFrom(this.end()));
            path.push(at);
        }
        path.setMovementCost(path.length);
        return path;
    }
}
const setUp = async () => {
    const game = new Game_1.default(), moves = { valid: true }, player = new Player_1.default(game.rules);
    (0, registerRules_1.default)(game);
    game.rules.register(...(0, lifecycle_1.builtRules)([], game.tileImprovements), ...(0, lifecycle_1.removedRules)('test:tile-improvement/removed', game.tileImprovements), 
    // A square's yields as the player sees them change too, as base-player's `updatePlayerTiles` has it for each
    //  player who knows the square.
    ...[Built_1.default, Removed_1.default].map((Changed) => new Changed(new Effect_1.default((tile) => tile.clearYieldCache(player)))), 
    // A city works the squares beside it (Civ1's are a fat cross: these are enough here).
    new Tiles_1.default(new Effect_1.default((city) => new Tileset_1.default(city.tile(), ...city.tile().getNeighbours()))), 
    // What each worked square gives its city: its own yields, as civ1-city's `civ1-city:city/yield/worked-tiles` and
    //  civ2-city's have it.
    new Yield_1.default('test:city/yield/worked-tiles', new Priority_1.default(0), new Effect_1.default((city) => city
        .tilesWorked()
        .entries()
        .flatMap((tile) => city.tileYields(tile).map((tileYield) => new tileYield.constructor(tileYield.value(), `${tile.id()}: ${tileYield
        .values()
        .map(([, provider]) => provider)
        .join('-')}`))))), new Destroyed_1.default(new Effect_1.default((unit) => unit.setDestroyed())), new Action_1.Action(Action_1.hasMovesLeft, new Criterion_1.default((unit, to, from) => to.isNeighbourOf(from)), new Effect_1.default((unit, to, from) => new Move_1.default(from, to, unit, game.rules))), 
    // `moves.valid` false, as a square another player's unit holds is.
    new ValidateMove_1.default(new Effect_1.default(() => moves.valid)), new Moved_1.default(new Effect_1.default((unit) => unit.moves().set(unit.moves().value() - 1))));
    game.pathFinders.register(StraightPathFinder);
    const world = await new World_1.default(new PlainsGenerator(7, 7), game.rules, game.landMasses).build(), state = (0, state_1.stateOf)(game), addCity = (tile, owner = player) => {
        const city = new City_1.default(owner, tile, 'City', game.rules, game.workedTiles);
        game.cities.register(city);
        // Its size, which what it follows is worked out from.
        game.cityGrowth.register(Object.assign(Object.create(CityGrowth_1.default.prototype), {
            city: () => city,
            destroyed: () => false,
            id: () => `CityGrowth-${city.id()}`,
            size: () => 1,
        }));
        return city;
    }, city = addCity(world.get(2, 2)), religion = new FoundedReligion_1.default(TestReligion, player, city, 1, game.extension(FoundedReligion_2.foundedReligions)), prophetAt = (tile) => {
        const prophet = new GreatProphet_1.default(city, player, tile, game.rules);
        game.units.register(prophet);
        prophet.moves().set(1);
        return prophet;
    }, work = (tile) => game.workedTiles.register(new WorkedTile_1.default(tile, city)), strategy = game.strategies
        .entries()
        .find((strategy) => strategy instanceof PlaceHolySite_1.default), holySiteOn = (tile) => game.tileImprovements
        .getByTile(tile)
        .some((improvement) => improvement instanceof HolySite_1.default);
    game.extension(FoundedReligion_2.foundedReligions).register(religion);
    state.pressures().add(city, religion, 1000000);
    return {
        addCity,
        city,
        game,
        holySiteOn,
        moves,
        player,
        prophetAt,
        strategy,
        work,
        world,
    };
};
// Each turn, a move, and the computer player's strategies asked until none acts, as the AI client asks them.
const playTurns = async (game, prophet, turns) => {
    for (let turn = 0; turn < turns && !prophet.destroyed(); turn++) {
        game.turn.increment();
        prophet.moves().set(1);
        for (let asked = 0; asked < 10 && !prophet.destroyed(); asked++) {
            if (!(await game.strategies.attempt(new ActiveUnit_1.default(prophet.player(), prophet)))) {
                break;
            }
        }
    }
};
describe('the Holy Site, in a game', () => {
    it('should give the city working its square 6 faith more', async () => {
        const { city, prophetAt, work, world } = await setUp(), square = world.get(3, 2), prophet = prophetAt(square);
        work(square);
        const before = (0, reduceYields_1.reduceYield)(city.yields(), Faith_1.default);
        prophet.action(prophet.actions(square).find((action) => action instanceof BuildHolySite_1.default));
        (0, chai_1.expect)(prophet.destroyed()).to.equal(true);
        (0, chai_1.expect)(city
            .tileYields(square)
            .filter((tileYield) => tileYield instanceof Faith_1.default)
            .map((tileYield) => tileYield.value())).to.eql([numbers_1.HOLY_SITE_FAITH]);
        (0, chai_1.expect)((0, reduceYields_1.reduceYield)(city.yields(), Faith_1.default)).to.equal(before + numbers_1.HOLY_SITE_FAITH);
    });
    it('should give a city that doesn’t work its square nothing', async () => {
        const { city, game, world } = await setUp(), before = (0, reduceYields_1.reduceYield)(city.yields(), Faith_1.default);
        new HolySite_1.default(world.get(3, 2), game.rules);
        (0, chai_1.expect)((0, reduceYields_1.reduceYield)(city.yields(), Faith_1.default)).to.equal(before);
    });
    it('should be taken off a square a city is founded on', async () => {
        const { addCity, game, holySiteOn, world } = await setUp(), square = world.get(5, 5);
        new HolySite_1.default(square, game.rules);
        (0, chai_1.expect)(holySiteOn(square)).to.equal(true);
        addCity(square, new Player_1.default(game.rules));
        (0, chai_1.expect)(holySiteOn(square)).to.equal(false);
        (0, chai_1.expect)(square.yields().some((tileYield) => tileYield instanceof Faith_1.default)).to
            .be.false;
    });
    describe('a computer player’s Great Prophet', () => {
        it('should walk to a square its city works, and build one there', async () => {
            const { game, holySiteOn, prophetAt, work, world } = await setUp(), worked = world.get(1, 1), prophet = prophetAt(world.get(5, 5));
            work(worked);
            // Three steps, and building takes a move.
            await playTurns(game, prophet, 4);
            (0, chai_1.expect)(prophet.destroyed()).to.equal(true);
            // Not the nearest square it could have one on, (3, 3), which no city works.
            (0, chai_1.expect)(holySiteOn(worked)).to.equal(true);
            (0, chai_1.expect)(holySiteOn(world.get(3, 3))).to.equal(false);
        });
        it('should walk to the nearest square it may have one on, with none worked', async () => {
            const { game, holySiteOn, prophetAt, world } = await setUp(), prophet = prophetAt(world.get(5, 5));
            // Straight there: two steps, and building takes a move.
            await playTurns(game, prophet, 3);
            (0, chai_1.expect)(prophet.destroyed()).to.equal(true);
            (0, chai_1.expect)(holySiteOn(world.get(3, 3))).to.equal(true);
        });
        it('should give up a move that doesn’t happen, and not ask to make it again', async () => {
            const { game, moves, player, prophetAt, strategy, world } = await setUp(), from = world.get(5, 5), prophet = prophetAt(from), action = new ActiveUnit_1.default(player, prophet);
            moves.valid = false;
            game.turn.increment();
            (0, chai_1.expect)(strategy.handles(action)).to.equal(true);
            (0, chai_1.expect)(strategy.attempt(action)).to.equal(false);
            (0, chai_1.expect)(prophet.tile()).to.equal(from);
            (0, chai_1.expect)(strategy.handles(action)).to.equal(false);
            (0, chai_1.expect)(prophet.destroyed()).to.equal(false);
        });
        it('should build one rather than idle when the only city to spread to can’t be reached', async () => {
            const { addCity, game, holySiteOn, moves, player, prophetAt, strategy, world, } = await setUp(), square = world.get(3, 2), prophet = prophetAt(square);
            // A rival's city, which doesn't follow the religion, that the prophet can't walk to.
            addCity(world.get(5, 5), new Player_1.default(game.rules));
            moves.valid = false;
            game.turn.increment();
            // The Missionary's strategy tries first, and its move doesn't happen.
            (0, chai_1.expect)(strategy.handles(new ActiveUnit_1.default(player, prophet))).to.equal(false);
            (0, chai_1.expect)(await game.strategies.attempt(new ActiveUnit_1.default(player, prophet))).to.equal(false);
            // Next turn the Missionary's strategy leaves that city alone, and the prophet builds where it stands.
            await playTurns(game, prophet, 1);
            (0, chai_1.expect)(prophet.destroyed()).to.equal(true);
            (0, chai_1.expect)(holySiteOn(square)).to.equal(true);
        });
    });
});
//# sourceMappingURL=holySiteGame.test.js.map