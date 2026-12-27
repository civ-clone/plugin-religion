import GoodyHut from '@civ-clone/core-goody-hut/GoodyHut';
import GoodyHutAction from '@civ-clone/core-goody-hut/Action';
import ReligionState from './lib/state';
import Unit from '@civ-clone/core-unit/Unit';

/**
 * A hut's faith: as much as the world's next pantheon is listed at (`ReligionState#listedPantheonCost`), until the unit's player has
 *  founded a religion. Its notice is keyed by its class's name (`GoodyHut.action-performed.FaithGoodyHut`), and it is
 *  tagged as the base goody huts' outcomes are, `FaithGoodyHut` apart from base-yield-faith's yield, `Faith`.
 */
export class FaithGoodyHut extends GoodyHutAction {
  static readonly type: string = 'FaithGoodyHut';

  static readonly transient = ['_state'];
  private _amount: number;
  private _state: ReligionState;

  constructor(
    goodyHut: GoodyHut,
    unit: Unit,
    state: ReligionState,
    amount: number
  ) {
    super(goodyHut, unit);

    this._amount = amount;
    this._state = state;
  }

  amount(): number {
    return this._amount;
  }

  perform(): void {
    this._state.store(this.unit().player()).add(this._amount);
  }
}

/** A hut's faith once the unit's player has founded a religion, with rumours of a great prophet. */
export class ProphetRumoursGoodyHut extends FaithGoodyHut {
  static readonly type: string = 'ProphetRumoursGoodyHut';
}

export default FaithGoodyHut;
