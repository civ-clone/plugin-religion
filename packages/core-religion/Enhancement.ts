import { DataObject } from '@civ-clone/core-data-object/DataObject';
import { EntityRegistry } from '@civ-clone/core-registry/EntityRegistry';
import FoundedReligion from './FoundedReligion';
import { defineExtension } from '@civ-clone/core-game/Extension';

/**
 * A founded religion enhanced, and on which turn: the beliefs it was enhanced with are held as any other
 *  (`HeldBelief`). Kept beside the religion, not on it, so that a save made before religions were enhanced loads as it
 *  was, with none enhanced.
 */
export class Enhancement extends DataObject {
  static readonly transient = ['_enhancementRegistry'];

  private _enhancementRegistry: EnhancementRegistry;
  private _religion: FoundedReligion;
  private _turn: number;

  constructor(
    religion: FoundedReligion,
    turn: number,
    registry: EnhancementRegistry
  ) {
    super();

    this._religion = religion;
    this._turn = turn;
    this._enhancementRegistry = registry;

    this.addKey('religion', 'turn');
  }

  registry(): EnhancementRegistry {
    return this._enhancementRegistry;
  }

  religion(): FoundedReligion {
    return this._religion;
  }

  turn(): number {
    return this._turn;
  }
}

export class EnhancementRegistry extends EntityRegistry<Enhancement> {
  constructor() {
    super(Enhancement);
  }

  /** `religion`'s enhancement, if it has been enhanced. */
  byReligion(religion: FoundedReligion): Enhancement | null {
    return (
      this.entries().find(
        (enhancement) => enhancement.religion() === religion
      ) ?? null
    );
  }

  /** Whether `religion` has been enhanced: false for no religion. */
  isEnhanced(religion: FoundedReligion | null): boolean {
    return religion !== null && this.byReligion(religion) !== null;
  }
}

/** The religions enhanced in a game, saved with it. */
export const enhancements = defineExtension('core-religion:enhancements', {
  create: () => new EnhancementRegistry(),
  disposition: 'state',
  collaborator: '_enhancementRegistry',
});

export default Enhancement;
