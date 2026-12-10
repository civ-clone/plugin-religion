import Pantheon, { PantheonRegistry } from '../Pantheon';
import Belief from '../Belief';
import PantheonOffer from '../PantheonOffer';
import Player from '@civ-clone/core-player/Player';
import { expect } from 'chai';

class First extends Belief {}
class Second extends Belief {}

// Only what the registry reads of a player: its identity.
const one = {} as Player,
  another = {} as Player;

describe('Pantheon', (): void => {
  it('should find a player’s pantheon and its belief, and none for a player without', (): void => {
    const registry = new PantheonRegistry(),
      pantheon = new Pantheon(one, First, 3, registry);

    registry.register(pantheon);

    expect(registry.byPlayer(one)).to.equal(pantheon);
    expect(registry.beliefOf(one)).to.equal(First);
    expect(registry.byPlayer(another)).to.equal(null);
    expect(registry.beliefOf(another)).to.equal(null);
  });

  it('should find the pantheons holding a belief', (): void => {
    const registry = new PantheonRegistry();

    registry.register(
      new Pantheon(one, First, 3, registry),
      new Pantheon(another, First, 4, registry)
    );

    expect(registry.byBelief(First)).to.have.length(2);
    expect(registry.byBelief(Second)).to.eql([]);
  });
});

describe('PantheonOffer', (): void => {
  it('should name only an offered belief', (): void => {
    const offer = new PantheonOffer([First], 10);

    expect(offer.named('First')).to.equal(First);
    expect(offer.named('Second')).to.equal(null);
    expect(offer.cost()).to.equal(10);
  });

  it('should keep its beliefs from being changed through what it gives', (): void => {
    const beliefs = [First],
      offer = new PantheonOffer(beliefs, 10);

    beliefs.push(Second);
    offer.beliefs().push(Second);

    expect(offer.beliefs()).to.eql([First]);
  });
});
