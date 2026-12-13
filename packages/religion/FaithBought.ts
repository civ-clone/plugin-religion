import CityImprovement from '@civ-clone/core-city-improvement/CityImprovement';
import { DataObject } from '@civ-clone/core-data-object/DataObject';
import { EntityRegistry } from '@civ-clone/core-registry/EntityRegistry';
import { defineExtension } from '@civ-clone/core-game/Extension';

/**
 * That `improvement` was bought with faith: it sells for nothing, so faith can't be turned into gold. Saved with the
 *  game, and forgotten once the improvement is destroyed, sold or not.
 */
export class FaithBought extends DataObject {
  static readonly transient = ['_faithBoughtRegistry'];

  private _faithBoughtRegistry: FaithBoughtRegistry;
  private _improvement: CityImprovement;

  constructor(improvement: CityImprovement, registry: FaithBoughtRegistry) {
    super();

    this._faithBoughtRegistry = registry;
    this._improvement = improvement;

    this.addKey('improvement');
  }

  improvement(): CityImprovement {
    return this._improvement;
  }

  registry(): FaithBoughtRegistry {
    return this._faithBoughtRegistry;
  }
}

export class FaithBoughtRegistry extends EntityRegistry<FaithBought> {
  // The record of each improvement: an improvement's never changes.
  private _byImprovement = this.index((bought) => bought.improvement());

  constructor() {
    super(FaithBought);
  }

  /** Records that `improvement` was bought with faith. */
  add(improvement: CityImprovement): void {
    if (!this.has(improvement)) {
      this.register(new FaithBought(improvement, this));
    }
  }

  /** Forgets `improvement`, destroyed. */
  forget(improvement: CityImprovement): void {
    this.unregister(...this._byImprovement.get(improvement));
  }

  /** Whether `improvement` was bought with faith. */
  has(improvement: CityImprovement): boolean {
    return this._byImprovement.get(improvement).length > 0;
  }
}

export const faithBought = defineExtension('religion:faith-bought', {
  create: () => new FaithBoughtRegistry(),
  disposition: 'state',
  collaborator: '_faithBoughtRegistry',
});

export default FaithBought;
