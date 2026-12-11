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
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const CityPressure_1 = require("../CityPressure");
const FoundedReligion_1 = __importStar(require("../FoundedReligion"));
const followers_1 = require("../followers");
const Religion_1 = __importDefault(require("../Religion"));
const chai_1 = require("chai");
class First extends Religion_1.default {
}
class Second extends Religion_1.default {
}
// Only what `followers` reads of a city and a religion: their identity.
const city = {}, player = {}, founded = new FoundedReligion_1.FoundedReligionRegistry(), first = new FoundedReligion_1.default(First, player, city, 1, founded), second = new FoundedReligion_1.default(Second, player, city, 2, founded), pressures = (...values) => {
    const registry = new CityPressure_1.CityPressureRegistry();
    values.forEach(([religion, value]) => registry.add(city, religion, value));
    return registry.forCity(city);
};
describe('followers', () => {
    it('should follow nothing with no pressure', () => {
        (0, chai_1.expect)((0, followers_1.followers)([], 4, 1000)).to.eql([]);
        (0, chai_1.expect)((0, followers_1.majority)([], 4, 1000)).to.equal(null);
    });
    it('should share the citizens out by pressure, beside that of no religion', () => {
        // 4 citizens: 4000 of no religion, 4000 of the first: half each.
        (0, chai_1.expect)((0, followers_1.followers)(pressures([first, 4000]), 4, 1000)).to.eql([
            { religion: first, followers: 2 },
        ]);
    });
    it('should never give more followers than the city has citizens', () => {
        [1, 2, 3, 7, 12].forEach((size) => {
            const shared = (0, followers_1.followers)(pressures([first, 3333], [second, 2222]), size, 1000);
            (0, chai_1.expect)(shared.reduce((sum, { followers }) => sum + followers, 0)).to.be.at.most(size);
        });
    });
    it('should give a size 1 city a follower once a religion outweighs no religion', () => {
        (0, chai_1.expect)((0, followers_1.followers)(pressures([first, 999]), 1, 1000)).to.eql([]);
        (0, chai_1.expect)((0, followers_1.followers)(pressures([first, 1001]), 1, 1000)).to.eql([
            { religion: first, followers: 1 },
        ]);
    });
    it('should make the city follow a religion with the most followers and at least half the city', () => {
        (0, chai_1.expect)((0, followers_1.majority)(pressures([first, 5000]), 1, 1000)).to.equal(first);
        (0, chai_1.expect)((0, followers_1.majority)(pressures([first, 1000]), 4, 1000)).to.equal(null);
        (0, chai_1.expect)((0, followers_1.majority)(pressures([first, 9000], [second, 3000]), 4, 1000)).to.equal(first);
    });
    it('should make a city with two religions tied follow neither', () => {
        (0, chai_1.expect)((0, followers_1.majority)(pressures([first, 4000], [second, 4000]), 4, 1000)).to.equal(null);
    });
});
describe('CityPressureRegistry', () => {
    it('should add to a religion`s pressure on a city, made the first time', () => {
        const registry = new CityPressure_1.CityPressureRegistry();
        registry.add(city, first, 10);
        registry.add(city, first, 5);
        registry.add(city, second, 20);
        (0, chai_1.expect)(registry.forCity(city).map((pressure) => pressure.value())).to.eql([
            20, 15,
        ]);
    });
    it('should forget a city', () => {
        const registry = new CityPressure_1.CityPressureRegistry();
        registry.add(city, first, 10);
        registry.forget(city);
        (0, chai_1.expect)(registry.forCity(city)).to.eql([]);
    });
});
describe('FoundedReligionRegistry', () => {
    it('should find a religion by its founder and by what it is', () => {
        const registry = new FoundedReligion_1.FoundedReligionRegistry(), founder = {}, religion = new FoundedReligion_1.default(First, founder, city, 3, registry);
        registry.register(religion);
        (0, chai_1.expect)(registry.byFounder(founder)).to.equal(religion);
        (0, chai_1.expect)(registry.byReligion(First)).to.equal(religion);
        (0, chai_1.expect)(registry.byReligion(Second)).to.equal(null);
    });
});
//# sourceMappingURL=followers.test.js.map