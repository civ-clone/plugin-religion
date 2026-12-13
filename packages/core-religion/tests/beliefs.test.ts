import Pantheon, { PantheonRegistry } from '../Pantheon';
import Belief, {
  BeliefType,
  EnhancerBelief,
  FollowerBelief,
  FounderBelief,
  kindOf,
} from '../Belief';
import Enhancement, { EnhancementRegistry } from '../Enhancement';
import EnhancementOffer from '../EnhancementOffer';
import ReligionEnhancementOffered from '../ReligionEnhancementOffered';
import Unit from '@civ-clone/core-unit/Unit';
import FoundReligion from '../FoundReligion';
import FoundedReligion, { FoundedReligionRegistry } from '../FoundedReligion';
import FoundingOffer from '../FoundingOffer';
import HeldBelief, { HeldBeliefRegistry } from '../HeldBelief';
import City from '@civ-clone/core-city/City';
import Religion, { ReligionType } from '../Religion';
import PantheonOffer from '../PantheonOffer';
import Player from '@civ-clone/core-player/Player';
import { DataObject } from '@civ-clone/core-data-object/DataObject';
import FoundPantheon from '../FoundPantheon';
import PantheonOffered from '../PantheonOffered';
import PlayerAction from '@civ-clone/core-player/PlayerAction';
import ReligionOffered from '../ReligionOffered';
import { expect } from 'chai';

class First extends Belief {}
class Second extends Belief {}
class Founder extends FounderBelief {}
class OtherFounder extends FounderBelief {}
class Follower extends FollowerBelief {}
class OtherFollower extends FollowerBelief {}
class ThirdFollower extends FollowerBelief {}
class Enhancer extends EnhancerBelief {}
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
    const found: BeliefType[][] = [],
      action = new FoundReligion(
        one,
        new FoundingOffer(FirstReligion, 200, [First]),
        (player, religion, beliefs) => {
          found.push(beliefs);

          return true;
        }
      );

    expect(action.choose(Second)).to.equal(false);
    expect(action.choose(null)).to.equal(false);
    expect(action.choose(First)).to.equal(true);
    expect(found).to.eql([[First]]);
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
    expect(action.offered().religionNamed('SecondReligion')).to.equal(
      SecondReligion
    );
    expect(action.offered().religionNamed('ThirdReligion')).to.equal(null);
    expect(action.choose(First, ThirdReligion)).to.equal(false);
    expect(action.choose(Second, SecondReligion)).to.equal(false);
    expect(action.choose(First, SecondReligion)).to.equal(true);
    expect(action.choose(First)).to.equal(true);
    expect(found).to.eql([SecondReligion, FirstReligion]);
  });

  it('should found with no belief where none is offered', (): void => {
    const found: BeliefType[][] = [],
      action = new FoundReligion(
        one,
        new FoundingOffer(FirstReligion, 200),
        (player, religion, beliefs) => {
          found.push(beliefs);

          return true;
        }
      );

    expect(action.choose(First)).to.equal(false);
    action.perform();
    expect(found).to.eql([[]]);
  });
});

describe('belief kinds', (): void => {
  it('should know each belief’s kind, and none for a belief of none', (): void => {
    expect(kindOf(Founder)).to.equal('founder');
    expect(kindOf(Follower)).to.equal('follower');
    expect(kindOf(Enhancer)).to.equal('enhancer');
    expect(kindOf(First)).to.equal(null);
  });
});

describe('FoundingOffer, by kind', (): void => {
  const offer = new FoundingOffer(FirstReligion, 200, [
    Follower,
    Founder,
    OtherFounder,
    OtherFollower,
  ]);

  it('should offer one of each kind it holds, founder first', (): void => {
    expect(offer.picks()).to.eql(['founder', 'follower']);
    expect(offer.founderBeliefs()).to.eql([Founder, OtherFounder]);
    expect(offer.followerBeliefs()).to.eql([Follower, OtherFollower]);
  });

  it('should accept only one belief of each kind, each offered', (): void => {
    expect(offer.accepts([Founder, Follower])).to.equal(true);
    expect(offer.accepts([Follower, OtherFounder])).to.equal(true);
    expect(offer.accepts([Founder])).to.equal(false);
    expect(offer.accepts([Founder, OtherFounder])).to.equal(false);
    expect(offer.accepts([Founder, Follower, OtherFollower])).to.equal(false);
    expect(offer.accepts([Founder, Follower, Follower])).to.equal(false);
    expect(offer.accepts([Founder, ThirdFollower])).to.equal(false);
  });

  it('should ask for no enhancer, which comes with enhancing, nor a belief of no kind beside kinds', (): void => {
    const mixed = new FoundingOffer(FirstReligion, 200, [
      Founder,
      Follower,
      Enhancer,
      First,
    ]);

    expect(mixed.picks()).to.eql(['founder', 'follower']);
    expect(mixed.accepts([Founder, Follower])).to.equal(true);
    expect(mixed.accepts([Founder, Follower, Enhancer])).to.equal(false);
    expect(new FoundingOffer(FirstReligion, 200, [First]).picks()).to.eql([
      null,
    ]);
  });

  it('should need a religion to found', (): void => {
    expect(() => new FoundingOffer([], 200, [Founder])).to.throw(TypeError);
    expect(
      new FoundingOffer([FirstReligion], 200, [Founder]).religions()
    ).to.eql([FirstReligion]);
  });

  it('should ask for none of a kind it has none of left', (): void => {
    const founderOnly = new FoundingOffer(FirstReligion, 200, [Founder]);

    expect(founderOnly.picks()).to.eql(['founder']);
    expect(founderOnly.accepts([Founder])).to.equal(true);
  });

  it('should found with a belief of each kind, through the action', (): void => {
    const found: BeliefType[][] = [],
      action = new FoundReligion(one, offer, (player, religion, beliefs) => {
        found.push(beliefs);

        return true;
      });

    expect(action.choose(Founder)).to.equal(false);
    expect(action.choose([Founder, Follower])).to.equal(true);
    expect(found).to.eql([[Founder, Follower]]);
    expect(action.picks()).to.eql(['founder', 'follower']);
  });
});

