import BeforeTurn from '@civ-clone/core-strategy-ai-client/PlayerActions/BeforeTurn';
import FaithPurchase from '@civ-clone/core-religion/FaithPurchase';
import Player from '@civ-clone/core-player/Player';
import { CityBuildRegistry } from '@civ-clone/core-city-build/CityBuildRegistry';
import { CityRegistry } from '@civ-clone/core-city/CityRegistry';
import { LandMassRegistry } from '@civ-clone/core-world/LandMassRegistry';
import { MISSIONARIES_AT_ONCE } from './BuildMissionary';
import GreatProphet from '../GreatProphet';
import Missionary from '../Missionary';
import PlayerAction from '@civ-clone/core-player/PlayerAction';
import ReligionState from '../lib/state';
import { RuleRegistry } from '@civ-clone/core-rule/RuleRegistry';
import Strategy from '@civ-clone/core-strategy/Strategy';
import { UnitRegistry } from '@civ-clone/core-unit/UnitRegistry';
import { missionaryTargets } from '../lib/targets';

/**
 * A computer player buys a Missionary with faith, as they'd build one: while they have fewer than they keep, counting
 *  those being built, in a city with a city on its land for it to go to. Buying is a standing offer, which a computer
 *  player isn't asked about, so this looks for it before each turn, in the religion's own state, as founding does.
 */
export class BuyMissionary extends Strategy {
  private _cities: CityRegistry;
  private _cityBuilds: CityBuildRegistry;
  private _landMasses: LandMassRegistry;
  private _state: ReligionState;
  private _units: UnitRegistry;

  constructor(
    ruleRegistry: RuleRegistry,
    cities: CityRegistry,
    landMasses: LandMassRegistry,
    cityBuilds: CityBuildRegistry,
    units: UnitRegistry,
    state: ReligionState
  ) {
    super(ruleRegistry);

    this._cities = cities;
    this._cityBuilds = cityBuilds;
    this._landMasses = landMasses;
    this._state = state;
    this._units = units;
  }

  // The Missionary the player would buy now, if any: the cheap checks first, where it could go last.
  #purchase(player: Player): FaithPurchase | null {
    const religion = this._state.founded().byFounder(player);

    if (
      religion === null ||
      this._units.getByPlayer(player).filter(
        // A Great Prophet comes besides them.
        (unit): boolean =>
          unit instanceof Missionary &&
          !(unit instanceof GreatProphet) &&
          !unit.destroyed()
      ).length +
        this._state
          .cities(player)
          .filter(
            (city): boolean =>
              this._cityBuilds.getByCity(city).building()?.item() === Missionary
          ).length >=
        MISSIONARIES_AT_ONCE
    ) {
      return null;
    }

    return (
      this._state.purchases(player).find(
        (purchase): boolean =>
          purchase.item() === Missionary &&
          // One carries what its city follows: another's religion they leave to its founder.
          this._state.majority(purchase.city()) === religion &&
          missionaryTargets(
            purchase.city().tile(),
            religion,
            this._cities,
            this._landMasses,
            this._state,
            player
          ).length > 0
      ) ?? null
    );
  }

  handles(action: PlayerAction): boolean {
    return (
      action instanceof BeforeTurn && this.#purchase(action.player()) !== null
    );
  }

  attempt(action: PlayerAction): boolean {
    if (!(action instanceof BeforeTurn)) {
      return false;
    }

    const purchase = this.#purchase(action.player());

    return (
      purchase !== null && this._state.buy(action.player(), purchase) !== null
    );
  }
}

export default BuyMissionary;
