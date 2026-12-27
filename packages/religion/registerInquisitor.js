"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerInquisitor = void 0;
const Action_1 = require("@civ-clone/core-unit/Rules/Action");
const BuyInquisitor_1 = __importDefault(require("./Strategies/BuyInquisitor"));
const Criterion_1 = __importDefault(require("@civ-clone/core-rule/Criterion"));
const Effect_1 = __importDefault(require("@civ-clone/core-rule/Effect"));
const ExtinguishHolyCity_1 = __importDefault(require("./Strategies/ExtinguishHolyCity"));
const ExtinguishReligion_1 = __importDefault(require("./ExtinguishReligion"));
const ExtinguishedHolyCity_1 = __importDefault(require("./ExtinguishedHolyCity"));
const GreatProphet_1 = __importDefault(require("./GreatProphet"));
const HeresyRemoved_1 = __importDefault(require("./Rules/HeresyRemoved"));
const HolyCityExtinguished_1 = __importDefault(require("./Rules/HolyCityExtinguished"));
const IgnoresZoneOfControl_1 = __importDefault(require("@civ-clone/base-unit-trait-ignores-zone-of-control/IgnoresZoneOfControl"));
const Inquisitor_1 = __importDefault(require("./Inquisitor"));
const NonCombatant_1 = __importDefault(require("@civ-clone/base-unit-trait-non-combatant/NonCombatant"));
const Priority_1 = __importDefault(require("@civ-clone/core-rule/Priority"));
const Priority_2 = __importDefault(require("@civ-clone/core-strategy/Rules/Priority"));
const RemoveHeresy_1 = __importDefault(require("./RemoveHeresy"));
const UseInquisitor_1 = __importDefault(require("./Strategies/UseInquisitor"));
const UnitTraits_1 = require("@civ-clone/core-unit/Rules/UnitTraits");
const Yield_1 = require("@civ-clone/core-unit/Rules/Yield");
/**
 * The Inquisitor in `game`, which only faith buys (`ReligionState#purchasesIn`), what it does, and a Great Prophet's
 *  ending of a holy city its player has taken; with the computer players' strategies for each, from `priority` among
 *  theirs: before the Missionary's, and after enhancing.
 */
const registerInquisitor = (game, state, priority) => {
    const inOrBeside = new Criterion_1.default((unit, to, from) => to === from || to.isNeighbourOf(from)), 
    // The city at `tile` whose other religions `unit` could remove: its player's own, with someone in it who follows
    //  one.
    cleansable = (unit, tile) => {
        const city = game.cities.getByTile(tile), religion = state.religionOfUnit(unit);
        return city !== null &&
            !city.destroyed() &&
            religion !== null &&
            city.player() === unit.player() &&
            state.otherReligions(city, religion).length > 0
            ? city
            : null;
    }, 
    // The religion whose holy city, at `tile`, `unit`'s player has taken and `unit` could end being that.
    extinguishable = (unit, tile) => {
        const city = game.cities.getByTile(tile);
        return city === null || city.player() !== unit.player()
            ? null
            : state.takenHolyCityOf(city);
    }, strategies = [
        new BuyInquisitor_1.default(game.rules, game.landMasses, state),
        new UseInquisitor_1.default(game.rules, game.landMasses, game.pathFinders, game.turn, state),
        new ExtinguishHolyCity_1.default(game.rules, game.landMasses, game.pathFinders, game.turn, state),
    ];
    game.classes.register(Inquisitor_1.default, ExtinguishedHolyCity_1.default);
    game.rules.register(...(0, Yield_1.unitYield)(Inquisitor_1.default, 0, 1, 2, 1), 
    // As the Missionary's.
    ...(0, UnitTraits_1.unitTraits)('religion:unit/trait', Inquisitor_1.default, NonCombatant_1.default, IgnoresZoneOfControl_1.default), new Action_1.Action('religion:unit/action/remove-heresy', Action_1.hasMovesLeft, new Criterion_1.default((unit) => unit instanceof Inquisitor_1.default), inOrBeside, new Criterion_1.default((unit, to) => cleansable(unit, to) !== null), new Effect_1.default((unit, to, from) => new RemoveHeresy_1.default(from, to, unit, cleansable(unit, to), state.religionOfUnit(unit), game.rules))), 
    // Every other religion's hold on the city goes, what Missionaries have spread included. A holy city stays one: it
    //  goes on pressing its own religion on itself.
    new HeresyRemoved_1.default('religion:unit/heresy-removed', new Effect_1.default((unit, city, religion) => {
        state.removeHeresy(city, religion);
        unit.destroy();
    })), new Action_1.Action('religion:unit/action/extinguish-religion', Action_1.hasMovesLeft, new Criterion_1.default((unit) => unit instanceof GreatProphet_1.default), inOrBeside, new Criterion_1.default((unit, to) => extinguishable(unit, to) !== null), 
    // Whose followers there would take up its player's, which one who founded none hasn't.
    new Criterion_1.default((unit) => state.religionOf(unit.player()) !== null), 
    // One that has spread its religion can only spread it.
    new Criterion_1.default((unit) => state.unspent(unit)), new Effect_1.default((unit, to, from) => new ExtinguishReligion_1.default(from, to, unit, game.cities.getByTile(to), extinguishable(unit, to), game.rules))), 
    // It's that religion's holy city no more, for good, and those in it who followed it follow the prophet's.
    new HolyCityExtinguished_1.default('religion:unit/holy-city-extinguished', new Effect_1.default((unit, city, religion) => {
        state.extinguish(city, religion, state.religionOfUnit(unit));
        unit.destroy();
    })), ...strategies.map((strategy) => new Priority_2.default(`religion:strategy/priority/${strategy.constructor.name}`, new Criterion_1.default((_, candidate) => candidate === strategy), new Effect_1.default(() => new Priority_1.default(priority - 0.5)))));
    game.strategies.register(...strategies);
};
exports.registerInquisitor = registerInquisitor;
exports.default = exports.registerInquisitor;
//# sourceMappingURL=registerInquisitor.js.map