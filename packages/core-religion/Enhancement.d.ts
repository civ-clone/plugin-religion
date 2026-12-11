import { DataObject } from '@civ-clone/core-data-object/DataObject';
import { EntityRegistry } from '@civ-clone/core-registry/EntityRegistry';
import FoundedReligion from './FoundedReligion';
/**
 * A founded religion enhanced, and on which turn: the beliefs it was enhanced with are held as any other
 *  (`HeldBelief`). Kept beside the religion, not on it, so that a save made before religions were enhanced loads as it
 *  was, with none enhanced.
 */
export declare class Enhancement extends DataObject {
  static readonly transient: string[];
  private _enhancementRegistry;
  private _religion;
  private _turn;
  constructor(
    religion: FoundedReligion,
    turn: number,
    registry: EnhancementRegistry
  );
  registry(): EnhancementRegistry;
  religion(): FoundedReligion;
  turn(): number;
}
export declare class EnhancementRegistry extends EntityRegistry<Enhancement> {
  constructor();
  /** `religion`'s enhancement, if it has been enhanced. */
  byReligion(religion: FoundedReligion): Enhancement | null;
  /** Whether `religion` has been enhanced: false for no religion. */
  isEnhanced(religion: FoundedReligion | null): boolean;
}
/** The religions enhanced in a game, saved with it. */
export declare const enhancements: import('@civ-clone/core-game/Extension').Extension<EnhancementRegistry>;
export default Enhancement;
