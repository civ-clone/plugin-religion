import FaithStore, { faithStores } from '../FaithStore';
import { Game } from '@civ-clone/core-game/Game';
import Player from '@civ-clone/core-player/Player';
import { expect } from 'chai';
import { gameForLoad } from '@civ-clone/core-save-game/gameForLoad';
import { hydrate } from '@civ-clone/core-save-game/hydrate';
import { registerClasses } from '@civ-clone/core-save-game/registerClasses';
import { save } from '@civ-clone/core-save-game/save';

const PLUGINS = { '@civ-clone/base-yield-faith': 'test' };

const gameWithFaith = (): { game: Game; player: Player } => {
  const game = new Game();

  game.engine.registerPlugins(PLUGINS);
  registerClasses(game);
  game.classes.register(FaithStore);

  // In no registry here: it is saved because the store refers to it.
  const player = new Player(game.rules);

  game.extension(faithStores).forPlayer(player).add(12);

  return { game, player };
};

describe('FaithStore', (): void => {
  it('should make a player`s store the first time it is asked for, and the same one after', (): void => {
    const game = new Game(),
      player = new Player(game.rules),
      store = game.extension(faithStores).forPlayer(player);

    expect(store.value()).to.equal(0);
    expect(game.extension(faithStores).forPlayer(player)).to.equal(store);
    expect(game.extension(faithStores).entries()).to.eql([store]);
  });

  it('should keep a store for each player apart', (): void => {
    const game = new Game(),
      stores = game.extension(faithStores),
      [first, second] = [new Player(game.rules), new Player(game.rules)];

    stores.forPlayer(first).add(3);

    expect(stores.forPlayer(first).value()).to.equal(3);
    expect(stores.forPlayer(second).value()).to.equal(0);
  });

  it('should be saved, and loaded into a game made from the one saved, with its registry', (): void => {
    const { game } = gameWithFaith(),
      file = save(game, { name: 'test', createdAt: 0 }),
      loaded = gameForLoad(game);

    expect(file.registries['base-yield-faith:stores']).to.have.length(1);

    hydrate(file, loaded);

    const [restored] = loaded.extension(faithStores).entries(),
      player = restored.player();

    expect(restored.value()).to.equal(12);
    expect(player).to.be.instanceOf(Player);
    expect(restored.registry()).to.equal(loaded.extension(faithStores));
    expect(loaded.extension(faithStores).forPlayer(player)).to.equal(restored);
  });

  it('should write nothing for a game that never asked for a store', (): void => {
    const game = new Game();

    game.engine.registerPlugins(PLUGINS);
    registerClasses(game);

    expect(
      save(game, { name: 'test', createdAt: 0 }).registries
    ).to.not.have.property('base-yield-faith:stores');
  });
});

describe('FaithStore#spend', (): void => {
  it('should spend only what the store has', (): void => {
    const game = new Game(),
      store = game.extension(faithStores).forPlayer(new Player(game.rules));

    store.add(5);

    expect(store.spend(6)).to.equal(false);
    expect(store.value()).to.equal(5);
    expect(store.spend(5)).to.equal(true);
    expect(store.value()).to.equal(0);
  });
});
