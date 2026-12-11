import { BeliefKind, BeliefType } from './Belief';
import FoundingOffer from './FoundingOffer';
import MandatoryPlayerAction from '@civ-clone/core-player/MandatoryPlayerAction';
import OfferId from './OfferId';
import Player from '@civ-clone/core-player/Player';
import { ReligionType } from './Religion';
/**
 * The first time a player can found a religion, a question they must answer before their turn ends: found one (`choose`,
 *  with one of the offered religions and one of the offered beliefs of each kind, or none where none are), or not now (`decline`), after which it stands as a
 *  `FoundReligion` they can take later. What founding costs and does, and what declining keeps, are the rules
 *  package's, handed in as `found` and `decline`.
 *
 * Its value is the offer's id (`OfferId`), as a `FoundReligion`'s is, and `offer` that id too, which a client sends
 *  back to answer it. The offer itself is `offered()`.
 */
export declare class ReligionOffered extends MandatoryPlayerAction<OfferId> {
  static readonly transient: string[];
  private _offer;
  private _decline;
  private _found;
  constructor(
    player: Player,
    offer: FoundingOffer,
    found: (
      player: Player,
      religion: ReligionType,
      beliefs: BeliefType[]
    ) => boolean,
    decline: (player: Player) => void
  );
  beliefs(): BeliefType[];
  /**
   * Founds `religion`, one of those offered, with `beliefs`, one of each kind offered (`picks`), or with none where none
   *  are: whether it was founded. A single belief, or null, is taken as a list of it, or of none, as a choice was made
   *  before beliefs had kinds. With no religion named, the first offered.
   */
  choose(
    beliefs: BeliefType | BeliefType[] | null,
    religion?: ReligionType
  ): boolean;
  /** The founder beliefs offered, as a key of their own, for a client to show apart. */
  founderBeliefs(): BeliefType[];
  /** The follower beliefs offered, as a key of their own. */
  followerBeliefs(): BeliefType[];
  /** The kinds of belief chosen, one of each. */
  picks(): (BeliefKind | null)[];
  cost(): number;
  /** Not now: the question is answered, and the offer stands for later. */
  decline(): void;
  /** The offer's id, as a key of its own: see `FoundReligion#offer`. */
  offer(): string;
  /**
   * The first religion offered.
   *
   * @deprecated The player chooses among every religion offered: see `religions`.
   */
  religion(): ReligionType;
  /**
   * The religions the player may choose from, as a key of its own, as `offer` is: the page can't follow the value to an
   *  offer made since it was last sent the whole player.
   */
  religions(): ReligionType[];
  /** The offer it stands for, which stays in the game: its value is only the offer's id (`OfferId`). */
  offered(): FoundingOffer;
}
export default ReligionOffered;
