import {
  BURNING_ZEAL_PERCENT,
  CHOSEN_VOICE_FAITH,
  CHOSEN_VOICE_PERCENT,
  GREAT_PROPHET_FAITH,
  GREAT_PROPHET_PRESSURE,
  HUMBLE_ORDERS_PERCENT,
  LONG_ROADS_DISTANCE,
  MISSIONARY_FAITH_COST,
  MISSIONARY_PRESSURE,
  NEIGHBOUR_DISTANCE,
} from '../numbers';
import {
  BurningZealBelief,
  ChosenVoiceBelief,
  DevotionBelief,
  FervourBelief,
  HumbleOrdersBelief,
  LongRoadsBelief,
  PilgrimRoadsBelief,
  SanctuaryBelief,
} from '@civ-clone/base-religion-beliefs/Beliefs';
import HeldBelief from '@civ-clone/core-religion/HeldBelief';
import AnswerFoundingQuestion from '../Strategies/AnswerFoundingQuestion';
import City from '@civ-clone/core-city/City';
import CityGrowth from '@civ-clone/core-city-growth/CityGrowth';
import EnhanceReligion from '@civ-clone/core-religion/EnhanceReligion';
import FoundedReligion from '@civ-clone/core-religion/FoundedReligion';
import { FollowerBelief } from '@civ-clone/core-religion/Belief';
import Game from '@civ-clone/core-game/Game';
import GreatProphet from '../GreatProphet';
import Missionary from '../Missionary';
import Player from '@civ-clone/core-player/Player';
import Religion from '@civ-clone/core-religion/Religion';
import ReligionEnhancementOffered from '@civ-clone/core-religion/ReligionEnhancementOffered';
import ReligionState from '../lib/state';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
import chooseBeliefs from '../lib/choosing';
import { expect } from 'chai';
import { foundedReligions } from '@civ-clone/core-religion/FoundedReligion';
import { missionarySpreads } from '../MissionarySpreads';
import register from '../registerRules';
import { stateOf } from '../lib/state';
import { Action as UnitActionRule } from '@civ-clone/core-unit/Rules/Action';
import { religionBeliefs } from '@civ-clone/core-religion/BeliefRegistry';
import { religions } from '@civ-clone/core-religion/ReligionRegistry';

class TestReligion extends Religion {}

class OtherReligion extends Religion {}

class ExtraFollower extends FollowerBelief {}

let ids = 0;

// A square, beside those named.
const tileOf = (...beside: Tile[]): Tile => {
  const tile = {
    distanceFrom: (): number => 0,
    isNeighbourOf: (other: Tile): boolean => beside.includes(other),
  } as unknown as Tile;

  return tile;
};

// What the state reads of a unit: its player, where it stands, and whether it's gone.
const unitOf = (
  Type: typeof Unit,
  player: Player,
  tile: Tile
): Unit & { at: Tile } => {
  const id = ++ids,
    unit = Object.assign(Object.create(Type.prototype), {
      at: tile,
      gone: false,
      destroy(): void {
        unit.gone = true;
      },
      destroyed: (): boolean => unit.gone,
      id: (): string => `Unit-${id}`,
      moves: () => ({ value: (): number => 1 }),
      player: (): Player => player,
      tile: (): Tile => unit.at,
    });

  return unit as Unit & { at: Tile };
};

// A game with one player who founded a religion with Pilgrim Roads and Devotion, its holy city theirs.
const setUp = (...more: (typeof DevotionBelief)[]) => {
  const game = new Game(),
    state = new ReligionState(game, () => 7),
    player = new Player(game.rules),
    holyTile = tileOf(),
    beside = tileOf(holyTile),
    far = tileOf(),
    id = ++ids,
    holyCity = Object.assign(Object.create(City.prototype), {
      destroyed: (): boolean => false,
      id: (): string => `City-${id}`,
      player: (): Player => player,
      tile: (): Tile => holyTile,
    }) as City,
    growth = Object.assign(Object.create(CityGrowth.prototype), {
      city: (): City => holyCity,
      destroyed: (): boolean => false,
      id: (): string => `CityGrowth-${id}`,
      size: (): number => 3,
    }) as CityGrowth,
    founded = game.extension(foundedReligions),
    religion = new FoundedReligion(TestReligion, player, holyCity, 1, founded),
    held = state.heldBeliefs();

  (
    holyTile as unknown as { isNeighbourOf(tile: Tile): boolean }
  ).isNeighbourOf = (tile: Tile): boolean => tile === beside;
  game.cities.register(holyCity);
  game.cityGrowth.register(growth);
  founded.register(religion);
  game
    .extension(religionBeliefs)
    .register(
      PilgrimRoadsBelief,
      DevotionBelief,
      ExtraFollower,
      FervourBelief,
      SanctuaryBelief,
      ...more
    );
  held.register(
    new HeldBelief(religion, PilgrimRoadsBelief, held),
    new HeldBelief(religion, DevotionBelief, held)
  );

  return { beside, far, game, holyTile, player, religion, state };
};

