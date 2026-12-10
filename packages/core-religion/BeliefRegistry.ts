import { BeliefType } from './Belief';
import { defineExtension } from '@civ-clone/core-game/Extension';

/** Beliefs a game offers, in the order they're offered. A package of beliefs registers its own. */
export class BeliefRegistry {
  private _beliefs: BeliefType[] = [];

  entries(): BeliefType[] {
    return [...this._beliefs];
  }

  register(...beliefs: BeliefType[]): void {
    beliefs
      .filter((belief) => !this._beliefs.includes(belief))
      .forEach((belief) => this._beliefs.push(belief));
  }
}

/** The beliefs a pantheon can be founded on: classes, which a save names (`Pantheon#belief`). */
export const pantheonBeliefs = defineExtension(
  'core-religion:pantheon-beliefs',
  {
    create: () => new BeliefRegistry(),
    disposition: 'classes',
  }
);

/**
 * The beliefs a religion can be founded with, held by one religion each: classes, which a save names
 *  (`HeldBelief#belief`).
 */
export const religionBeliefs = defineExtension(
  'core-religion:religion-beliefs',
  {
    create: () => new BeliefRegistry(),
    disposition: 'classes',
  }
);

export default BeliefRegistry;
