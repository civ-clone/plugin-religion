"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerHolySite = exports.holySiteAllowed = void 0;
const Action_1 = require("@civ-clone/core-unit/Rules/Action");
const ActiveUnit_1 = __importDefault(require("@civ-clone/base-player-action-active-unit/ActiveUnit"));
const BuildHolySite_1 = __importDefault(require("./BuildHolySite"));
const Built_1 = __importDefault(require("@civ-clone/core-tile-improvement/Rules/Built"));
const CanImprove_1 = __importDefault(require("@civ-clone/base-unit-action-rules/lib/CanImprove"));
const Criterion_1 = __importDefault(require("@civ-clone/core-rule/Criterion"));
const Description_1 = __importDefault(require("@civ-clone/core-rule/Description"));
const Effect_1 = __importDefault(require("@civ-clone/core-rule/Effect"));
const Farmland_1 = __importDefault(require("@civ-clone/base-tile-improvement-farmland/Farmland"));
const Faith_1 = __importDefault(require("@civ-clone/base-yield-faith/Faith"));
const GreatProphet_1 = __importDefault(require("./GreatProphet"));
const numbers_1 = require("./numbers");
const HolySite_1 = __importDefault(require("./HolySite"));
const Irrigation_1 = __importDefault(require("@civ-clone/base-tile-improvement-irrigation/Irrigation"));
const Mine_1 = __importDefault(require("@civ-clone/base-tile-improvement-mine/Mine"));
const Priorities_1 = require("@civ-clone/core-rule/Priorities");
const Types_1 = require("@civ-clone/core-terrain/Types");
const PlaceHolySite_1 = __importDefault(require("./Strategies/PlaceHolySite"));
const Priority_1 = __importDefault(require("@civ-clone/core-rule/Priority"));
const Priority_2 = __importDefault(require("@civ-clone/core-strategy/Rules/Priority"));
const Removed_1 = __importDefault(require("@civ-clone/core-tile-improvement/Rules/Removed"));
const greatImprovements_1 = require("@civ-clone/base-great-improvement/greatImprovements");
const Improvements_1 = require("@civ-clone/base-great-improvement/Improvements");
const TileOwner_1 = require("@civ-clone/core-territory/TileOwner");
const Yield_1 = __importDefault(require("@civ-clone/core-world/Rules/Yield"));
/**
 * Whether `player` may have a Holy Site built on `tile` in `game`: a land tile one of their cities can work, not a
 *  city's own, with no Holy Site or great improvement (an Academy, say) on it yet. In a game with borders it's within
 *  the player's, as Civilization V's; in one without, a city's tiles stand in for those lands. It takes the place of any
 *  farming or mining there, as Civilization V's does; roads stay.
 */
const holySiteAllowed = (game, state) => (player, tile) => tile.isLand() &&
    game.cities.getByTile(tile) === null &&
    game.tileImprovements
        .getByTile(tile)
        .every((improvement) => !(improvement instanceof HolySite_1.default) && !(0, Improvements_1.isGreatImprovement)(improvement)) &&
    state.cities(player).some((city) => city.tiles().includes(tile) &&
        // In a game with borders, a city works only what its player holds.
        ((0, TileOwner_1.heldBy)(city) === null || (0, TileOwner_1.holderOf)(tile) === player));
exports.holySiteAllowed = holySiteAllowed;
/**
 * The Holy Site in `game`: a Great Prophet standing on a square its player may have one on can build it there, at once,
 *  and is used up, as Civilization V's; the square then gathers HOLY_SITE_FAITH faith for the city working it. A
 *  computer player's Great Prophet that `useMissionary`, the Missionary's strategy, has nothing for builds one
 *  (`PlaceHolySite`), from `priority` among their strategies, after the Missionary's.
 */
