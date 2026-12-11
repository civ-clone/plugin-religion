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
const FaithStore_1 = __importStar(require("../FaithStore"));
const Game_1 = require("@civ-clone/core-game/Game");
const Player_1 = __importDefault(require("@civ-clone/core-player/Player"));
const chai_1 = require("chai");
const gameForLoad_1 = require("@civ-clone/core-save-game/gameForLoad");
const hydrate_1 = require("@civ-clone/core-save-game/hydrate");
const registerClasses_1 = require("@civ-clone/core-save-game/registerClasses");
const save_1 = require("@civ-clone/core-save-game/save");
const PLUGINS = { '@civ-clone/base-yield-faith': 'test' };
const gameWithFaith = () => {
    const game = new Game_1.Game();
    game.engine.registerPlugins(PLUGINS);
    (0, registerClasses_1.registerClasses)(game);
    game.classes.register(FaithStore_1.default);
    // In no registry here: it is saved because the store refers to it.
    const player = new Player_1.default(game.rules);
    game.extension(FaithStore_1.faithStores).forPlayer(player).add(12);
    return { game, player };
};
describe('FaithStore', () => {
    it('should make a player`s store the first time it is asked for, and the same one after', () => {
        const game = new Game_1.Game(), player = new Player_1.default(game.rules), store = game.extension(FaithStore_1.faithStores).forPlayer(player);
        (0, chai_1.expect)(store.value()).to.equal(0);
        (0, chai_1.expect)(game.extension(FaithStore_1.faithStores).forPlayer(player)).to.equal(store);
        (0, chai_1.expect)(game.extension(FaithStore_1.faithStores).entries()).to.eql([store]);
    });
    it('should keep a store for each player apart', () => {
        const game = new Game_1.Game(), stores = game.extension(FaithStore_1.faithStores), [first, second] = [new Player_1.default(game.rules), new Player_1.default(game.rules)];
        stores.forPlayer(first).add(3);
        (0, chai_1.expect)(stores.forPlayer(first).value()).to.equal(3);
        (0, chai_1.expect)(stores.forPlayer(second).value()).to.equal(0);
    });
    it('should be saved, and loaded into a game made from the one saved, with its registry', () => {
        const { game } = gameWithFaith(), file = (0, save_1.save)(game, { name: 'test', createdAt: 0 }), loaded = (0, gameForLoad_1.gameForLoad)(game);
        (0, chai_1.expect)(file.registries['base-yield-faith:stores']).to.have.length(1);
        (0, hydrate_1.hydrate)(file, loaded);
        const [restored] = loaded.extension(FaithStore_1.faithStores).entries(), player = restored.player();
        (0, chai_1.expect)(restored.value()).to.equal(12);
        (0, chai_1.expect)(player).to.be.instanceOf(Player_1.default);
        (0, chai_1.expect)(restored.registry()).to.equal(loaded.extension(FaithStore_1.faithStores));
        (0, chai_1.expect)(loaded.extension(FaithStore_1.faithStores).forPlayer(player)).to.equal(restored);
    });
    it('should write nothing for a game that never asked for a store', () => {
        const game = new Game_1.Game();
        game.engine.registerPlugins(PLUGINS);
        (0, registerClasses_1.registerClasses)(game);
        (0, chai_1.expect)((0, save_1.save)(game, { name: 'test', createdAt: 0 }).registries).to.not.have.property('base-yield-faith:stores');
    });
});
describe('FaithStore#spend', () => {
    it('should spend only what the store has', () => {
        const game = new Game_1.Game(), store = game.extension(FaithStore_1.faithStores).forPlayer(new Player_1.default(game.rules));
        store.add(5);
        (0, chai_1.expect)(store.spend(6)).to.equal(false);
        (0, chai_1.expect)(store.value()).to.equal(5);
        (0, chai_1.expect)(store.spend(5)).to.equal(true);
        (0, chai_1.expect)(store.value()).to.equal(0);
    });
});
//# sourceMappingURL=FaithStore.test.js.map