describe('Enhancement', (): void => {
  it('should say which religions are enhanced', (): void => {
    const founded = new FoundedReligionRegistry(),
      first = new FoundedReligion(FirstReligion, one, {} as City, 1, founded),
      second = new FoundedReligion(
        SecondReligion,
        another,
        {} as City,
        1,
        founded
      ),
      registry = new EnhancementRegistry(),
      enhancement = new Enhancement(first, 5, registry);

    registry.register(enhancement);

    expect(registry.byReligion(first)).to.equal(enhancement);
    expect(registry.isEnhanced(first)).to.equal(true);
    expect(registry.isEnhanced(second)).to.equal(false);
    expect(registry.isEnhanced(null)).to.equal(false);
  });
});

describe('ReligionEnhancementOffered', (): void => {
  const founded = new FoundedReligionRegistry(),
    religion = new FoundedReligion(FirstReligion, one, {} as City, 1, founded),
    unit = {} as Unit;

  it('should enhance with what fills its picks, and decline', (): void => {
    const enhanced: BeliefType[][] = [],
      declined: Player[] = [],
      offer = new EnhancementOffer(
        religion,
        unit,
        [Follower, OtherFollower, Enhancer],
        ['follower', 'enhancer']
      ),
      question = new ReligionEnhancementOffered(
        one,
        offer,
        (player, given, beliefs) => {
          expect(given).to.equal(offer);
          enhanced.push(beliefs);

          return true;
        },
        (player) => declined.push(player)
      );

    expect(question.followerBeliefs()).to.eql([Follower, OtherFollower]);
    expect(question.enhancerBeliefs()).to.eql([Enhancer]);
    expect(question.founderBeliefs()).to.eql([]);
    expect(question.choose([Follower])).to.equal(false);
    expect(question.choose([Follower, OtherFollower])).to.equal(false);
    expect(question.choose([Enhancer, OtherFollower])).to.equal(true);
    expect(enhanced).to.eql([[Enhancer, OtherFollower]]);
    expect(offer.named('Enhancer')).to.equal(Enhancer);
    expect(offer.unit()).to.equal(unit);

    question.decline();

    expect(declined).to.eql([one]);
  });

  it('should take two of a kind picked twice, and as many as are left of one short', (): void => {
    const twice = new EnhancementOffer(
        religion,
        unit,
        [Founder, Follower, OtherFollower, Enhancer],
        ['founder', 'follower', 'follower', 'enhancer']
      ),
      short = new EnhancementOffer(
        religion,
        unit,
        [Follower],
        ['follower', 'follower', 'enhancer']
      );

    expect(
      twice.accepts([Founder, Follower, OtherFollower, Enhancer])
    ).to.equal(true);
    expect(twice.accepts([Founder, Follower, Enhancer])).to.equal(false);
    expect(short.accepts([Follower])).to.equal(true);
    expect(short.accepts([])).to.equal(false);
    // Nothing left to choose: nothing fills it, so a unit isn't used up for nothing.
    expect(
      new EnhancementOffer(religion, unit, [], ['enhancer']).accepts([])
    ).to.equal(false);
  });
});

describe('what a client is sent of each question', (): void => {
  // As the renderer's worker sends a player's actions: each action whole, and anything else the game holds as a
  //  reference, which a page can only follow to what it has been sent. The objects sent, the action among them.
  const sent = (action: PlayerAction): Record<string, any> =>
    action.toPlainObject((object: unknown) =>
      object instanceof PlayerAction || !(object instanceof DataObject)
        ? object
        : { '#ref': object.id() }
    ).objects[action.id()] as Record<string, any>;

  it('should hold no reference to the offer, nor to anything the offer holds', (): void => {
    const founded = new FoundedReligionRegistry(),
      religion = new FoundedReligion(
        FirstReligion,
        one,
        {} as City,
        1,
        founded
      ),
      unit = {} as Unit,
      pantheonOffer = new PantheonOffer([First], 10),
      foundingOffer = new FoundingOffer(FirstReligion, 200, [First]),
      enhancementOffer = new EnhancementOffer(
        religion,
        unit,
        [Enhancer],
        ['enhancer']
      ),
      questions = [
        new FoundPantheon(one, pantheonOffer, () => true),
        new PantheonOffered(
          one,
          pantheonOffer,
          () => true,
          () => {}
        ),
        new FoundReligion(one, foundingOffer, () => true),
        new ReligionOffered(
          one,
          foundingOffer,
          () => true,
          () => {}
        ),
        new ReligionEnhancementOffered(
          one,
          enhancementOffer,
          () => true,
          () => {}
        ),
      ];

    questions.forEach((question) => {
      const plain = sent(question),
        // Each key bar the player, which the page holds already.
        { player, ...rest } = plain;

      expect(plain.value).to.eql({ offer: question.offer() });
      expect(JSON.stringify(rest)).to.not.include('#ref');
      // And the question names its offer by its value's id, as a page's answer is found.
      expect(question.value().id()).to.equal(question.offer());
    });

    // The religion it would enhance, by its name.
    expect(sent(questions[4]!).religionType._).to.equal('FirstReligion');
  });
});
