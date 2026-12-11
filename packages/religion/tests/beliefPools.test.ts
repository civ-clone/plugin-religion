import * as PantheonBeliefs from '@civ-clone/base-pantheon-beliefs/Beliefs';
import * as ReligionBeliefs from '@civ-clone/base-religion-beliefs/Beliefs';
import * as Religions from '@civ-clone/base-religion-world/Religions';
import { BeliefKind, kindOf } from '@civ-clone/core-religion/Belief';
import { expect } from 'chai';
import { maxReligions } from '../numbers';

// The most players a game has.
const MOST_PLAYERS = 26;

// The beliefs the plugin ships of `kind`.
const shipped = (kind: BeliefKind): number =>
  Object.values(ReligionBeliefs).filter((belief) => kindOf(belief) === kind)
    .length;

describe('the beliefs the plugin ships', (): void => {
  // As many religions as the largest game can found: no more than there are to found.
  const religions = Math.min(
    maxReligions(MOST_PLAYERS),
    Object.values(Religions).length
  );

  it('should have a pantheon belief for each player of the largest game, as no two hold one', (): void => {
    expect(Object.values(PantheonBeliefs).length).to.be.at.least(MOST_PLAYERS);
  });

  it('should have a founder and an enhancer belief for each religion of the largest game, as no two hold one', (): void => {
    expect(shipped('founder')).to.be.at.least(religions);
    expect(shipped('enhancer')).to.be.at.least(religions);
  });

  it('should have two follower beliefs for each religion of the largest game, as no two hold one', (): void => {
    expect(shipped('follower')).to.be.at.least(religions * 2);
  });
});