describe('enhancing a religion', (): void => {
  it('should take a second follower and an enhancer for a religion founded with a founder and a follower', (): void => {
    const { religion, state } = setUp();

    expect(state.enhancementPicks(religion)).to.eql(['follower', 'enhancer']);
    expect(state.enhancementBeliefs(religion)).to.eql([
      ExtraFollower,
      FervourBelief,
      SanctuaryBelief,
    ]);
  });

  it('should keep a follower belief for each religion still to be founded', (): void => {
    const { game, player, religion, state } = setUp();

    // Room for one more religion, and one to found.
    game.players.register(player);
    game.extension(religions).register(TestReligion, OtherReligion);

    expect(state.religionsLeft()).to.equal(1);
    // The one follower left is kept for it: only the enhancers are offered.
    expect(state.enhancementBeliefs(religion)).to.eql([
      FervourBelief,
      SanctuaryBelief,
    ]);
  });

  it('should complete the set of a religion founded with one belief of any kind, as before beliefs had kinds', (): void => {
    const { religion, state } = setUp(),
      held = state.heldBeliefs();

    held.unregister(...held.entries());
    held.register(new HeldBelief(religion, FervourBelief, held));

    expect(state.enhancementPicks(religion)).to.eql([
      'founder',
      'follower',
      'follower',
    ]);
  });

  it('should let a Great Prophet in or beside the holy city enhance, and not one elsewhere, a Missionary or one that has spread', (): void => {
    const { beside, far, game, holyTile, player, state } = setUp(),
      inCity = unitOf(GreatProphet, player, holyTile),
      besideCity = unitOf(GreatProphet, player, beside),
      away = unitOf(GreatProphet, player, far),
      missionary = unitOf(Missionary, player, holyTile),
      spent = unitOf(GreatProphet, player, holyTile);

    game.extension(missionarySpreads).forUnit(spent).use();

    expect(state.canEnhance(inCity)).to.equal(true);
    expect(state.canEnhance(besideCity)).to.equal(true);
    expect(state.canEnhance(away)).to.equal(false);
    expect(state.canEnhance(missionary)).to.equal(false);
    expect(state.canEnhance(spent)).to.equal(false);
  });

  it('should ask what with once a Prophet sets out, enhance with what fills the picks and use the Prophet up', (): void => {
    const { holyTile, player, religion, state } = setUp(),
      prophet = unitOf(GreatProphet, player, holyTile);

    expect(state.enhancementOffer(player)).to.equal(null);

    state.requestEnhancement(prophet);

    const offer = state.enhancementOffer(player)!;

    expect(offer.unit()).to.equal(prophet);
    expect(state.enhancementOffer(player)).to.equal(offer);
    expect(state.enhance(player, offer, [FervourBelief])).to.equal(null);
    expect(
      state.enhance(player, offer, [ExtraFollower, FervourBelief])!.turn()
    ).to.equal(7);
    expect(state.holds(religion, ExtraFollower)).to.equal(true);
    expect(state.holds(religion, FervourBelief)).to.equal(true);
    expect(state.enhancements().isEnhanced(religion)).to.equal(true);
    expect(prophet.destroyed()).to.equal(true);
    expect(state.enhancementPicks(religion)).to.eql([]);
    expect(state.enhancementOffer(player)).to.equal(null);
  });

  it('should keep the Prophet when its player says not now, and withdraw the offer once it walks away', (): void => {
    const { far, holyTile, player, state } = setUp(),
      prophet = unitOf(GreatProphet, player, holyTile);

    state.requestEnhancement(prophet);
    state.declineEnhancement(player);

    expect(state.enhancementOffer(player)).to.equal(null);
    expect(prophet.destroyed()).to.equal(false);

    state.requestEnhancement(prophet);

    const offer = state.enhancementOffer(player)!;

    prophet.at = far;

    expect(state.enhancementOffer(player)).to.equal(null);
    expect(
      state.enhance(player, offer, [ExtraFollower, FervourBelief])
    ).to.equal(null);
    expect(prophet.destroyed()).to.equal(false);
  });

  it('should offer the Prophet the action, raise the question, and have a computer player answer it', (): void => {
    const { game, holyTile, player, religion } = setUp();

    register(game);

    // The rules' own state, over the same game's registries.
    const state = stateOf(game)!,
      prophet = unitOf(GreatProphet, player, holyTile),
      [action] = game.rules
        .get(UnitActionRule)
        .filter(
          (rule) =>
            rule.id() === 'religion:unit/action/enhance-religion' &&
            rule.validate(prophet, holyTile, holyTile)
        )
        .map((rule) => rule.process(prophet, holyTile, holyTile));

    expect(action).to.be.instanceOf(EnhanceReligion);

    action.perform();

    // Set out once: not offered again while the question stands.
    expect(
      game.rules
        .get(UnitActionRule)
        .filter(
          (rule) =>
            rule.id() === 'religion:unit/action/enhance-religion' &&
            rule.validate(prophet, holyTile, holyTile)
        )
    ).to.eql([]);

    const question = player
      .actions()
      .find(
        (playerAction): playerAction is ReligionEnhancementOffered =>
          playerAction instanceof ReligionEnhancementOffered
      )!;

    expect(question.picks()).to.eql(['follower', 'enhancer']);

    new AnswerFoundingQuestion(game.rules, state).attempt(question);

    expect(state.enhancements().isEnhanced(religion)).to.equal(true);
    expect(prophet.destroyed()).to.equal(true);
  });
});

