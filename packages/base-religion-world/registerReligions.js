'use strict';
var __createBinding =
  (this && this.__createBinding) ||
  (Object.create
    ? function (o, m, k, k2) {
        if (k2 === undefined) k2 = k;
        var desc = Object.getOwnPropertyDescriptor(m, k);
        if (
          !desc ||
          ('get' in desc ? !m.__esModule : desc.writable || desc.configurable)
        ) {
          desc = {
            enumerable: true,
            get: function () {
              return m[k];
            },
          };
        }
        Object.defineProperty(o, k2, desc);
      }
    : function (o, m, k, k2) {
        if (k2 === undefined) k2 = k;
        o[k2] = m[k];
      });
var __setModuleDefault =
  (this && this.__setModuleDefault) ||
  (Object.create
    ? function (o, v) {
        Object.defineProperty(o, 'default', { enumerable: true, value: v });
      }
    : function (o, v) {
        o['default'] = v;
      });
var __importStar =
  (this && this.__importStar) ||
  (function () {
    var ownKeys = function (o) {
      ownKeys =
        Object.getOwnPropertyNames ||
        function (o) {
          var ar = [];
          for (var k in o)
            if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
          return ar;
        };
      return ownKeys(o);
    };
    return function (mod) {
      if (mod && mod.__esModule) return mod;
      var result = {};
      if (mod != null)
        for (var k = ownKeys(mod), i = 0; i < k.length; i++)
          if (k[i] !== 'default') __createBinding(result, mod, k[i]);
      __setModuleDefault(result, mod);
      return result;
    };
  })();
var __importDefault =
  (this && this.__importDefault) ||
  function (mod) {
    return mod && mod.__esModule ? mod : { default: mod };
  };
Object.defineProperty(exports, '__esModule', { value: true });
exports.register = void 0;
const Religions = __importStar(require('./Religions'));
const CityMajority_1 = __importDefault(
  require('@civ-clone/core-religion/CityMajority')
);
const CityPressure_1 = __importDefault(
  require('@civ-clone/core-religion/CityPressure')
);
const FoundedReligion_1 = __importDefault(
  require('@civ-clone/core-religion/FoundedReligion')
);
const defaultGame_1 = require('@civ-clone/core-game/defaultGame');
const ReligionRegistry_1 = require('@civ-clone/core-religion/ReligionRegistry');
/**
 * The religions, in the order they're offered, in `game`: as classes a save can name, and as the game's religions;
 *  and the core's saved entities, which a save names too.
 */
const register = (game) => {
  const all = Object.values(Religions);
  game.classes.register(
    ...all,
    FoundedReligion_1.default,
    CityPressure_1.default,
    CityMajority_1.default
  );
  game.extension(ReligionRegistry_1.religions).register(...all);
};
exports.register = register;
// The plugin loader imports each package for this side effect.
(0, exports.register)(defaultGame_1.defaultGame);
exports.default = exports.register;
//# sourceMappingURL=registerReligions.js.map
