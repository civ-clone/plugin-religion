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
const Pantheon_1 = __importStar(require("../Pantheon"));
const Belief_1 = __importDefault(require("../Belief"));
const FoundReligion_1 = __importDefault(require("../FoundReligion"));
const FoundedReligion_1 = __importStar(require("../FoundedReligion"));
const FoundingOffer_1 = __importDefault(require("../FoundingOffer"));
const HeldBelief_1 = __importStar(require("../HeldBelief"));
const Religion_1 = __importDefault(require("../Religion"));
const PantheonOffer_1 = __importDefault(require("../PantheonOffer"));
const chai_1 = require("chai");
class First extends Belief_1.default {
}
class Second extends Belief_1.default {
}
class FirstReligion extends Religion_1.default {
}
// Only what the registry reads of a player: its identity.
const one = {}, another = {};
describe('Pantheon', () => {
    it('should find a player’s pantheon and its belief, and none for a player without', () => {
        const registry = new Pantheon_1.PantheonRegistry(), pantheon = new Pantheon_1.default(one, First, 3, registry);
        registry.register(pantheon);
        (0, chai_1.expect)(registry.byPlayer(one)).to.equal(pantheon);
        (0, chai_1.expect)(registry.beliefOf(one)).to.equal(First);
        (0, chai_1.expect)(registry.byPlayer(another)).to.equal(null);
        (0, chai_1.expect)(registry.beliefOf(another)).to.equal(null);
    });
    it('should find the pantheons holding a belief', () => {
        const registry = new Pantheon_1.PantheonRegistry();
        registry.register(new Pantheon_1.default(one, First, 3, registry), new Pantheon_1.default(another, First, 4, registry));
        (0, chai_1.expect)(registry.byBelief(First)).to.have.length(2);
        (0, chai_1.expect)(registry.byBelief(Second)).to.eql([]);
    });
});
describe('PantheonOffer', () => {
    it('should name only an offered belief', () => {
        const offer = new PantheonOffer_1.default([First], 10);
        (0, chai_1.expect)(offer.named('First')).to.equal(First);
        (0, chai_1.expect)(offer.named('Second')).to.equal(null);
        (0, chai_1.expect)(offer.cost()).to.equal(10);
    });
    it('should keep its beliefs from being changed through what it gives', () => {
        const beliefs = [First], offer = new PantheonOffer_1.default(beliefs, 10);
        beliefs.push(Second);
        offer.beliefs().push(Second);
        (0, chai_1.expect)(offer.beliefs()).to.eql([First]);
    });
});
describe('HeldBelief', () => {
    it('should say which beliefs a religion holds, and whether any religion holds one', () => {
        const founded = new FoundedReligion_1.FoundedReligionRegistry(), first = new FoundedReligion_1.default(FirstReligion, one, {}, 1, founded), held = new HeldBelief_1.HeldBeliefRegistry();
        held.register(new HeldBelief_1.default(first, First, held));
        (0, chai_1.expect)(held.byReligion(first)).to.eql([First]);
        (0, chai_1.expect)(held.isHeld(First)).to.equal(true);
        (0, chai_1.expect)(held.isHeld(Second)).to.equal(false);
        (0, chai_1.expect)(held.holds(first, First)).to.equal(true);
        (0, chai_1.expect)(held.holds(null, First)).to.equal(false);
    });
});
describe('FoundReligion', () => {
    it('should found only with an offered belief, and with one where any are offered', () => {
        const found = [], action = new FoundReligion_1.default(one, new FoundingOffer_1.default(FirstReligion, 200, [First]), (player, religion, belief) => {
            found.push(belief);
            return true;
        });
        (0, chai_1.expect)(action.choose(Second)).to.equal(false);
        (0, chai_1.expect)(action.choose(null)).to.equal(false);
        (0, chai_1.expect)(action.choose(First)).to.equal(true);
        (0, chai_1.expect)(found).to.eql([First]);
    });
    it('should found with no belief where none is offered', () => {
        const found = [], action = new FoundReligion_1.default(one, new FoundingOffer_1.default(FirstReligion, 200), (player, religion, belief) => {
            found.push(belief);
            return true;
        });
        (0, chai_1.expect)(action.choose(First)).to.equal(false);
        action.perform();
        (0, chai_1.expect)(found).to.eql([null]);
    });
});
//# sourceMappingURL=beliefs.test.js.map