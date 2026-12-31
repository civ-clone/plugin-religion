"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerHolySite = exports.holySiteAllowed = void 0;
const Action_1 = require("@civ-clone/core-unit/Rules/Action");
const ActiveUnit_1 = __importDefault(require("@civ-clone/base-player-action-active-unit/ActiveUnit"));
const BuildHolySite_1 = __importDefault(require("./BuildHolySite"));
const Created_1 = __importDefault(require("@civ-clone/core-city/Rules/Created"));
const Criterion_1 = __importDefault(require("@civ-clone/core-rule/Criterion"));
const Description_1 = __importDefault(require("@civ-clone/core-rule/Description"));
const Effect_1 = __importDefault(require("@civ-clone/core-rule/Effect"));
const Faith_1 = __importDefault(require("@civ-clone/base-yield-faith/Faith"));
const GreatProphet_1 = __importDefault(require("./GreatProphet"));
const numbers_1 = require("./numbers");
const HolySite_1 = __importDefault(require("./HolySite"));
const Types_1 = require("@civ-clone/core-terrain/Types");
const PlaceHolySite_1 = __importDefault(require("./Strategies/PlaceHolySite"));
const Priority_1 = __importDefault(require("@civ-clone/core-rule/Priority"));
const Priority_2 = __importDefault(require("@civ-clone/core-strategy/Rules/Priority"));
const Removed_1 = __importDefault(require("@civ-clone/core-tile-improvement/Rules/Removed"));
const TileOwner_1 = require("@civ-clone/core-territory/TileOwner");
const Yield_1 = __importDefault(require("@civ-clone/core-world/Rules/Yield"));
/**
 * Whether `player` may have a Holy Site built on `tile` in `game`: a land square one of their cities can work, not a
 *  city's own square, with no Holy Site on it yet. In a game with borders it's within the player's, as Civilization V's;
 *  in one without, a city's squares stand in for those lands. What else is on the square stays (a Mine, Irrigation, a Road): which of a rule set's improvements a Holy
 *  Site would take the place of, as Civilization V's does a farm or a mine, is the rule set's to say, and none says.
 */
const holySiteAllowed = (game, state) => (player, tile) => tile.isLand() &&
    game.cities.getByTile(tile) === null &&
    game.tileImprovements
        .getByTile(tile)
        .every((improvement) => !(improvement instanceof HolySite_1.default)) &&
    state
        .cities(player)
        .some((city) => city.tiles().includes(tile) &&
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
    const allowed = (0, exports.holySiteAllowed)(game, state), strategy = new PlaceHolySite_1.default(game.rules, game.landMasses, game.pathFinders, game.turn, game.workedTiles, state, allowed, (unit) => useMissionary.handles(new ActiveUnit_1.default(unit.player(), unit)));
    // One with too few cities to spread to builds instead, as it can't once it has spread.
    useMissionary.leaveTo((unit) => strategy.couldBuild(unit));
    game.classes.register(HolySite_1.default);
    // Its class, as a rule set's own are, so a save names it and the Civilopedia has a page for it. No `Available` rule
    //  offers it, so no other unit builds one.
    game.availableTileImprovements.register(HolySite_1.default);
    game.rules.register(new Action_1.Action('religion:unit/action/build-holy-site', Action_1.hasMovesLeft, Action_1.isCurrentTile, new Criterion_1.default((unit) => unit instanceof GreatProphet_1.default), 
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
    })), 
    // A city founded on a Holy Site takes it off the square, as Civ1's does a Fortress, through the `Removed` rules so
    //  the square is redrawn: the city's own square is always worked, and would gather its faith for nothing. Taken off
    //  here too under a rule set with no `Removed` rules.
    new Created_1.default('religion:city/created/remove-holy-site', new Effect_1.default((city) => game.tileImprovements
        .getByTile(city.tile())
        .filter((improvement) => improvement instanceof HolySite_1.default)
        .forEach((holySite) => {
        game.rules.process(Removed_1.default, city.tile(), holySite);
        if (game.tileImprovements.includes(holySite)) {
            game.tileImprovements.unregister(holySite);
            city.tile().clearYieldCache(null);
        }
    }))), new Priority_2.default('religion:strategy/priority/PlaceHolySite', new Criterion_1.default((action, candidate) => candidate === strategy), new Effect_1.default(() => new Priority_1.default(priority))));
    game.strategies.register(strategy);
};
exports.registerHolySite = registerHolySite;
exports.default = exports.registerHolySite;
//# sourceMappingURL=registerHolySite.js.map