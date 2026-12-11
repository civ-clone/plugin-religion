import * as PantheonBeliefs from '@civ-clone/base-pantheon-beliefs/Beliefs';
import * as ReligionBeliefs from '@civ-clone/base-religion-beliefs/Beliefs';
import Pantheon, { pantheons } from '@civ-clone/core-religion/Pantheon';
import { Game } from '@civ-clone/core-game/Game';
import Player from '@civ-clone/core-player/Player';
import { expect } from 'chai';
import { gameForLoad } from '@civ-clone/core-save-game/gameForLoad';
import { hydrate } from '@civ-clone/core-save-game/hydrate';
import registerPantheonBeliefs from '@civ-clone/base-pantheon-beliefs/registerBeliefs';
import registerReligionBeliefs from '@civ-clone/base-religion-beliefs/registerBeliefs';
import { registerClasses } from '@civ-clone/core-save-game/registerClasses';
import { save } from '@civ-clone/core-save-game/save';
import { typeNameOf } from '@civ-clone/core-data-object/DataObject';

// Each belief class's name before it was named with its kind, as saves made then name it.
const before: [string, Function][] = [
  ['HearthSpirits', PantheonBeliefs.HearthSpiritsBelief],
  ['WanderingTeachers', PantheonBeliefs.WanderingTeachersBelief],
  ['SacredFlame', PantheonBeliefs.SacredFlameBelief],
  ['SteadfastHearts', PantheonBeliefs.SteadfastHeartsBelief],
  ['Devotion', ReligionBeliefs.DevotionBelief],
  ['Fervour', ReligionBeliefs.FervourBelief],
  ['Pilgrimage', ReligionBeliefs.PilgrimRoadsBelief],
  ['Sanctuary', ReligionBeliefs.SanctuaryBelief],
];

const gameWithBeliefs = (): Game => {
  const game = new Game();

  game.engine.registerPlugins({ '@civ-clone/religion': 'test' });
  registerClasses(game);
  registerPantheonBeliefs(game);
  registerReligionBeliefs(game);

  return game;
};

describe('belief names', (): void => {
  it('should name every belief with its kind', (): void => {
    [
      ...Object.values(PantheonBeliefs),
      ...Object.values(ReligionBeliefs),
    ].forEach((belief) => expect(typeNameOf(belief)).to.match(/Belief$/));
  });

  it('should load what a save names by a belief’s old name as that belief', (): void => {
    const game = gameWithBeliefs();

    before.forEach(([name, belief]) =>
      expect(game.classes.get(name)).to.equal(belief)
    );
  });

  it('should load a pantheon saved before its belief was renamed', (): void => {
    const game = gameWithBeliefs(),
      registry = game.extension(pantheons);

    registry.register(
      new Pantheon(
        new Player(game.rules),
        PantheonBeliefs.HearthSpiritsBelief,
        1,
        registry
      )
    );

    // As the save was written before the rename: the belief by its old name.
    const file = JSON.parse(
        JSON.stringify(save(game, { name: 'test', createdAt: 0 })).replace(
          /"HearthSpiritsBelief"/g,
          '"HearthSpirits"'
        )
      ),
      loaded = gameForLoad(game);

    expect(JSON.stringify(file)).not.to.contain('HearthSpiritsBelief');

    hydrate(file, loaded);

    const [restored] = loaded.extension(pantheons).entries();

    expect(restored.belief()).to.equal(PantheonBeliefs.HearthSpiritsBelief);
  });
});
