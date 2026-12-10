import { BeliefType } from './Belief';
import { DataObject } from '@civ-clone/core-data-object/DataObject';
import { EntityRegistry } from '@civ-clone/core-registry/EntityRegistry';
import FoundedReligion from './FoundedReligion';
import { defineExtension } from '@civ-clone/core-game/Extension';

/**
 * A belief a founded religion holds, chosen when it was founded. Kept beside the religion, not on it, so that a save
 *  made before religions held beliefs loads as it was.
 */
export class HeldBelief extends DataObject {
  static readonly transient = ['_heldBeliefRegistry'];

  private _belief: BeliefType;
  private _heldBeliefRegistry: HeldBeliefRegistry;
  private _religion: FoundedReligion;

  constructor(
    religion: FoundedReligion,
    belief: BeliefType,
    registry: HeldBeliefRegistry
  ) {
    super();

    this._religion = religion;
    this._belief = belief;
    this._heldBeliefRegistry = registry;

    this.addKey('belief', 'religion');
  }

  belief(): BeliefType {
    return this._belief;
  }

  registry(): HeldBeliefRegistry {
    return this._heldBeliefRegistry;
  }

  religion(): FoundedReligion {
    return this._religion;
  }
}

export class HeldBeliefRegistry extends EntityRegistry<HeldBelief> {
  constructor() {
    super(HeldBelief);
  }

  /** The beliefs `religion` holds. */
  byReligion(religion: FoundedReligion): BeliefType[] {
    return this.entries()
      .filter((held) => held.religion() === religion)
      .map((held) => held.belief());
  }

  /** Whether any religion holds `belief`. */
  isHeld(belief: BeliefType): boolean {
    return this.entries().some((held) => held.belief() === belief);
  }

  /** Whether `religion` holds `belief`: false for no religion. */
  holds(religion: FoundedReligion | null, belief: BeliefType): boolean {
    return (
      religion !== null &&
      this.entries().some(
        (held) => held.religion() === religion && held.belief() === belief
      )
    );
  }
}

/** The beliefs each founded religion holds, saved with the game. */
export const heldBeliefs = defineExtension('core-religion:held-beliefs', {
  create: () => new HeldBeliefRegistry(),
  disposition: 'state',
  collaborator: '_heldBeliefRegistry',
});

export default HeldBelief;
