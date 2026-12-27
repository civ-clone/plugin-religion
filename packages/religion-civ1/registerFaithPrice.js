"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerFaithPrice = void 0;
const Effect_1 = __importDefault(require("@civ-clone/core-rule/Effect"));
const FaithPrice_1 = __importDefault(require("@civ-clone/religion/Rules/FaithPrice"));
const computerRatio_1 = __importDefault(require("@civ-clone/civ1-difficulty/lib/computerRatio"));
/**
 * Computer players pay in faith in `game` as they do for what their cities build: 160% on Chieftain down to 80% on
 *  Emperor, and less on Prince and above from AD while a human leads. A human pays what's listed at every level.
 */
const registerFaithPrice = (game) => {
    const { ratio } = (0, computerRatio_1.default)({
        clientRegistry: game.clients,
        gameDifficultyRegistry: game.difficulty,
        playerRegistry: game.players,
        ruleRegistry: game.rules,
        turn: game.turn,
        year: game.year,
    });
    game.rules.register(new FaithPrice_1.default('religion-civ1:faith-price/difficulty', new Effect_1.default((_, player) => ratio(player) / 10)));
};
exports.registerFaithPrice = registerFaithPrice;
exports.default = exports.registerFaithPrice;
//# sourceMappingURL=registerFaithPrice.js.map