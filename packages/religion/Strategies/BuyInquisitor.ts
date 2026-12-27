import BeforeTurn from '@civ-clone/core-strategy-ai-client/PlayerActions/BeforeTurn';
import FaithPurchase from '@civ-clone/core-religion/FaithPurchase';
import { INQUISITORS_AT_ONCE } from '../numbers';
import Inquisitor from '../Inquisitor';
import { LandMassRegistry } from '@civ-clone/core-world/LandMassRegistry';
import Player from '@civ-clone/core-player/Player';
import PlayerAction from '@civ-clone/core-player/PlayerAction';
import ReligionState from '../lib/state';
import { RuleRegistry } from '@civ-clone/core-rule/RuleRegistry';
import Strategy from '@civ-clone/core-strategy/Strategy';

/**
 * A computer player who founded a religion buys an Inquisitor of it with faith: one for each of their cities worth
 *  removing other religions from (`ReligionState#heretical`), and one to guard their holy city once another religion's
 *  Missionary or Great Prophet has spread it in any of their cities, up to INQUISITORS_AT_ONCE. In a city on the same
 *  land as the one it's for.
 */
export class BuyInquisitor extends Strategy {
  private _landMasses: LandMassRegistry;
  private _state: ReligionState;

  constructor(
    ruleRegistry: RuleRegistry,
    landMasses: LandMassRegistry,
    state: ReligionState
  ) {
    super(ruleRegistry);

    this._landMasses = landMasses;
    this._state = state;
  }

  #purchase(player: Player): FaithPurchase | null {
    const religion = this._state.religionOf(player);

    if (
      religion === null ||
      !this._state.enhancements().isEnhanced(religion) ||
      this._state.store(player).value() <
        this._state.inquisitorFaithCost(player, religion)
    ) {
      return null;
    }

    const cities = this._state.cities(player),
      holyCity = this._state.holyCityOf(religion),
      living = this._state
        .inquisitors()
        .filter((unit) => unit.player() === player).length,
      wanted = [
        ...cities.filter((city) => this._state.heretical(city, religion)),
        ...cities.filter(
          (city) =>
            city === holyCity &&
            !this._state.heretical(city, religion) &&
            cities.some((own) => this._state.preachedTo(own, religion))
        ),
      ].slice(0, INQUISITORS_AT_ONCE);

    // Those they have go to the first of them.
    for (const city of wanted.slice(living)) {
      const land = this._landMasses.getByTile(city.tile()),
        [purchase] = this._state
          .purchases(player)
          .filter(
            (purchase) =>
              purchase.item() === Inquisitor &&
              this._state.majority(purchase.city()) === religion &&
              land !== null &&
              this._landMasses.getByTile(purchase.city().tile()) === land
          )
          .sort(
            (a, b) =>
              a.city().tile().distanceFrom(city.tile()) -
              b.city().tile().distanceFrom(city.tile())
          );

      if (purchase !== undefined) {
        return purchase;
      }
    }

    return null;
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

export default BuyInquisitor;
