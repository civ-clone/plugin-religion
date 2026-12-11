import FoundingAsked, { foundingAsked } from '../FoundingAsked';
import { Game } from '@civ-clone/core-game/Game';
import Player from '@civ-clone/core-player/Player';
import ReligionState from '../lib/state';
import register from '../registerRules';
import { expect } from 'chai';
import { gameForLoad } from '@civ-clone/core-save-game/gameForLoad';
import { hydrate } from '@civ-clone/core-save-game/hydrate';
import { registerClasses } from '@civ-clone/core-save-game/registerClasses';
import { save } from '@civ-clone/core-save-game/save';
import City from '@civ-clone/core-city/City';
import { FIRST_PANTHEON_COST } from '../numbers';
import FoundPantheon from '@civ-clone/core-religion/FoundPantheon';
import PantheonOffered from '@civ-clone/core-religion/PantheonOffered';
import PlayerAction from '@civ-clone/core-player/PlayerAction';
import PlayerActionRule from '@civ-clone/core-player/Rules/Action';
import { WanderingTeachersBelief } from '@civ-clone/base-pantheon-beliefs/Beliefs';
import { pantheonBeliefs } from '@civ-clone/core-religion/BeliefRegistry';
import { stateOf } from '../lib/state';

const PLUGINS = { '@civ-clone/religion': 'test' };

// A game the add-on's classes can be saved from and loaded into.
const gameToSave = (): Game => {
  const game = new Game();

  game.engine.registerPlugins(PLUGINS);
  registerClasses(game);
  game.classes.register(FoundingAsked);

  return game;
};

describe('FoundingAsked', (): void => {
  it('should be saved once a player says not now, and loaded, so the player isn’t asked again', (): void => {
    const game = gameToSave(),
      state = new ReligionState(game, () => 1),
      // In no registry here: it is saved because the record refers to it.
      player = new Player(game.rules);

    expect(state.asked(player, 'pantheon')).to.equal(false);

    state.answered(player, 'pantheon');

    const file = save(game, { name: 'test', createdAt: 0 }),
      loaded = gameForLoad(game);

    expect(file.registries['religion:founding-asked']).to.have.length(1);

    hydrate(file, loaded);

    const loadedState = new ReligionState(loaded, () => 1),
      [restored] = loaded.extension(foundingAsked).entries(),
      restoredPlayer = restored.player();

    expect(restoredPlayer).to.be.instanceOf(Player);
    expect(restoredPlayer).not.to.equal(player);
    expect(restored.registry()).to.equal(loaded.extension(foundingAsked));
    expect(loadedState.asked(restoredPlayer, 'pantheon')).to.equal(true);
    // Asked about one, not the other.
    expect(loadedState.asked(restoredPlayer, 'religion')).to.equal(false);
  });

  it('should leave a loaded player who said not now the standing offer, not the question', (): void => {
    const game = gameToSave(),
      state = new ReligionState(game, () => 1),
      player = new Player(game.rules);

    state.answered(player, 'pantheon');

    const file = save(game, { name: 'test', createdAt: 0 }),
      loaded = gameForLoad(game);

    hydrate(file, loaded);
    register(loaded);

    const restoredPlayer = loaded
        .extension(foundingAsked)
        .entries()[0]
        .player(),
      loadedState = stateOf(loaded) as ReligionState,
      stranger = new Player(loaded.rules),
      // A city, and the faith: everything else a pantheon needs.
      ready = (owner: Player): void => {
        loaded.cities.register(
          Object.assign(Object.create(City.prototype), {
            destroyed: (): boolean => false,
            id: (): string => `City-${loaded.cities.length}`,
            player: (): Player => owner,
            tile: (): object => ({}),
          }) as City
        );
        loadedState.store(owner).add(FIRST_PANTHEON_COST);
      },
      offered = (to: Player): string[] =>
        loaded.rules
          .get(PlayerActionRule)
          .filter((rule) => rule.validate(to))
          .flatMap((rule) => rule.process(to) as PlayerAction[])
          .map((action) => action.constructor.name);

    loaded.extension(pantheonBeliefs).register(WanderingTeachersBelief);
    ready(restoredPlayer);
    ready(stranger);

    expect(offered(restoredPlayer)).to.include(FoundPantheon.name);
    expect(offered(restoredPlayer)).not.to.include(PantheonOffered.name);
    // Whereas a player never asked is asked.
    expect(offered(stranger)).to.include(PantheonOffered.name);
    expect(offered(stranger)).not.to.include(FoundPantheon.name);
  });

  it('should keep one record for each player and kind', (): void => {
    const game = new Game(),
      state = new ReligionState(game, () => 1),
      player = new Player(game.rules);

    state.answered(player, 'religion');
    state.answered(player, 'religion');

    expect(game.extension(foundingAsked).entries()).to.have.length(1);
  });

  it('should write nothing for a game no one was asked in, as one saved before it was, which asks every player', (): void => {
    const game = gameToSave(),
      state = new ReligionState(game, () => 1),
      player = new Player(game.rules);

    // Asking makes the registry, empty: it isn't written.
    expect(state.asked(player, 'pantheon')).to.equal(false);

    const file = save(game, { name: 'test', createdAt: 0 });
    expect(file.registries).to.not.have.property('religion:founding-asked');

    const loaded = gameForLoad(game);

    hydrate(file, loaded);

    expect(loaded.extension(foundingAsked).entries()).to.eql([]);
  });

  it('should be registered among the classes a save names, by the add-on', (): void => {
    const game = new Game();

    register(game);

    expect(game.classes.get('FoundingAsked')).to.equal(FoundingAsked);
  });
});
