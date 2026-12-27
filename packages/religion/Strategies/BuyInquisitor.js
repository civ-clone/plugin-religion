"use strict";
var __classPrivateFieldGet = (this && this.__classPrivateFieldGet) || function (receiver, state, kind, f) {
    if (kind === "a" && !f) throw new TypeError("Private accessor was defined without a getter");
    if (typeof state === "function" ? receiver !== state || !f : !state.has(receiver)) throw new TypeError("Cannot read private member from an object whose class did not declare it");
    return kind === "m" ? f : kind === "a" ? f.call(receiver) : f ? f.value : state.get(receiver);
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
var _BuyInquisitor_instances, _BuyInquisitor_saving, _BuyInquisitor_purchase;
Object.defineProperty(exports, "__esModule", { value: true });
exports.BuyInquisitor = void 0;
const BeforeTurn_1 = __importDefault(require("@civ-clone/core-strategy-ai-client/PlayerActions/BeforeTurn"));
const numbers_1 = require("../numbers");
const Inquisitor_1 = __importDefault(require("../Inquisitor"));
const Strategy_1 = __importDefault(require("@civ-clone/core-strategy/Strategy"));
/**
 * A computer player who founded a religion buys an Inquisitor of it with faith: one for each of their cities worth
 *  removing other religions from (`ReligionState#worthCleansing`), and one to guard their holy city once another religion's
 *  Missionary or Great Prophet has spread it in any of their cities, up to INQUISITORS_AT_ONCE. In a city on the same
 *  land as the one it's for, unless one they have there already goes to it.
 *
 * None while they hold another religion's holy city that a Great Prophet of theirs could walk to and end: it presses its
 *  religion on their cities near it five times as hard, each soon worth an Inquisitor again, and they would never have
 *  the faith for the Prophet.
 */
class BuyInquisitor extends Strategy_1.default {
    constructor(ruleRegistry, landMasses, state) {
        super(ruleRegistry);
        _BuyInquisitor_instances.add(this);
        this._landMasses = landMasses;
        this._state = state;
    }
    handles(action) {
        return (action instanceof BeforeTurn_1.default && __classPrivateFieldGet(this, _BuyInquisitor_instances, "m", _BuyInquisitor_purchase).call(this, action.player()) !== null);
    }
    attempt(action) {
        if (!(action instanceof BeforeTurn_1.default)) {
            return false;
        }
        const purchase = __classPrivateFieldGet(this, _BuyInquisitor_instances, "m", _BuyInquisitor_purchase).call(this, action.player());
        return (purchase !== null && this._state.buy(action.player(), purchase) !== null);
    }
}
exports.BuyInquisitor = BuyInquisitor;
_BuyInquisitor_instances = new WeakSet(), _BuyInquisitor_saving = function _BuyInquisitor_saving(player, religion) {
    const born = this._state.prophetsCity(player, religion), land = born === null ? null : this._landMasses.getByTile(born.tile());
    return (land !== null &&
        this._state
            .extinguishable(player)
            .some((city) => this._landMasses.getByTile(city.tile()) === land));
}, _BuyInquisitor_purchase = function _BuyInquisitor_purchase(player) {
    const religion = this._state.religionOf(player);
    if (religion === null ||
        !this._state.enhancements().isEnhanced(religion) ||
        this._state.store(player).value() <
            this._state.inquisitorFaithCost(player, religion) ||
        __classPrivateFieldGet(this, _BuyInquisitor_instances, "m", _BuyInquisitor_saving).call(this, player, religion)) {
        return null;
    }
    const cities = this._state.cities(player), holyCity = this._state.holyCityOf(religion), landOf = (tile) => this._landMasses.getByTile(tile), 
    // Those of theirs that would go (`UseInquisitor`), each to one of the cities on its own land.
    idle = this._state
        .inquisitors()
        .filter((unit) => unit.player() === player &&
        this._state.religionOfUnit(unit) === religion), wanted = [
        ...cities.filter((city) => this._state.worthCleansing(city, religion)),
        ...cities.filter((city) => city === holyCity &&
            !this._state.worthCleansing(city, religion) &&
            cities.some((own) => this._state.preachedTo(own, religion))),
    ], without = wanted.filter((city) => {
        const land = landOf(city.tile()), goes = idle.findIndex((unit) => land !== null && landOf(unit.tile()) === land);
        if (goes !== -1) {
            idle.splice(goes, 1);
        }
        return goes === -1;
    });
    // As many as they may have at once already have somewhere to go.
    if (wanted.length - without.length >= numbers_1.INQUISITORS_AT_ONCE) {
        return null;
    }
    for (const city of without) {
        const land = landOf(city.tile()), [purchase] = this._state
            .purchases(player)
            .filter((purchase) => purchase.item() === Inquisitor_1.default &&
            this._state.majority(purchase.city()) === religion &&
            land !== null &&
            landOf(purchase.city().tile()) === land)
            .sort((a, b) => a.city().tile().distanceFrom(city.tile()) -
            b.city().tile().distanceFrom(city.tile()));
        if (purchase !== undefined) {
            return purchase;
        }
    }
    return null;
};
exports.default = BuyInquisitor;
//# sourceMappingURL=BuyInquisitor.js.map