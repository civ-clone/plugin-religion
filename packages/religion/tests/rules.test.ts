import {
  CATHEDRAL_FAITH,
  DEVOTION_FAITH,
  FERVOUR_PERCENT,
  FOUNDING_PRESSURE,
  GREAT_PROPHET_FAITH,
  GREAT_PROPHET_NEXT_FAITH,
  GOODY_HUT_FAITH,
  HOLY_CITY_MULTIPLIER,
  MISSIONARY_PRESSURE,
  NEIGHBOUR_PRESSURE,
  PRESSURE_FADE,
  PILGRIM_ROADS_CITIES,
  PRESSURE_PER_CITIZEN,
  SANCTUARY_PERCENT,
  SHRINE_FAITH,
  TEMPLE_FAITH,
} from '../numbers';
import BuildRule from '@civ-clone/core-city-build/Rules/Build';
import Captured from '@civ-clone/core-city/Rules/Captured';
import Cathedral from '@civ-clone/base-city-improvement-cathedral/Cathedral';
import City from '@civ-clone/core-city/City';
import CityGrowth from '@civ-clone/core-city-growth/CityGrowth';
import CityYield from '@civ-clone/core-city/Rules/Yield';
import Faith from '@civ-clone/base-yield-faith/Faith';
import FoundedReligion from '@civ-clone/core-religion/FoundedReligion';
import Game from '@civ-clone/core-game/Game';
import GreatProphet from '../GreatProphet';
import Player from '@civ-clone/core-player/Player';
import Religion from '@civ-clone/core-religion/Religion';
import ReligionState from '../lib/state';
import Rule from '@civ-clone/core-rule/Rule';
import Shrine from '../Shrine';
import Temple from '@civ-clone/base-city-improvement-temple/Temple';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
import Unit from '@civ-clone/core-unit/Unit';
import { WanderingTeachersBelief } from '@civ-clone/base-pantheon-beliefs/Beliefs';
import AnswerFoundingQuestion from '../Strategies/AnswerFoundingQuestion';
import FoundPantheon from '@civ-clone/core-religion/FoundPantheon';
import FoundReligion from '@civ-clone/core-religion/FoundReligion';
import MandatoryPlayerAction from '@civ-clone/core-player/MandatoryPlayerAction';
import PantheonOffered from '@civ-clone/core-religion/PantheonOffered';
import ReligionOffered from '@civ-clone/core-religion/ReligionOffered';
import {
  pantheonBeliefs,
  religionBeliefs,
} from '@civ-clone/core-religion/BeliefRegistry';
import { religions } from '@civ-clone/core-religion/ReligionRegistry';
import {
  DevotionBelief,
  FervourBelief,
  PilgrimRoadsBelief,
  SanctuaryBelief,
} from '@civ-clone/base-religion-beliefs/Beliefs';
import HeldBelief, { heldBeliefs } from '@civ-clone/core-religion/HeldBelief';
import { FIRST_FOUNDING_COST, FIRST_PANTHEON_COST } from '../numbers';
import { expect } from 'chai';
import { keysChanged } from '@civ-clone/core-registry/keysChanged';
import { foundedReligions } from '@civ-clone/core-religion/FoundedReligion';
import register from '../registerRules';
import { stateOf } from '../lib/state';
import { lastingPressures } from '../LastingPressure';
import { FaithGoodyHut, ProphetRumoursGoodyHut } from '../GoodyHuts';
import GoodyHut from '@civ-clone/core-goody-hut/GoodyHut';
import GoodyHutActionRule from '@civ-clone/core-goody-hut/Rules/Action';
import { Action as UnitActionRule } from '@civ-clone/core-unit/Rules/Action';
import Missionary from '../Missionary';
import GoodyHutAction from '@civ-clone/core-goody-hut/Action';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import FaithPrice from '../Rules/FaithPrice';

class TestReligion extends Religion {}
class RivalReligion extends Religion {}
class ThirdReligion extends Religion {}

let ids = 0;

// Stand-ins for what the rules read of a city, its owner and its size: enough for the registries, which check type.
const cityOf = (
  player: Player,
  size = 3
): City & { destroy(): void; take(by: Player): void } => {
  const id = ++ids,
    tile = {},
    state = { destroyed: false, player },
    city = Object.assign(Object.create(City.prototype), {
      destroy: (): void => {
        state.destroyed = true;
      },
      destroyed: (): boolean => state.destroyed,
      id: (): string => `City-${id}`,
      player: (): Player => state.player,
      // As a capture does: the registries index cities by owner.
      take: (by: Player): void => {
        state.player = by;
        keysChanged(city);
      },
      tile: (): object => tile,
    }),
    growth = Object.assign(Object.create(CityGrowth.prototype), {
      city: (): City => city,
      destroyed: (): boolean => false,
      id: (): string => `CityGrowth-${id}`,
      size: (): number => size,
    }) as CityGrowth;

  return Object.assign(city, { growth });
};

