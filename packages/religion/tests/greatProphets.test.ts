import {
  CHOSEN_VOICE_DISCOUNT_PERCENT,
  GREAT_PROPHET_FAITH,
  greatProphetPrice,
} from '../numbers';
import { PROPHET_NAME_MAX_LENGTH, prophetNames } from '../prophetNames';
import ProphetsBorn, { prophetsBorn } from '../ProphetsBorn';
import { ChosenVoiceBelief } from '@civ-clone/base-religion-beliefs/Beliefs';
import City from '@civ-clone/core-city/City';
import Effect from '@civ-clone/core-rule/Effect';
import FoundedReligion, {
  foundedReligions,
} from '@civ-clone/core-religion/FoundedReligion';
import Game from '@civ-clone/core-game/Game';
import GreatProphet from '../GreatProphet';
import GreatProphetPrice from '../Rules/GreatProphetPrice';
import HeldBelief from '@civ-clone/core-religion/HeldBelief';
import Missionary from '../Missionary';
import Player from '@civ-clone/core-player/Player';
import Religion from '@civ-clone/core-religion/Religion';
import ReligionState, { stateOf } from '../lib/state';
import { expect } from 'chai';
import { gameForLoad } from '@civ-clone/core-save-game/gameForLoad';
import { hydrate } from '@civ-clone/core-save-game/hydrate';
import register from '../registerRules';
import { registerClasses } from '@civ-clone/core-save-game/registerClasses';
import { save } from '@civ-clone/core-save-game/save';

class TestReligion extends Religion {}

let ids = 0;

const cityOf = (player: Player): City => {
  const id = ++ids;

  return Object.assign(Object.create(City.prototype), {
    destroyed: (): boolean => false,
    id: (): string => `City-${id}`,
    player: (): Player => player,
    tile: (): object => ({}),
  }) as City;
};

const setUp = () => {
  const game = new Game();

  register(game);

  const player = new Player(game.rules),
    other = new Player(game.rules);

  return {
    city: cityOf(player),
    game,
    other,
    player,
    state: stateOf(game) as ReligionState,
    theirs: cityOf(other),
  };
};

describe('Great Prophets', (): void => {
  describe('what each costs', (): void => {
    it('should be 200, then 300, then what the two before cost together', (): void => {
      expect([0, 1, 2, 3, 4, 5].map(greatProphetPrice)).to.eql([
        200, 300, 500, 800, 1300, 2100,
      ]);
    });

    it('should rise with each born of a player’s faith, and not with one given, or another player’s', (): void => {
      const { city, other, player, state, theirs } = setUp();

      expect(state.greatProphetFaith(player)).to.equal(GREAT_PROPHET_FAITH);

      state.bearProphet(city, true);
      state.bearProphet(city, false);

      expect(state.greatProphetFaith(player)).to.equal(300);
      expect(state.greatProphetFaith(other)).to.equal(GREAT_PROPHET_FAITH);

      state.bearProphet(theirs, true);
      state.bearProphet(city, true);

      expect(state.greatProphetFaith(player)).to.equal(500);
      expect(state.greatProphetFaith(other)).to.equal(300);
    });

    it('should be a quarter less with Chosen Voice', (): void => {
      const { city, game, player, state } = setUp(),
        religion = new FoundedReligion(
          TestReligion,
          player,
          city,
          1,
          game.extension(foundedReligions)
        ),
        held = state.heldBeliefs();

      game.extension(foundedReligions).register(religion);
      held.register(new HeldBelief(religion, ChosenVoiceBelief, held));

      expect(CHOSEN_VOICE_DISCOUNT_PERCENT).to.equal(25);

      const costs = [0, 1, 2, 3].map((): number => {
        const cost = state.greatProphetFaith(player);

        state.bearProphet(city, true);

        return cost;
      });

      expect(costs).to.eql([150, 225, 375, 600]);
    });

    it('should be as another rule set’s rule says, whenever it is registered', (): void => {
      const { game, player, state } = setUp();

      game.rules.register(
        new GreatProphetPrice(
          'test:great-prophet/price',
          new Effect((_: Player, had: number): number => 50 + had)
        )
      );

      expect(state.greatProphetFaith(player)).to.equal(50);
    });
  });

  describe('names', (): void => {
    it('should each be its own, short enough for a unit', (): void => {
      expect(new Set(prophetNames).size).to.equal(prophetNames.length);
      expect(
        prophetNames.filter((name) => name.length > PROPHET_NAME_MAX_LENGTH)
      ).to.eql([]);
    });

    it('should be given in turn to every player’s, no two the same, until they run out', (): void => {
      const { city, state, theirs } = setUp(),
        names = prophetNames.map((_, index) =>
          state.bearProphet(index % 2 ? city : theirs, index % 3 === 0).name()
        );

      expect(names).to.eql(prophetNames);
      expect(state.bearProphet(city, true).name()).to.equal(null);
    });

    it('should be kept by one that changes hands, but not a name its player gave it', (): void => {
      const { city, other, state } = setUp(),
        named = state.bearProphet(city, true),
        renamed = state.bearProphet(city, true),
        missionary = new Missionary(
          city,
          city.player(),
          city.tile(),
          (state as unknown as { _game: Game })._game.rules
        );

      renamed.setName('Bob');
      missionary.setName(prophetNames[5]);
      [named, renamed, missionary].forEach((unit) => unit.transfer(other));

      expect(named.name()).to.equal(prophetNames[0]);
      expect(renamed.name()).to.equal(null);
      expect(missionary.name()).to.equal(null);
    });
  });

  it('should be counted in a save, so prices and names go on from there, and none in one from before', (): void => {
    const gameToSave = (): Game => {
        const game = new Game();

        game.engine.registerPlugins({ '@civ-clone/religion': 'test' });
        registerClasses(game);
        game.classes.register(ProphetsBorn);

        return game;
      },
      game = gameToSave(),
      player = new Player(game.rules);

    game.extension(prophetsBorn).add(player, true);
    game.extension(prophetsBorn).add(player, false);

    const loaded = gameForLoad(game);

    hydrate(save(game, { createdAt: 0, name: 'test' }), loaded);

    const born = loaded.extension(prophetsBorn),
      [restored] = born.entries();

    expect(born.total()).to.equal(2);
    expect(born.ofFaith(restored.player())).to.equal(1);
    expect(restored.registry()).to.equal(born);

    // None born, as in a save from before they were counted, writes nothing.
    const empty = gameToSave();

    expect(
      save(empty, { createdAt: 0, name: 'test' }).registries[
        'religion:prophets-born'
      ] ?? []
    ).to.eql([]);
    expect(empty.extension(prophetsBorn).ofFaith(player)).to.equal(0);
  });

  it('should be a class a save names', (): void => {
    expect(GreatProphet.prototype).to.be.instanceOf(Missionary);
    expect(setUp().game.classes.get('ProphetsBorn')).to.equal(ProphetsBorn);
  });
});
