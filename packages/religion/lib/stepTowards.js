"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.stepTowards = void 0;
const Move_1 = __importDefault(require("@civ-clone/base-unit-action-move/Move"));
const Path_1 = __importDefault(require("@civ-clone/core-world-path/Path"));
/** `unit`'s move that takes the first step on a path to `to`, or null where there's no path, or no such move now. */
const stepTowards = (unit, to, pathFinders) => {
    var _a;
    const path = Path_1.default.for(unit, unit.tile(), to, pathFinders);
    if (!path) {
        return null;
    }
    const [next] = path.entries().filter((tile) => tile !== unit.tile());
    if (next === undefined || !next.isNeighbourOf(unit.tile())) {
        return null;
    }
    return ((_a = unit.actions(next).find((action) => action.constructor === Move_1.default)) !== null && _a !== void 0 ? _a : null);
};
exports.stepTowards = stepTowards;
exports.default = exports.stepTowards;
//# sourceMappingURL=stepTowards.js.map