"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.Borobudur = exports.HagiaSophia = exports.GreatMosqueOfDjenne = exports.Stonehenge = void 0;
const Wonder_1 = __importDefault(require("@civ-clone/core-wonder/Wonder"));
// The add-on's religious Wonders, each built once in the world, with Civilization V's effects adapted
//  (`registerWonders`). Their names are their own: no engine class is called any of them.
/** Stonehenge: gathers faith in its city each turn. */
class Stonehenge extends Wonder_1.default {
}
exports.Stonehenge = Stonehenge;
/** The Great Mosque of Djenné: Missionaries and Great Prophets of its city spread their religion once more. */
class GreatMosqueOfDjenne extends Wonder_1.default {
}
exports.GreatMosqueOfDjenne = GreatMosqueOfDjenne;
/** Hagia Sophia: a Great Prophet is born in its city when it is completed. */
class HagiaSophia extends Wonder_1.default {
}
exports.HagiaSophia = HagiaSophia;
/** Borobudur: Missionaries appear in its city when it is completed. */
class Borobudur extends Wonder_1.default {
}
exports.Borobudur = Borobudur;
//# sourceMappingURL=Wonders.js.map