import BeforeTurn from '@civ-clone/core-strategy-ai-client/PlayerActions/BeforeTurn';
import FoundReligion from '@civ-clone/core-religion/FoundReligion';
import PlayerAction from '@civ-clone/core-player/PlayerAction';
import Strategy from '@civ-clone/core-strategy/Strategy';

const offerFor = (action: PlayerAction): FoundReligion | null =>
  (action
    .player()
    .actions()
    .find((candidate) => candidate instanceof FoundReligion) as
    | FoundReligion
    | undefined) ?? null;

/**
 * A computer player founds a religion as soon as they can. Founding is a standing offer, which a computer player isn't
 *  asked about, so this looks for it before each turn.
 */
export class FoundReligionNow extends Strategy {
  handles(action: PlayerAction): boolean {
    return action instanceof BeforeTurn && offerFor(action) !== null;
  }

  attempt(action: PlayerAction): boolean {
    const offer = action instanceof BeforeTurn ? offerFor(action) : null;

    if (offer === null) {
      return false;
    }

    offer.perform();

    return true;
  }
}

export default FoundReligionNow;
