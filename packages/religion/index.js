"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __exportStar = (this && this.__exportStar) || function(m, exports) {
    for (var p in m) if (p !== "default" && !Object.prototype.hasOwnProperty.call(exports, p)) __createBinding(exports, m, p);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.unitSpreads = exports.getAdditionalData = exports.cityReligion = void 0;
__exportStar(require("./BuildHolySite"), exports);
__exportStar(require("./Converted"), exports);
__exportStar(require("./ExtinguishedHolyCity"), exports);
__exportStar(require("./ExtinguishReligion"), exports);
__exportStar(require("./FaithBought"), exports);
__exportStar(require("./FoundingAsked"), exports);
__exportStar(require("./GatheringHall"), exports);
__exportStar(require("./GoodyHuts"), exports);
__exportStar(require("./GreatProphet"), exports);
__exportStar(require("./HolySite"), exports);
__exportStar(require("./Inquisitor"), exports);
__exportStar(require("./LastingPressure"), exports);
__exportStar(require("./Missionary"), exports);
__exportStar(require("./MissionarySpreads"), exports);
__exportStar(require("./numbers"), exports);
__exportStar(require("./prophetNames"), exports);
__exportStar(require("./ProphetsBorn"), exports);
__exportStar(require("./RemoveHeresy"), exports);
__exportStar(require("./UnitReligion"), exports);
__exportStar(require("./registerRules"), exports);
var registerAdditionalData_1 = require("./registerAdditionalData");
Object.defineProperty(exports, "cityReligion", { enumerable: true, get: function () { return registerAdditionalData_1.cityReligion; } });
Object.defineProperty(exports, "getAdditionalData", { enumerable: true, get: function () { return registerAdditionalData_1.getAdditionalData; } });
Object.defineProperty(exports, "unitSpreads", { enumerable: true, get: function () { return registerAdditionalData_1.unitSpreads; } });
__exportStar(require("./Wonders"), exports);
__exportStar(require("./Yields"), exports);
//# sourceMappingURL=index.js.map