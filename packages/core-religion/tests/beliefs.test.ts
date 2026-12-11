import Pantheon, { PantheonRegistry } from '../Pantheon';
import Belief, { BeliefType } from '../Belief';
import FoundReligion from '../FoundReligion';
import FoundedReligion, { FoundedReligionRegistry } from '../FoundedReligion';
import FoundingOffer from '../FoundingOffer';
import HeldBelief, { HeldBeliefRegistry } from '../HeldBelief';
import City from '@civ-clone/core-city/City';
import Religion, { ReligionType } from '../Religion';
import PantheonOffer from '../PantheonOffer';
import Player from '@civ-clone/core-player/Player';
import { expect } from 'chai';

class First extends Belief {}
class Second extends Belief {}
class FirstReligion extends Religion {}
class SecondReligion extends Religion {}
class ThirdReligion extends Religion {}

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

describe('HeldBelief', (): void => {
  it('should say which beliefs a religion holds, and whether any religion holds one', (): void => {
    const founded = new FoundedReligionRegistry(),
      first = new FoundedReligion(FirstReligion, one, {} as City, 1, founded),
      held = new HeldBeliefRegistry();

    held.register(new HeldBelief(first, First, held));

    expect(held.byReligion(first)).to.eql([First]);
    expect(held.isHeld(First)).to.equal(true);
    expect(held.isHeld(Second)).to.equal(false);
    expect(held.holds(first, First)).to.equal(true);
    expect(held.holds(null, First)).to.equal(false);
  });
});

describe('FoundReligion', (): void => {
  it('should found only with an offered belief, and with one where any are offered', (): void => {
    const found: (BeliefType | null)[] = [],
      action = new FoundReligion(
        one,
        new FoundingOffer(FirstReligion, 200, [First]),
        (player, religion, belief) => {
          found.push(belief);

          return true;
        }
      );

    expect(action.choose(Second)).to.equal(false);
    expect(action.choose(null)).to.equal(false);
    expect(action.choose(First)).to.equal(true);
    expect(found).to.eql([First]);
  });

  it('should found the religion chosen, only one offered, and the first where none is named', (): void => {
    const found: ReligionType[] = [],
      action = new FoundReligion(
        one,
        new FoundingOffer([FirstReligion, SecondReligion], 200, [First]),
        (player, religion) => {
          found.push(religion);

          return true;
        }
      );

    expect(action.religions()).to.eql([FirstReligion, SecondReligion]);
    expect(action.value().religionNamed('SecondReligion')).to.equal(
      SecondReligion
    );
    expect(action.value().religionNamed('ThirdReligion')).to.equal(null);
    expect(action.choose(First, ThirdReligion)).to.equal(false);
    expect(action.choose(Second, SecondReligion)).to.equal(false);
    expect(action.choose(First, SecondReligion)).to.equal(true);
    expect(action.choose(First)).to.equal(true);
    expect(found).to.eql([SecondReligion, FirstReligion]);
  });

  it('should found with no belief where none is offered', (): void => {
    const found: (BeliefType | null)[] = [],
      action = new FoundReligion(
        one,
        new FoundingOffer(FirstReligion, 200),
        (player, religion, belief) => {
          found.push(belief);

          return true;
        }
      );

    expect(action.choose(First)).to.equal(false);
    action.perform();
    expect(found).to.eql([null]);
  });
});
