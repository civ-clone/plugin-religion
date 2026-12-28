"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerFaithPrice = void 0;
const level_1 = require("@civ-clone/civ2-difficulty/level");
const Effect_1 = __importDefault(require("@civ-clone/core-rule/Effect"));
const FaithPrice_1 = __importDefault(require("@civ-clone/religion/Rules/FaithPrice"));
const isHuman_1 = __importDefault(require("@civ-clone/civ2-difficulty/isHuman"));
const lateGame_1 = __importDefault(require("@civ-clone/civ2-difficulty/lib/lateGame"));
/**
 * Computer players pay in faith in `game` as they do for what their cities build (civ2-difficulty's `shieldRows`, of a
 *  human's 10): 150% on Chieftain, 130% on Warlord, 120% on Prince, what's listed on King, 90% on Emperor and 80% on
 *  Deity, and up to 2 of the 10 rows less above Warlord late in the game while a human leads (so 60% on
 *  Deity). A human pays what's listed at every
 *  level.
 */
const registerFaithPrice = (game) => {
    const late = (0, lateGame_1.default)({
        cityImprovementRegistry: game.cityImprovements,
        clientRegistry: game.clients,
        gameDifficultyRegistry: game.difficulty,
        playerRegistry: game.players,
        playerResearchRegistry: game.playerResearch,
        ruleRegistry: game.rules,
        turn: game.turn,
        wonderRegistry: game.wonders,
    });
    game.rules.register(new FaithPrice_1.default('religion-civ2:faith-price/difficulty', new Effect_1.default((_, player) => (0, isHuman_1.default)(player, game.clients)
        ? 1
        : (0, level_1.shieldRows)((0, level_1.levelOf)(game.difficulty), false, late()) /
            (0, level_1.shieldRows)((0, level_1.levelOf)(game.difficulty), true))));
};
exports.registerFaithPrice = registerFaithPrice;
exports.default = exports.registerFaithPrice;
//# sourceMappingURL=registerFaithPrice.js.map