const setUp = () => {
  const game = new Game();

  register(game);

  const state = stateOf(game) as ReligionState,
    player = new Player(game.rules),
    add = (city: City): void => {
      game.cities.register(city);
      game.cityGrowth.register(
        (city as unknown as { growth: CityGrowth }).growth
      );
    },
    rule = <T extends Rule<any, any>>(
      Type: new (...args: any[]) => T,
      id: string
    ): T => game.rules.get(Type).find((rule) => rule.id() === id) as T;

  return { add, game, player, rule, state };
};

// Every player in `game` pays `ratio` of what's listed, as a computer player does by the difficulty.
const pays = (game: Game, ratio: number): void =>
  game.rules.register(
    new FaithPrice('test:faith-price', new Effect((): number => ratio))
  );

describe('religion rules', (): void => {
  describe('the Shrine', (): void => {
    it('should be built by any player, with a pantheon or not', (): void => {
      const { game } = setUp();

      expect(
        game.rules
          .get(BuildRule)
          .map((rule) => rule.id())
          .filter((id) => /shrine/.test(id ?? ''))
      ).to.eql([]);
    });

    it('should gather faith in its city while it stands, and be lost when the city is taken', (): void => {
      const { add, game, player, rule } = setUp(),
        city = cityOf(player),
        faith = rule(CityYield, 'religion:city/yield/shrine'),
        captured = rule(Captured, 'religion:city/captured/shrine');

      add(city);

      expect(faith.validate(city, [])).to.equal(false);

      const shrine = new Shrine(city, game.rules);

      game.cityImprovements.register(shrine);

      expect(faith.validate(city, [])).to.equal(true);

      const yielded = faith.process(city, []) as Faith;

      expect(yielded).to.be.instanceOf(Faith);
      expect(yielded.value()).to.equal(SHRINE_FAITH);

      captured.process(city, new Player(game.rules), player, null);

      expect(shrine.destroyed()).to.equal(true);
      expect(faith.validate(city, [])).to.equal(false);
    });

    it('should gather no more faith once it is sold', (): void => {
      const { add, game, player, rule } = setUp(),
        city = cityOf(player),
        faith = rule(CityYield, 'religion:city/yield/shrine'),
        shrine = new Shrine(city, game.rules);

      add(city);
      game.cityImprovements.register(shrine);

      expect(faith.validate(city, [])).to.equal(true);

      // As selling it does.
      shrine.destroy();

      expect(faith.validate(city, [])).to.equal(false);
    });

    it('should say what faith it gathers, for the Civilopedia', (): void => {
      const { rule } = setUp();

      expect(
        rule(CityYield, 'religion:city/yield/shrine').descriptions()
      ).to.deep.equal([
        {
          type: 'city_yield',
          subject: Shrine,
          yield: Faith,
          value: SHRINE_FAITH,
        },
      ]);
    });
  });

  describe('the Cathedral', (): void => {
    it('should gather faith in its city while it stands, besides what the rule set has it do, and say so', (): void => {
      const { add, game, player, rule } = setUp(),
        city = cityOf(player),
        faith = rule(CityYield, 'religion:city/yield/cathedral');

      add(city);

      expect(faith.validate(city, [])).to.equal(false);

      const cathedral = new Cathedral(city, game.rules);

      game.cityImprovements.register(cathedral);

      expect(faith.validate(city, [])).to.equal(true);
      expect((faith.process(city, []) as Faith).value()).to.equal(
        CATHEDRAL_FAITH
      );
      expect(faith.descriptions()).to.deep.equal([
        {
          type: 'city_yield',
          subject: Cathedral,
          yield: Faith,
          value: CATHEDRAL_FAITH,
        },
      ]);

      cathedral.destroy();

      expect(faith.validate(city, [])).to.equal(false);
    });
  });

  describe('the Temple', (): void => {
    it('should gather faith in its city, besides what the rule set has it do, and say so', (): void => {
      const { add, game, player, rule } = setUp(),
        city = cityOf(player),
        faith = rule(CityYield, 'religion:city/yield/temple');

      add(city);

      expect(faith.validate(city, [])).to.equal(false);

      const temple = new Temple(city, game.rules);

      game.cityImprovements.register(temple);

      expect(faith.validate(city, [])).to.equal(true);

      const yielded = faith.process(city, []) as Faith;

      expect(yielded).to.be.instanceOf(Faith);
      expect(yielded.value()).to.equal(TEMPLE_FAITH);
      expect(faith.descriptions()).to.deep.equal([
        {
          type: 'city_yield',
          subject: Temple,
          yield: Faith,
          value: TEMPLE_FAITH,
        },
      ]);

      // Once it's gone, as when it's sold or destroyed, its city gathers no more.
      temple.destroy();

      expect(faith.validate(city, [])).to.equal(false);
    });
  });

  describe('a city’s faith', (): void => {
    it('should come from following a religion, not from the city itself', (): void => {
      const { add, game, player } = setUp(),
        city = cityOf(player);

      add(city);

      expect(
        game.rules
          .get(CityYield)
          .filter((rule) => rule.validate(city, []))
          .map((rule) => rule.process(city, []))
          .filter((yielded) => yielded instanceof Faith)
      ).to.eql([]);
      expect(
        game.rules
          .get(CityYield)
          .map((rule) => rule.id())
          .filter((id) => id === 'religion:city/yield/faith')
      ).to.eql([]);
    });
  });

  describe('a hut', (): void => {
    // A game whose rule set's huts give `opens` units something, as Civ1's give anyone but a Barbarian.
    const faithOf = (goodyHut: GoodyHut, unit: Unit): FaithGoodyHut =>
        goodyHut
          .actions(unit)
          .find((action) => action instanceof FaithGoodyHut) as FaithGoodyHut,
      huts = (opens: (unit: Unit) => boolean) => {
        const context = setUp(),
          { game, player } = context,
          goodyHut = new GoodyHut({} as never, game.rules),
          unit = { player: (): Player => player } as unknown as Unit;

        game.rules.register(
          new GoodyHutActionRule(
            'test:goody-hut/action/gold',
            new Criterion((hut: GoodyHut, by: Unit): boolean => opens(by)),
            new Effect(
              (hut: GoodyHut, by: Unit): GoodyHutAction =>
                new GoodyHutAction(hut, by)
            )
          )
        );

        return { ...context, goodyHut, unit };
      };

    it('should be one more of what a hut gives, where the set’s own give something', (): void => {
      const { goodyHut, unit } = huts(() => true),
        actions = goodyHut.actions(unit);

      expect(actions.length).to.equal(2);
      expect(
        actions.filter((action) => action instanceof FaithGoodyHut).length
      ).to.equal(1);
    });

    it('should be answered, not asked back without end, by another rule that offers only where the others do', (): void => {
      const { game, goodyHut, unit } = huts(() => true),
        alongside: GoodyHutActionRule = new GoodyHutActionRule(
          'test:goody-hut/action/alongside',
          new Criterion((hut: GoodyHut, by: Unit): boolean =>
            game.rules
              .get(GoodyHutActionRule)
              .some((rule) => rule !== alongside && rule.validate(hut, by))
          ),
          new Effect(
            (hut: GoodyHut, by: Unit): GoodyHutAction =>
              new GoodyHutAction(hut, by)
          )
        );

      game.rules.register(alongside);

      const actions = goodyHut.actions(unit);

      expect(actions.length).to.equal(3);
      expect(
        actions.filter((action) => action instanceof FaithGoodyHut).length
      ).to.equal(1);
    });

    it('should give nothing to a unit the set’s own give nothing, which scatters it', (): void => {
      const { goodyHut, unit } = huts(() => false);

      expect(goodyHut.actions(unit)).to.eql([]);
    });

    it('should give a pantheon’s worth before a religion is founded, and fifty and rumours of a prophet after', (): void => {
      const { add, game, goodyHut, player, state, unit } = huts(() => true),
        before = faithOf(goodyHut, unit);

      expect(before.constructor).to.equal(FaithGoodyHut);
      expect(before.amount()).to.equal(state.listedPantheonCost());

      before.perform();

      expect(state.store(player).value()).to.equal(state.listedPantheonCost());

      const holy = cityOf(player);

      add(holy);
      game
        .extension(foundedReligions)
        .register(
          new FoundedReligion(
            TestReligion,
            player,
            holy,
            1,
            game.extension(foundedReligions)
          )
        );

      const after = faithOf(goodyHut, unit);

      expect(after).to.be.instanceOf(ProphetRumoursGoodyHut);
      expect(after.amount()).to.equal(GOODY_HUT_FAITH);

      after.perform();

      expect(state.store(player).value()).to.equal(
        state.listedPantheonCost() + GOODY_HUT_FAITH
      );
    });

    it('should give as much whatever the player pays', (): void => {
      const { game, goodyHut, state, unit } = huts(() => true);

      pays(game, 0.8);

      expect(faithOf(goodyHut, unit).amount()).to.equal(FIRST_PANTHEON_COST);
      expect(state.listedPantheonCost()).to.equal(FIRST_PANTHEON_COST);
    });

    it('should be tagged for saves, apart from the faith yield', (): void => {
      expect([FaithGoodyHut.type, ProphetRumoursGoodyHut.type]).to.eql([
        'FaithGoodyHut',
        'ProphetRumoursGoodyHut',
      ]);
    });
  });

  describe('pressure', (): void => {
    // A player whose holy city of size `size` follows its religion, with cities at the distances given from it, in a
    //  line on the same side.
    const pressing = (
      size: number,
      distances: number[] = [],
      othersSize = 3
    ) => {
      const context = setUp(),
        { add, game, player, rule, state } = context,
        placed = (city: City, at: number): City => {
          const tile = {
            at,
            distanceFrom: (other: { at: number }): number =>
              Math.abs(at - other.at),
          };

          return Object.assign(city, { tile: () => tile });
        },
        holy = placed(cityOf(player, size), 0),
        others = distances.map((distance) =>
          placed(cityOf(player, othersSize), distance)
        ),
        founded = new FoundedReligion(
          TestReligion,
          player,
          holy,
          1,
          game.extension(foundedReligions)
        );

      [holy, ...others].forEach(add);
      game.extension(foundedReligions).register(founded);
      // As founding converts it.
      state
        .pressures()
        .add(holy, founded, FOUNDING_PRESSURE + size * PRESSURE_PER_CITIZEN);

      const turnStart = rule(TurnStart, 'religion:player/turn-start/pressure'),
        pressureOf = (city: City): number =>
          state
            .pressures()
            .forCity(city)
            .find((pressure) => pressure.religion() === founded)
            ?.value() ?? 0,
        turns = (count: number): void => {
          for (let turn = 0; turn < count; turn++) {
            turnStart.process(player);
          }
        };

      return { ...context, founded, holy, others, pressureOf, turns };
    };

    it('should level out near a holy city, rather than build up for ever', (): void => {
      const {
        others: [near],
        pressureOf,
        turns,
      } = pressing(3, [1]);

      turns(200);

      const level = (NEIGHBOUR_PRESSURE * HOLY_CITY_MULTIPLIER) / PRESSURE_FADE;

      expect(pressureOf(near!)).to.be.within(level * 0.95, level);

      turns(100);

      expect(pressureOf(near!)).to.be.within(level * 0.95, level);
    });

    it('should still win a small city beside a holy city over', (): void => {
      const {
        founded,
        others: [near],
        state,
        turns,
      } = pressing(3, [1], 1);

      turns(30);

      expect(state.majority(near!)).to.equal(founded);
    });

    it('should keep a holy city its own as it grows, however long it has been', (): void => {
      const { founded, holy, pressureOf, state, turns } = pressing(12);

      turns(300);

      expect(pressureOf(holy)).to.be.at.least(
        FOUNDING_PRESSURE + 12 * PRESSURE_PER_CITIZEN
      );
      expect(state.majority(holy)).to.equal(founded);
    });

    it('should keep a holy city its own against what lasts there of another religion', (): void => {
      const { founded, game, holy, player, state, turns } = pressing(3),
        rival = new FoundedReligion(
          RivalReligion,
          player,
          cityOf(player, 1),
          1,
          game.extension(foundedReligions)
        );

      game.extension(foundedReligions).register(rival);

      // Missionaries' spreads of another religion, there before it was founded, and founding outweighing them.
      state.pressures().add(holy, rival, 8 * MISSIONARY_PRESSURE);
      game
        .extension(lastingPressures)
        .add(holy, rival, 8 * MISSIONARY_PRESSURE);
      state.pressures().add(holy, founded, 8 * MISSIONARY_PRESSURE);
      state.refresh(holy);

      expect(state.majority(holy)).to.equal(founded);

      turns(200);

      expect(state.majority(holy)).to.equal(founded);
    });

    it('should keep what a Missionary spread, and fade the rest to nothing', (): void => {
      const {
        founded,
        game,
        others: [spreadTo, faded],
        pressureOf,
        state,
        turns,
      } = pressing(1, [20, 40]);

      // A Missionary's two spreads, which win the size 3 city over.
      state.pressures().add(spreadTo!, founded, 2 * MISSIONARY_PRESSURE);
      game
        .extension(lastingPressures)
        .add(spreadTo!, founded, 2 * MISSIONARY_PRESSURE);
      state.pressures().add(faded!, founded, 2 * MISSIONARY_PRESSURE);

      turns(200);

      expect(pressureOf(spreadTo!)).to.equal(2 * MISSIONARY_PRESSURE);
      expect(state.majority(spreadTo!)).to.equal(founded);
      expect(state.pressures().forCity(faded!)).to.eql([]);
    });

    it('should fade what a save from before it holds, down to what lasts', (): void => {
      const {
        founded,
        holy,
        others: [near],
        pressureOf,
        state,
        turns,
      } = pressing(3, [1]);

      // As a long game left them, when nothing faded.
      state.pressures().add(near!, founded, 26000);
      state.pressures().add(holy, founded, 40000);

      turns(100);

      expect(pressureOf(near!)).to.be.at.most(
        (NEIGHBOUR_PRESSURE * HOLY_CITY_MULTIPLIER) / PRESSURE_FADE
      );
      expect(state.majority(holy)).to.equal(founded);
    });

    it('should press harder for a religion holding Fervour', (): void => {
      const plain = pressing(3, [1]),
        fervent = pressing(3, [1]),
        held = fervent.game.extension(heldBeliefs);

      held.register(new HeldBelief(fervent.founded, FervourBelief, held));
      plain.turns(1);
      fervent.turns(1);

      expect(plain.pressureOf(plain.others[0]!)).to.equal(
        NEIGHBOUR_PRESSURE * HOLY_CITY_MULTIPLIER
      );
      expect(fervent.pressureOf(fervent.others[0]!)).to.equal(
        Math.round(
          NEIGHBOUR_PRESSURE *
            HOLY_CITY_MULTIPLIER *
            (1 + FERVOUR_PERCENT / 100)
        )
      );
    });

    it('should press less on a city following another religion that holds SanctuaryBelief, and not when it doesn’t', (): void => {
      const pressed = (sanctuary: boolean): number => {
        const {
            game,
            others: [near],
            pressureOf,
            state,
            turns,
          } = pressing(3, [1]),
          rival = new FoundedReligion(
            RivalReligion,
            new Player(game.rules),
            cityOf(new Player(game.rules)),
            1,
            game.extension(foundedReligions)
          ),
          held = game.extension(heldBeliefs);

        game.extension(foundedReligions).register(rival);

        if (sanctuary) {
          held.register(new HeldBelief(rival, SanctuaryBelief, held));
        }

        // The city beside the holy city follows the rival religion, by far.
        state.pressures().add(near!, rival, 1_000_000);
        turns(1);

        expect(state.majority(near!)).to.equal(rival);

        return pressureOf(near!);
      };

      expect(pressed(false)).to.equal(
        NEIGHBOUR_PRESSURE * HOLY_CITY_MULTIPLIER
      );
      expect(pressed(true)).to.equal(
        Math.round(
          NEIGHBOUR_PRESSURE *
            HOLY_CITY_MULTIPLIER *
            (1 - SANCTUARY_PERCENT / 100)
        )
      );
    });
  });

  describe('the religions’ beliefs’ faith', (): void => {
    // A player's holy city, following the religion they founded holding `beliefs`, and `followers` more cities of
    //  theirs following it, with one following none.
    const believing = (
      beliefs: (typeof DevotionBelief)[],
      followers: number
    ) => {
      const context = setUp(),
        { add, game, player, state } = context,
        holy = cityOf(player),
        following = Array.from({ length: followers }, () => cityOf(player)),
        none = cityOf(player),
        founded = new FoundedReligion(
          TestReligion,
          player,
          holy,
          1,
          game.extension(foundedReligions)
        ),
        held = game.extension(heldBeliefs);

      [holy, ...following, none].forEach(add);
      game.extension(foundedReligions).register(founded);
      beliefs.forEach((belief) =>
        held.register(new HeldBelief(founded, belief, held))
      );
      [holy, ...following].forEach((city) => {
        state.pressures().add(city, founded, 1_000_000);
        // As each turn records what it follows.
        state.refresh(city);
      });

      return { ...context, following, founded, holy, none };
    };

    it('should give each city following a religion holding Devotion more, and none other', (): void => {
      const devout = believing([DevotionBelief], 1),
        devotion = devout.rule(CityYield, 'religion:city/yield/devotion'),
        plain = believing([], 1);

      [devout.holy, devout.following[0]!].forEach((city) => {
        expect(devotion.validate(city, [])).to.equal(true);
        expect((devotion.process(city, []) as Faith).value()).to.equal(
          DEVOTION_FAITH
        );
      });
      expect(devotion.validate(devout.none, [])).to.equal(false);
      expect(
        plain
          .rule(CityYield, 'religion:city/yield/devotion')
          .validate(plain.holy, [])
      ).to.equal(false);
    });

    it('should give a holy city whose religion holds Pilgrim Roads 1 for each so many cities following it, and no other city', (): void => {
      // The test needs a count of followers short of PILGRIM_ROADS_CITIES, the holy city counted.
      expect(PILGRIM_ROADS_CITIES).to.be.at.least(2);

      const few = believing([PilgrimRoadsBelief], PILGRIM_ROADS_CITIES - 2),
        many = believing([PilgrimRoadsBelief], 2 * PILGRIM_ROADS_CITIES - 1),
        plain = believing([], 2 * PILGRIM_ROADS_CITIES - 1),
        pilgrimRoads = (context: typeof few) =>
          context.rule(CityYield, 'religion:city/yield/pilgrim-roads');

      // The holy city follows it too: one short of PILGRIM_ROADS_CITIES gives none, and twice as many, 2.
      expect(pilgrimRoads(few).validate(few.holy, [])).to.equal(false);
      expect(pilgrimRoads(many).validate(many.holy, [])).to.equal(true);
      expect(
        (pilgrimRoads(many).process(many.holy, []) as Faith).value()
      ).to.equal(2);
      expect(pilgrimRoads(many).validate(many.following[0]!, [])).to.equal(
        false
      );
      expect(pilgrimRoads(plain).validate(plain.holy, [])).to.equal(false);
    });
  });

  describe('spreading', (): void => {
    // A player's own city of size 3, following the religion they founded with `pressure` on it, and a Missionary of
    //  theirs standing in it, with whether it is offered Spread religion there.
    const standingIn = (pressure: number) => {
      const context = setUp(),
        { add, game, player, rule, state } = context,
        holy = cityOf(player),
        city = cityOf(player),
        founded = new FoundedReligion(
          TestReligion,
          player,
          holy,
          1,
          game.extension(foundedReligions)
        ),
        missionary = Object.assign(Object.create(Missionary.prototype), {
          moves: () => ({ value: (): number => 1 }),
          player: (): Player => player,
        }) as Unit,
        to = city.tile() as never;

      [holy, city].forEach(add);
      game.extension(foundedReligions).register(founded);
      state.pressures().add(city, founded, pressure);

      return {
        ...context,
        city,
        founded,
        offered: rule(
          UnitActionRule,
          'religion:unit/action/spread-religion'
        ).validate(missionary, to, to),
      };
    };

    it('should be offered in a city following its religion where a citizen doesn’t yet', (): void => {
      const { city, founded, offered, state } = standingIn(12000);

      expect(state.majority(city)).to.equal(founded);
      expect(state.followersOf(city, founded)).to.equal(2);
      expect(offered).to.equal(true);
    });

    it('should not be offered where every citizen follows it already', (): void => {
      const { city, founded, offered, state } = standingIn(10000000);

      expect(state.followersOf(city, founded)).to.equal(3);
      expect(offered).to.equal(false);
    });

    it('should be offered in its own holy city where a citizen doesn’t follow it yet, and not once every one does', (): void => {
      const { founded, player, rule, state } = standingIn(0),
        holy = founded.holyCity(),
        missionary = Object.assign(Object.create(Missionary.prototype), {
          moves: () => ({ value: (): number => 1 }),
          player: (): Player => player,
        }) as Unit,
        offered = (): boolean =>
          rule(UnitActionRule, 'religion:unit/action/spread-religion').validate(
            missionary,
            holy.tile() as never,
            holy.tile() as never
          );

      state.pressures().add(holy, founded, 12000);

      expect(state.majority(holy)).to.equal(founded);
      expect(state.followersOf(holy, founded)).to.equal(2);
      expect(offered()).to.equal(true);

      state.pressures().add(holy, founded, 10000000);

      expect(offered()).to.equal(false);
    });

    it('should be offered in another player’s city following its religion where a citizen doesn’t yet, and not once every one does', (): void => {
      const { add, founded, game, player, rule, state } = standingIn(0),
        theirs = cityOf(new Player(game.rules)),
        missionary = Object.assign(Object.create(Missionary.prototype), {
          moves: () => ({ value: (): number => 1 }),
          player: (): Player => player,
        }) as Unit,
        offered = (): boolean =>
          rule(UnitActionRule, 'religion:unit/action/spread-religion').validate(
            missionary,
            theirs.tile() as never,
            theirs.tile() as never
          );

      add(theirs);
      state.pressures().add(theirs, founded, 12000);

      expect(state.majority(theirs)).to.equal(founded);
      expect(offered()).to.equal(true);

      state.pressures().add(theirs, founded, 10000000);

      expect(offered()).to.equal(false);
    });
  });

  describe('the Great Prophet', (): void => {
    const born: City[] = [],
      build = GreatProphet.build;

    beforeEach((): void => {
      born.length = 0;
      // Only where it is born: making a unit needs a world.
      GreatProphet.build = ((city: City) => {
        born.push(city);

        // As much of a unit as naming it asks for.
        return { name: () => null, setName: () => {} };
      }) as unknown as typeof GreatProphet.build;
    });

    afterEach((): void => {
      // Its own stub gone, it builds as `Unit` does again.
      delete (GreatProphet as { build?: unknown }).build;
      expect(GreatProphet.build).to.equal(build);
    });

    // A player who founded a religion in their first city, with `faith`, and a second city.
    const founder = (faith: number) => {
      const context = setUp(),
        { add, game, player, rule, state } = context,
        holy = cityOf(player),
        other = cityOf(player);

      add(holy);
      add(other);
      game
        .extension(foundedReligions)
        .register(
          new FoundedReligion(
            TestReligion,
            player,
            holy,
            1,
            game.extension(foundedReligions)
          )
        );
      state.store(player).add(faith);

      return {
        ...context,
        birth: rule(TurnStart, 'religion:player/turn-start/great-prophet'),
        holy,
        other,
      };
    };

    it('should be born in the holy city once its founder has the faith, which it spends', (): void => {
      const { birth, holy, player, state } = founder(GREAT_PROPHET_FAITH + 5);

      birth.process(player);

      expect(born.map((city) => city.id())).to.eql([holy.id()]);
      expect(state.store(player).value()).to.equal(5);
    });

    it('should wait for the faith, and spend none', (): void => {
      const { birth, player, state } = founder(GREAT_PROPHET_FAITH - 1);

      birth.process(player);

      expect(born.map((city) => city.id())).to.eql([]);
      expect(state.store(player).value()).to.equal(GREAT_PROPHET_FAITH - 1);
    });

    it('should be born in another of its founder’s cities when the holy city is taken or gone', (): void => {
      const taken = founder(GREAT_PROPHET_FAITH),
        gone = founder(GREAT_PROPHET_FAITH);

      taken.holy.take(new Player(taken.game.rules));
      taken.birth.process(taken.player);
      gone.holy.destroy();
      gone.birth.process(gone.player);

      expect(born.map((city) => city.id())).to.eql([
        taken.other.id(),
        gone.other.id(),
      ]);
    });

    it('should be born for what its founder pays, no sooner and for no more', (): void => {
      const cheap = founder(GREAT_PROPHET_FAITH * 0.8),
        dear = founder(GREAT_PROPHET_FAITH);

      pays(cheap.game, 0.8);
      pays(dear.game, 1.6);
      cheap.birth.process(cheap.player);
      dear.birth.process(dear.player);

      expect(born.map((city) => city.id())).to.eql([cheap.holy.id()]);
      expect(cheap.state.store(cheap.player).value()).to.equal(0);
      expect(dear.state.store(dear.player).value()).to.equal(
        GREAT_PROPHET_FAITH
      );
    });

    it('should cost its founder more each time, and wait for that much', (): void => {
      const { birth, player, state } = founder(GREAT_PROPHET_FAITH);

      birth.process(player);
      state.store(player).add(GREAT_PROPHET_NEXT_FAITH - 1);
      birth.process(player);

      expect(born).to.have.length(1);

      state.store(player).add(1);
      birth.process(player);

      expect(born).to.have.length(2);
      expect(state.store(player).value()).to.equal(0);
    });

    it('should not be born to a player with no city, and spend nothing', (): void => {
      const { birth, holy, other, player, state } =
        founder(GREAT_PROPHET_FAITH);

      holy.destroy();
      other.destroy();
      birth.process(player);

      expect(born.map((city) => city.id())).to.eql([]);
      expect(state.store(player).value()).to.equal(GREAT_PROPHET_FAITH);
    });

    it('should not be born while another lives, but may once it is gone', (): void => {
      const { birth, game, holy, player } = founder(2 * GREAT_PROPHET_FAITH),
        state = { destroyed: false },
        living = Object.assign(Object.create(GreatProphet.prototype), {
          city: (): null => null,
          destroyed: (): boolean => state.destroyed,
          id: (): string => 'Unit-1',
          player: (): Player => player,
          tile: (): object => ({}),
        }) as Unit;

      game.units.register(living);
      birth.process(player);

      expect(born.map((city) => city.id())).to.eql([]);

      state.destroyed = true;
      birth.process(player);

      expect(born.map((city) => city.id())).to.eql([holy.id()]);
    });

    it('should not be born to a player who founded no religion', (): void => {
      const { birth, game, state } = founder(GREAT_PROPHET_FAITH),
        stranger = new Player(game.rules);

      state.store(stranger).add(GREAT_PROPHET_FAITH);
      birth.process(stranger);

      expect(born.map((city) => city.id())).to.eql([]);
    });
  });

  describe('founding, the first time', (): void => {
    // A player with a city, a pantheon belief and a religion to found, and the faith for both.
    const offered = () => {
      const context = setUp(),
        { add, game, player, state } = context;

      add(cityOf(player));
      game.extension(pantheonBeliefs).register(WanderingTeachersBelief);
      game.extension(religionBeliefs).register(DevotionBelief);
      game.extension(religions).register(TestReligion);
      state.store(player).add(FIRST_PANTHEON_COST + FIRST_FOUNDING_COST);

      const kinds = (): string[] =>
        player.actions().map((action) => action.constructor.name);

      return { ...context, kinds };
    };

    it('should be a question the player must answer, not a standing offer', (): void => {
      const { kinds, player } = offered();

      expect(kinds()).to.include.members([
        'PantheonOffered',
        'ReligionOffered',
      ]);
      expect(kinds()).not.to.include.members(['FoundPantheon']);
      expect(kinds()).not.to.include.members(['FoundReligion']);
      expect(
        player
          .actions()
          .filter(
            (action) =>
              action instanceof PantheonOffered ||
              action instanceof ReligionOffered
          )
          .every((action) => action instanceof MandatoryPlayerAction)
      ).to.equal(true);
    });

    it('should stand as an offer, and not be asked again, once the player says not now', (): void => {
      const { kinds, player } = offered();

      player
        .actions()
        .filter(
          (action): action is PantheonOffered | ReligionOffered =>
            action instanceof PantheonOffered ||
            action instanceof ReligionOffered
        )
        .forEach((action) => action.decline());

      expect(kinds()).to.include.members(['FoundPantheon', 'FoundReligion']);
      expect(kinds()).not.to.include.members(['PantheonOffered']);
      expect(kinds()).not.to.include.members(['ReligionOffered']);
    });

    it('should found from the question, only with a belief it offers, spending the faith', (): void => {
      const { player, state } = offered(),
        question = player
          .actions()
          .find(
            (action): action is PantheonOffered =>
              action instanceof PantheonOffered
          )!;

      expect(question.offer()).to.equal(question.value().id());
      expect(
        player
          .actions()
          .find(
            (action): action is ReligionOffered =>
              action instanceof ReligionOffered
          )!
          .choose(null)
      ).to.equal(false);
      expect(question.choose(WanderingTeachersBelief)).to.equal(true);
      expect(state.belief(player)).to.equal(WanderingTeachersBelief);
      expect(state.store(player).value()).to.equal(FIRST_FOUNDING_COST);
      expect(
        player.actions().some((action) => action instanceof PantheonOffered)
      ).to.equal(false);
    });

    it('should be offered, and paid for, at the player’s own price', (): void => {
      const { game, player, state } = offered(),
        store = state.store(player),
        pantheon = FIRST_PANTHEON_COST * 0.8,
        founding = FIRST_FOUNDING_COST * 0.8,
        asked = <T>(Type: new (...args: any[]) => T): T =>
          player.actions().find((action) => action instanceof Type) as T;

      pays(game, 0.8);
      store.spend(store.value());

      // A faith short of each, then exactly enough.
      store.add(pantheon - 1);

      expect(asked(PantheonOffered)).to.equal(undefined);

      store.add(1);

      expect(asked(PantheonOffered).cost()).to.equal(pantheon);
      expect(asked(PantheonOffered).choose(WanderingTeachersBelief)).to.equal(
        true
      );
      expect(store.value()).to.equal(0);

      store.add(founding - 1);

      expect(asked(ReligionOffered)).to.equal(undefined);

      store.add(1);

      expect(asked(ReligionOffered).cost()).to.equal(founding);
      expect(
        asked(ReligionOffered).choose(DevotionBelief, TestReligion)
      ).to.equal(true);
      expect(store.value()).to.equal(0);
    });

    it('should offer every religion not yet founded, and found the one chosen', (): void => {
      const { game, player, state } = offered();

      game.extension(religions).register(RivalReligion);

      const question = player
        .actions()
        .find(
          (action): action is ReligionOffered =>
            action instanceof ReligionOffered
        )!;

      expect(question.religions()).to.eql([TestReligion, RivalReligion]);
      expect(question.choose(DevotionBelief, RivalReligion)).to.equal(true);
      expect(state.founded().byFounder(player)?.religion()).to.equal(
        RivalReligion
      );
      expect(state.founded().byReligion(TestReligion)).to.equal(null);
    });

    it('should refuse a religion the offer doesn’t hold, and spend nothing', (): void => {
      const { player, state } = offered(),
        question = player
          .actions()
          .find(
            (action): action is ReligionOffered =>
              action instanceof ReligionOffered
          )!,
        faith = state.store(player).value();

      expect(question.choose(DevotionBelief, RivalReligion)).to.equal(false);
      expect(state.founded().byFounder(player)).to.equal(null);
      expect(state.store(player).value()).to.equal(faith);
    });

    it('should refuse an offer or a question held since another player founded, even for a religion still unfounded', (): void => {
      const { add, game, player, state } = offered(),
        rival = new Player(game.rules);

      // Two players holding a city: room for two religions, so one is left after the rival's.
      add(cityOf(rival));
      game.players.register(player, rival);
      game.extension(religions).register(RivalReligion, ThirdReligion);
      game.extension(religionBeliefs).register(PilgrimRoadsBelief);
      state.store(rival).add(FIRST_FOUNDING_COST);
      // Faith enough for what founding costs after the rival's, so only the offer's having gone refuses it.
      state.store(player).add(FIRST_FOUNDING_COST * 10);

      // Not now, so it stands as an offer, which the player holds, as they hold the question.
      const question = player
        .actions()
        .find(
          (action): action is ReligionOffered =>
            action instanceof ReligionOffered
        )!;

      question.decline();

      const held = player
          .actions()
          .find(
            (action): action is FoundReligion => action instanceof FoundReligion
          )!,
        faith = state.store(player).value();

      expect(held.religions()).to.eql([
        TestReligion,
        RivalReligion,
        ThirdReligion,
      ]);
      expect(
        state.found(rival, RivalReligion, [PilgrimRoadsBelief, DevotionBelief])
      ).not.to.equal(null);
      expect(held.choose(PilgrimRoadsBelief, ThirdReligion)).to.equal(false);
      expect(question.choose(PilgrimRoadsBelief, ThirdReligion)).to.equal(
        false
      );
      expect(state.founded().byFounder(player)).to.equal(null);
      expect(state.store(player).value()).to.equal(faith);

      // The offer standing now founds it.
      const now = player
        .actions()
        .find(
          (action): action is FoundReligion => action instanceof FoundReligion
        )!;

      expect(now.offer()).not.to.equal(held.offer());
      expect(now.religions()).to.eql([TestReligion, ThirdReligion]);
      // The rival took every belief, so it founds with none.
      expect(now.choose(null, ThirdReligion)).to.equal(true);
    });

    it('should be answered by a computer player, founding where it can', (): void => {
      const { game, player, state } = offered(),
        strategy = new AnswerFoundingQuestion(game.rules, state);

      player
        .actions()
        .filter(
          (action) =>
            action instanceof PantheonOffered ||
            action instanceof ReligionOffered
        )
        .forEach((action) => {
          expect(strategy.handles(action)).to.equal(true);
          expect(strategy.attempt(action)).to.equal(true);
        });

      expect(state.belief(player)).to.equal(WanderingTeachersBelief);
      expect(state.founded().byFounder(player)).not.to.equal(null);
      expect(
        player
          .actions()
          .filter(
            (action) =>
              action instanceof PantheonOffered ||
              action instanceof ReligionOffered ||
              action instanceof FoundPantheon ||
              action instanceof FoundReligion
          )
      ).to.eql([]);
    });

    it('should be answered not now by a computer player that cannot found', (): void => {
      const { game, player, state } = offered(),
        strategy = new AnswerFoundingQuestion(game.rules, state),
        [question] = player
          .actions()
          .filter(
            (action): action is PantheonOffered =>
              action instanceof PantheonOffered
          );

      // The faith gone since it was asked.
      state.store(player).spend(state.store(player).value());

      expect(strategy.attempt(question!)).to.equal(true);
      expect(state.asked(player, 'pantheon')).to.equal(true);
    });
  });
});
