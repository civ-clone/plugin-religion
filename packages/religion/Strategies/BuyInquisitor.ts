import BeforeTurn from '@civ-clone/core-strategy-ai-client/PlayerActions/BeforeTurn';
import FaithPurchase from '@civ-clone/core-religion/FaithPurchase';
import { INQUISITORS_AT_ONCE } from '../numbers';
import FoundedReligion from '@civ-clone/core-religion/FoundedReligion';
import Inquisitor from '../Inquisitor';
import { LandMassRegistry } from '@civ-clone/core-world/LandMassRegistry';
import Player from '@civ-clone/core-player/Player';
import PlayerAction from '@civ-clone/core-player/PlayerAction';
import ReligionState from '../lib/state';
import { RuleRegistry } from '@civ-clone/core-rule/RuleRegistry';
import Strategy from '@civ-clone/core-strategy/Strategy';
import Tile from '@civ-clone/core-world/Tile';

/**
 * A computer player who founded a religion buys an Inquisitor of it with faith: one for each of their cities worth
 *  removing other religions from (`ReligionState#worthCleansing`), and one to guard their holy city once another religion's
 *  Missionary or Great Prophet has spread it in any of their cities, up to INQUISITORS_AT_ONCE. In a city on the same
 *  land as the one it's for, unless one they have there already goes to it.
 *
 * None while they hold another religion's holy city that a Great Prophet of theirs could walk to and end: it presses its
 *  religion on their cities near it five times as hard, each soon worth an Inquisitor again, and they would never have
 *  the faith for the Prophet.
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

  // Whether `player` saves for the Great Prophet that ends a holy city they've taken: one on the land it's born on.
  #saving(player: Player, religion: FoundedReligion): boolean {
    const born = this._state.prophetsCity(player, religion),
      land = born === null ? null : this._landMasses.getByTile(born.tile());

    return (
      land !== null &&
      this._state
        .extinguishable(player)
        .some((city) => this._landMasses.getByTile(city.tile()) === land)
    );
  }

  #purchase(player: Player): FaithPurchase | null {
    const religion = this._state.religionOf(player);

    if (
      religion === null ||
      !this._state.enhancements().isEnhanced(religion) ||
      this._state.store(player).value() <
        this._state.inquisitorFaithCost(player, religion) ||
      this.#saving(player, religion)
    ) {
      return null;
    }

    const cities = this._state.cities(player),
      holyCity = this._state.holyCityOf(religion),
      landOf = (tile: Tile) => this._landMasses.getByTile(tile),
      // Those of theirs that would go (`UseInquisitor`), each to one of the cities on its own land.
      idle = this._state
        .inquisitors()
        .filter(
          (unit) =>
            unit.player() === player &&
            this._state.religionOfUnit(unit) === religion
        ),
      wanted = [
        ...cities.filter((city) => this._state.worthCleansing(city, religion)),
        ...cities.filter(
          (city) =>
            city === holyCity &&
            !this._state.worthCleansing(city, religion) &&
            cities.some((own) => this._state.preachedTo(own, religion))
        ),
      ],
      without = wanted.filter((city) => {
        const land = landOf(city.tile()),
          goes = idle.findIndex(
            (unit) => land !== null && landOf(unit.tile()) === land
          );

        if (goes !== -1) {
          idle.splice(goes, 1);
        }

        return goes === -1;
      });

    // As many as they may have at once already have somewhere to go.
    if (wanted.length - without.length >= INQUISITORS_AT_ONCE) {
      return null;
    }

    for (const city of without) {
      const land = landOf(city.tile()),
        [purchase] = this._state
          .purchases(player)
          .filter(
            (purchase) =>
              purchase.item() === Inquisitor &&
              this._state.majority(purchase.city()) === religion &&
              land !== null &&
              landOf(purchase.city().tile()) === land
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
