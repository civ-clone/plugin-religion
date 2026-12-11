"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.EnhanceReligionNow = void 0;
const ActiveUnit_1 = __importDefault(require("@civ-clone/base-player-action-active-unit/ActiveUnit"));
const GreatProphet_1 = __importDefault(require("../GreatProphet"));
const Move_1 = __importDefault(require("@civ-clone/base-unit-action-move/Move"));
const Path_1 = __importDefault(require("@civ-clone/core-world-path/Path"));
const Strategy_1 = __importDefault(require("@civ-clone/core-strategy/Strategy"));
// The most steps it takes in a turn: on railroads a move may cost nothing, and a turn must still end.
const STEPS_A_TURN = 30;
/**
 * A computer player's Great Prophet enhances their religion while it isn't, before it does anything else: in or beside
 *  the holy city it does so at once, with the beliefs its player wants most (`ReligionState#chooseBeliefs`), and
 *  otherwise it walks there. One that has spread its religion already, or can't reach the holy city, is left to the
 *  Missionary's strategy and the Holy Site's.
 *
 * What it does is found once for each square it stands on with the moves it has there, as `PlaceHolySite`'s is.
 */
class EnhanceReligionNow extends Strategy_1.default {
    constructor(ruleRegistry, landMasses, pathFinders, turn, state) {
        super(ruleRegistry);
        this._plans = new WeakMap();
        this._landMasses = landMasses;
        this._pathFinders = pathFinders;
        this._state = state;
        this._turn = turn;
    }
    handles(action) {
        if (!(action instanceof ActiveUnit_1.default && action.value() instanceof GreatProphet_1.default)) {
            return false;
        }
        const plan = this.plan(action.value());
        return plan.enhance || plan.move !== null;
    }
    attempt(action) {
        const unit = action.value(), player = unit.player(), plan = this.plan(unit);
        if (plan.enhance) {
            this._state.requestEnhancement(unit);
            const offer = this._state.enhancementOffer(player);
            if (offer !== null &&
                this._state.enhance(player, offer, this._state.chooseBeliefs(offer.picks(), offer.beliefs(), player)) !== null) {
                return true;
            }
            // It couldn't after all: left to the other strategies.
            this._state.declineEnhancement(player);
            plan.enhance = false;
            return false;
        }
        if (plan.move === null) {
            return false;
        }
        const from = unit.tile(), moves = unit.moves().value();
        unit.action(plan.move);
        // A move that took it nowhere and cost nothing didn't happen: it's left to the other strategies here.
        if (!unit.destroyed() &&
            unit.tile() === from &&
            unit.moves().value() >= moves) {
            plan.move = null;
            return false;
        }
        plan.taken++;
        return true;
    }
    // What it does where it stands, found once for each square and the moves it has there.
    plan(unit) {
        const turn = this._turn.value(), moves = unit.moves().value(), known = this._plans.get(unit), taken = (known === null || known === void 0 ? void 0 : known.turn) === turn ? known.taken : 0;
        if (known !== undefined &&
            known.turn === turn &&
            known.tile === unit.tile() &&
            known.moves === moves) {
            return known;
        }
        const plan = {
            enhance: false,
            move: null,
            moves,
            taken,
            tile: unit.tile(),
            turn,
        };
        this._plans.set(unit, plan);
        if (this._state.canEnhance(unit)) {
            plan.enhance = moves > 0;
            return plan;
        }
        if (taken < STEPS_A_TURN && this.wouldEnhance(unit)) {
            plan.move = this.towards(unit, this._state.religionOf(unit.player()).holyCity().tile());
        }
        return plan;
    }
    // Whether it could enhance its religion once beside the holy city: one is left to enhance, it's held, on the unit's
    //  land, and the unit hasn't spread yet (which `canEnhance` asks of where it stands).
    wouldEnhance(unit) {
        const religion = this._state.religionOf(unit.player());
        if (religion === null ||
            this._state.enhancementBeliefs(religion).length === 0 ||
            this._state.enhancing(unit.player()) !== null) {
            return false;
        }
        const holyCity = religion.holyCity();
        return (!holyCity.destroyed() &&
            holyCity.player() === unit.player() &&
            this._landMasses.getByTile(holyCity.tile()) ===
                this._landMasses.getByTile(unit.tile()) &&
            this._state.unspent(unit));
    }
    // The first step on a path to `site`.
    towards(unit, site) {
        var _a;
        const path = Path_1.default.for(unit, unit.tile(), site, this._pathFinders);
        if (!path) {
            return null;
        }
        const [next] = path.entries().filter((tile) => tile !== unit.tile());
        if (next === undefined || !next.isNeighbourOf(unit.tile())) {
            return null;
        }
        return ((_a = unit.actions(next).find((action) => action.constructor === Move_1.default)) !== null && _a !== void 0 ? _a : null);
    }
}
exports.EnhanceReligionNow = EnhanceReligionNow;
exports.default = EnhanceReligionNow;
//# sourceMappingURL=EnhanceReligionNow.js.map