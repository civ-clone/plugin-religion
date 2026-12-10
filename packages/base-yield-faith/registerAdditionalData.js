'use strict';
var __importDefault =
  (this && this.__importDefault) ||
  function (mod) {
    return mod && mod.__esModule ? mod : { default: mod };
  };
Object.defineProperty(exports, '__esModule', { value: true });
exports.register = exports.getAdditionalData = void 0;
const AdditionalDataRegistry_1 = require('@civ-clone/core-data-object/AdditionalDataRegistry');
const AdditionalData_1 = __importDefault(
  require('@civ-clone/core-data-object/AdditionalData')
);
const Player_1 = __importDefault(require('@civ-clone/core-player/Player'));
const defaultGame_1 = require('@civ-clone/core-game/defaultGame');
const FaithStore_1 = require('./FaithStore');
/**
 * Each player's faith, as their data says it, for a client to show: how much faith they have, as `faith`. As the
 *  engine's own packages give their players' treasuries and governments.
 */
const getAdditionalData = (game = defaultGame_1.defaultGame) => [
  new AdditionalData_1.default(Player_1.default, 'faith', (player) =>
    game.extension(FaithStore_1.faithStores).forPlayer(player).value()
  ),
];
exports.getAdditionalData = getAdditionalData;
const register = (
  game = defaultGame_1.defaultGame,
  additionalDataRegistry = AdditionalDataRegistry_1.instance
) => additionalDataRegistry.register(...(0, exports.getAdditionalData)(game));
exports.register = register;
// The plugin loader imports each package for this side effect.
(0, exports.register)();
exports.default = exports.register;
//# sourceMappingURL=registerAdditionalData.js.map
