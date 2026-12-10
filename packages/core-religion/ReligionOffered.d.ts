import { BeliefType } from './Belief';
import FoundingOffer from './FoundingOffer';
import MandatoryPlayerAction from '@civ-clone/core-player/MandatoryPlayerAction';
import Player from '@civ-clone/core-player/Player';
import { ReligionType } from './Religion';
/**
 * The first time a player can found a religion, a question they must answer before their turn ends: found it (`choose`,
 *  with one of the offered beliefs, or none where none are), or not now (`decline`), after which it stands as a
 *  `FoundReligion` they can take later. What founding costs and does, and what declining keeps, are the rules
 *  package's, handed in as `found` and `decline`.
 *
 * Its value is the offer, as a `FoundReligion`'s is, and `offer` its id, which a client sends back to answer it.
 */
export declare class ReligionOffered extends MandatoryPlayerAction<FoundingOffer> {
  static readonly transient: string[];
  private _decline;
  private _found;
  constructor(
    player: Player,
    offer: FoundingOffer,
    found: (
      player: Player,
      religion: ReligionType,
      belief: BeliefType | null
    ) => boolean,
    decline: (player: Player) => void
  );
  beliefs(): BeliefType[];
  /**
   * Founds the religion with `belief`, if it's offered, or with none where none are: whether it was founded. Where
   *  beliefs are offered, one must be chosen.
   */
  choose(belief: BeliefType | null): boolean;
  cost(): number;
  /** Not now: the question is answered, and the offer stands for later. */
  decline(): void;
  /** The offer's id, as a key of its own: see `FoundReligion#offer`. */
  offer(): string;
  religion(): ReligionType;
}
export default ReligionOffered;
