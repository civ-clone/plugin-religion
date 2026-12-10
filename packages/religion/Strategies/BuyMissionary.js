'use strict';
var __classPrivateFieldGet =
  (this && this.__classPrivateFieldGet) ||
  function (receiver, state, kind, f) {
    if (kind === 'a' && !f)
      throw new TypeError('Private accessor was defined without a getter');
    if (
      typeof state === 'function'
        ? receiver !== state || !f
        : !state.has(receiver)
    )
      throw new TypeError(
        'Cannot read private member from an object whose class did not declare it'
      );
    return kind === 'm'
      ? f
      : kind === 'a'
      ? f.call(receiver)
      : f
      ? f.value
      : state.get(receiver);
  };
var __importDefault =
  (this && this.__importDefault) ||
  function (mod) {
    return mod && mod.__esModule ? mod : { default: mod };
  };
var _BuyMissionary_instances, _BuyMissionary_purchase;
Object.defineProperty(exports, '__esModule', { value: true });
exports.BuyMissionary = void 0;
const BeforeTurn_1 = __importDefault(
  require('@civ-clone/core-strategy-ai-client/PlayerActions/BeforeTurn')
);
const BuildMissionary_1 = require('./BuildMissionary');
const Missionary_1 = __importDefault(require('../Missionary'));
const Strategy_1 = __importDefault(
  require('@civ-clone/core-strategy/Strategy')
);
const targets_1 = require('../lib/targets');
/**
 * A computer player buys a Missionary with faith, as they'd build one: while they have fewer than they keep, counting
 *  those being built, in a city with a city on its land for it to go to. Buying is a standing offer, which a computer
 *  player isn't asked about, so this looks for it before each turn, in the religion's own state, as founding does.
 */
class BuyMissionary extends Strategy_1.default {
  constructor(ruleRegistry, cities, landMasses, cityBuilds, units, state) {
    super(ruleRegistry);
    _BuyMissionary_instances.add(this);
    this._cities = cities;
    this._cityBuilds = cityBuilds;
    this._landMasses = landMasses;
    this._state = state;
    this._units = units;
  }
  handles(action) {
    return (
      action instanceof BeforeTurn_1.default &&
      __classPrivateFieldGet(
        this,
        _BuyMissionary_instances,
        'm',
        _BuyMissionary_purchase
      ).call(this, action.player()) !== null
    );
  }
  attempt(action) {
    if (!(action instanceof BeforeTurn_1.default)) {
      return false;
    }
    const purchase = __classPrivateFieldGet(
      this,
      _BuyMissionary_instances,
      'm',
      _BuyMissionary_purchase
    ).call(this, action.player());
    return (
      purchase !== null && this._state.buy(action.player(), purchase) !== null
    );
  }
}
exports.BuyMissionary = BuyMissionary;
(_BuyMissionary_instances = new WeakSet()),
  (_BuyMissionary_purchase = function _BuyMissionary_purchase(player) {
    var _a;
    const religion = this._state.founded().byFounder(player);
    if (
      religion === null ||
      this._units
        .getByPlayer(player)
        .filter(
          (unit) => unit instanceof Missionary_1.default && !unit.destroyed()
        ).length +
        this._state.cities(player).filter((city) => {
          var _a;
          return (
            ((_a = this._cityBuilds.getByCity(city).building()) === null ||
            _a === void 0
              ? void 0
              : _a.item()) === Missionary_1.default
          );
        }).length >=
        BuildMissionary_1.MISSIONARIES_AT_ONCE
    ) {
      return null;
    }
    return (_a = this._state
      .purchases(player)
      .find(
        (purchase) =>
          purchase.item() === Missionary_1.default &&
          (0, targets_1.missionaryTargets)(
            purchase.city().tile(),
            religion,
            this._cities,
            this._landMasses,
            this._state
          ).length > 0
      )) !== null && _a !== void 0
      ? _a
      : null;
  });
exports.default = BuyMissionary;
//# sourceMappingURL=BuyMissionary.js.map