const registerHolySite = (game, state, priority, useMissionary) => {
    const allowed = (0, exports.holySiteAllowed)(game, state), isReplaced = (improvement) => improvement instanceof Irrigation_1.default ||
        improvement instanceof Farmland_1.default ||
        improvement instanceof Mine_1.default, 
    // Through the `Removed` rules, so that the map is told. A rule set without any has it taken off here.
    takeOff = (tile, improvement) => {
        game.rules.process(Removed_1.default, tile, improvement);
        if (game.tileImprovements.includes(improvement)) {
            game.tileImprovements.unregister(improvement);
        }
        (0, greatImprovements_1.clearYields)(tile, game);
    }, strategy = new PlaceHolySite_1.default(game.rules, game.landMasses, game.pathFinders, game.turn, game.workedTiles, state, allowed, (unit) => useMissionary.handles(new ActiveUnit_1.default(unit.player(), unit)), (tile) => !game.tileImprovements.getByTile(tile).some(isReplaced));
    // One with too few cities to spread to builds instead, as it can't once it has spread.
    useMissionary.leaveTo((unit) => strategy.couldBuild(unit));
    // A tile has the one or the other: a Holy Site takes the place of a Mine or Irrigation, those built there afterwards
    //  come off again, and a city founded on one takes it off. It can be pillaged, too. Also registers its class, so a
    //  save names it and the Civilopedia has a page for it.
    (0, greatImprovements_1.registerGreatImprovements)(game, {
        prefix: 'religion',
        improvements: [HolySite_1.default],
    });
    // A game saved before a Holy Site took the place of what was on its tile may have both there still.
    game.engine.on('save:loaded', () => game.tileImprovements
        .filter((improvement) => improvement instanceof HolySite_1.default)
        .map((holySite) => holySite.tile())
        .forEach((tile) => game.tileImprovements
        .getByTile(tile)
        .filter(isReplaced)
        .forEach((improvement) => takeOff(tile, improvement))));
    game.rules.register(
    // So that no worker is offered what would only come off again.
    ...(0, greatImprovements_1.greatImprovementVetoes)(CanImprove_1.default, game, {
        prefix: 'religion',
        improvements: [HolySite_1.default],
    }), 
    // A great person's improvement takes the place of a Holy Site, as it does of anything else that fills a tile.
    new Built_1.default('religion:tile-improvement/built/replace-holy-site', new Priorities_1.Low(), new Criterion_1.default((tile, improvement) => (0, Improvements_1.isGreatImprovement)(improvement)), new Effect_1.default((tile) => game.tileImprovements
        .getByTile(tile)
        .filter((improvement) => improvement instanceof HolySite_1.default)
        .forEach((holySite) => takeOff(tile, holySite)))), new Action_1.Action('religion:unit/action/build-holy-site', Action_1.hasMovesLeft, Action_1.isCurrentTile, new Criterion_1.default((unit) => unit instanceof GreatProphet_1.default), 
    // One that has spread its religion can only spread it.
    new Criterion_1.default((unit) => state.unspent(unit)), new Criterion_1.default((unit, to) => allowed(unit.player(), to)), new Effect_1.default((unit, to, from) => new BuildHolySite_1.default(from, to, unit, game.rules))), 
    // Any player's city working it gathers its faith: one that takes the city, or works the square from another city,
    //  as well as its builder.
    new Yield_1.default('religion:tile/yield/holy-site', new Criterion_1.default((tile) => game.tileImprovements
        .getByTile(tile)
        .some((improvement) => improvement instanceof HolySite_1.default)), new Effect_1.default(() => new Faith_1.default(numbers_1.HOLY_SITE_FAITH, 'religion:holy-site')), new Description_1.default({
        type: 'improvement_yield',
        subject: Types_1.Land,
        yield: Faith_1.default,
        value: numbers_1.HOLY_SITE_FAITH,
        improvement: HolySite_1.default,
    })), new Priority_2.default('religion:strategy/priority/PlaceHolySite', new Criterion_1.default((action, candidate) => candidate === strategy), new Effect_1.default(() => new Priority_1.default(priority))));
    game.strategies.register(strategy);
};
exports.registerHolySite = registerHolySite;
exports.default = exports.registerHolySite;
//# sourceMappingURL=registerHolySite.js.map