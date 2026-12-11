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
const FoundingAsked_1 = __importStar(require("../FoundingAsked"));
const Game_1 = require("@civ-clone/core-game/Game");
const Player_1 = __importDefault(require("@civ-clone/core-player/Player"));
const state_1 = __importDefault(require("../lib/state"));
const registerRules_1 = __importDefault(require("../registerRules"));
const chai_1 = require("chai");
const gameForLoad_1 = require("@civ-clone/core-save-game/gameForLoad");
const hydrate_1 = require("@civ-clone/core-save-game/hydrate");
const registerClasses_1 = require("@civ-clone/core-save-game/registerClasses");
const save_1 = require("@civ-clone/core-save-game/save");
const PLUGINS = { '@civ-clone/religion': 'test' };
// A game the add-on's classes can be saved from and loaded into.
const gameToSave = () => {
    const game = new Game_1.Game();
    game.engine.registerPlugins(PLUGINS);
    (0, registerClasses_1.registerClasses)(game);
    game.classes.register(FoundingAsked_1.default);
    return game;
};
describe('FoundingAsked', () => {
    it('should be saved once a player says not now, and loaded, so the player isn’t asked again', () => {
        const game = gameToSave(), state = new state_1.default(game, () => 1), 
        // In no registry here: it is saved because the record refers to it.
        player = new Player_1.default(game.rules);
        (0, chai_1.expect)(state.asked(player, 'pantheon')).to.equal(false);
        state.answered(player, 'pantheon');
        const file = (0, save_1.save)(game, { name: 'test', createdAt: 0 }), loaded = (0, gameForLoad_1.gameForLoad)(game);
        (0, chai_1.expect)(file.registries['religion:founding-asked']).to.have.length(1);
        (0, hydrate_1.hydrate)(file, loaded);
        const loadedState = new state_1.default(loaded, () => 1), [restored] = loaded.extension(FoundingAsked_1.foundingAsked).entries(), restoredPlayer = restored.player();
        (0, chai_1.expect)(restoredPlayer).to.be.instanceOf(Player_1.default);
        (0, chai_1.expect)(restoredPlayer).not.to.equal(player);
        (0, chai_1.expect)(restored.registry()).to.equal(loaded.extension(FoundingAsked_1.foundingAsked));
        (0, chai_1.expect)(loadedState.asked(restoredPlayer, 'pantheon')).to.equal(true);
        // Asked about one, not the other.
        (0, chai_1.expect)(loadedState.asked(restoredPlayer, 'religion')).to.equal(false);
    });
    it('should keep one record for each player and kind', () => {
        const game = new Game_1.Game(), state = new state_1.default(game, () => 1), player = new Player_1.default(game.rules);
        state.answered(player, 'religion');
        state.answered(player, 'religion');
        (0, chai_1.expect)(game.extension(FoundingAsked_1.foundingAsked).entries()).to.have.length(1);
    });
    it('should write nothing for a game no one was asked in, as one saved before it was, which asks every player', () => {
        const game = gameToSave(), state = new state_1.default(game, () => 1), player = new Player_1.default(game.rules);
        // Asking makes the registry, empty: it isn't written.
        (0, chai_1.expect)(state.asked(player, 'pantheon')).to.equal(false);
        const file = (0, save_1.save)(game, { name: 'test', createdAt: 0 });
        (0, chai_1.expect)(file.registries).to.not.have.property('religion:founding-asked');
        const loaded = (0, gameForLoad_1.gameForLoad)(game);
        (0, hydrate_1.hydrate)(file, loaded);
        (0, chai_1.expect)(loaded.extension(FoundingAsked_1.foundingAsked).entries()).to.eql([]);
    });
    it('should be registered among the classes a save names, by the add-on', () => {
        const game = new Game_1.Game();
        (0, registerRules_1.default)(game);
        (0, chai_1.expect)(game.classes.get('FoundingAsked')).to.equal(FoundingAsked_1.default);
    });
});
//# sourceMappingURL=FoundingAsked.test.js.map