describe('the enhancer beliefs', (): void => {
  it('should let cities following a religion with Long Roads press farther', (): void => {
    const { religion, state } = setUp(),
      held = state.heldBeliefs();

    expect(state.neighbourDistance(religion)).to.equal(NEIGHBOUR_DISTANCE);

    held.register(new HeldBelief(religion, LongRoadsBelief, held));

    expect(state.neighbourDistance(religion)).to.equal(LONG_ROADS_DISTANCE);
  });

  it('should make Missionaries cheaper with Humble Orders, and press harder with Burning Zeal', (): void => {
    const { far, player, religion, state } = setUp(),
      held = state.heldBeliefs(),
      missionary = unitOf(Missionary, player, far);

    expect(state.missionaryFaithCost(player)).to.equal(MISSIONARY_FAITH_COST);
    expect(state.pressureOf(missionary)).to.equal(MISSIONARY_PRESSURE);

    held.register(
      new HeldBelief(religion, HumbleOrdersBelief, held),
      new HeldBelief(religion, BurningZealBelief, held)
    );

    expect(state.missionaryFaithCost(player)).to.equal(
      Math.round((MISSIONARY_FAITH_COST * (100 - HUMBLE_ORDERS_PERCENT)) / 100)
    );
    expect(state.pressureOf(missionary)).to.equal(
      (MISSIONARY_PRESSURE * (100 + BURNING_ZEAL_PERCENT)) / 100
    );
  });

  it('should bear Great Prophets sooner, pressing harder, with Chosen Voice', (): void => {
    const { far, player, religion, state } = setUp(),
      held = state.heldBeliefs(),
      prophet = unitOf(GreatProphet, player, far);

    expect(state.greatProphetFaith(player)).to.equal(GREAT_PROPHET_FAITH);

    held.register(new HeldBelief(religion, ChosenVoiceBelief, held));

    expect(state.greatProphetFaith(player)).to.equal(CHOSEN_VOICE_FAITH);
    expect(state.pressureOf(prophet)).to.equal(
      (GREAT_PROPHET_PRESSURE * (100 + CHOSEN_VOICE_PERCENT)) / 100
    );
  });
});

describe('chooseBeliefs', (): void => {
  it('should take the belief wanted most of each pick, the first offered of two as much, and none twice', (): void => {
    const weights = new Map<unknown, number>([[FervourBelief, 2]]);

    expect(
      chooseBeliefs(
        ['founder', 'follower', 'follower', 'enhancer'],
        [
          SanctuaryBelief,
          FervourBelief,
          DevotionBelief,
          ExtraFollower,
          PilgrimRoadsBelief,
        ],
        (belief) => weights.get(belief) ?? 1
      )
    ).to.eql([
      PilgrimRoadsBelief,
      DevotionBelief,
      ExtraFollower,
      FervourBelief,
    ]);
  });

  it('should fill a pick with none left as far as it goes', (): void => {
    expect(chooseBeliefs(['follower', 'follower'], [DevotionBelief])).to.eql([
      DevotionBelief,
    ]);
  });
});
