import {
  Chieftain,
  Deity,
  Demigod,
  Emperor,
  Monarch,
  Regent,
  Sid,
  Warlord,
} from '@civ-clone/civ3/difficulty/Difficulties';
import AIClient from '@civ-clone/core-ai-client/AIClient';
import Client from '@civ-clone/core-client/Client';
import Game from '@civ-clone/core-game/Game';
import Player from '@civ-clone/core-player/Player';
import ReligionState from '@civ-clone/religion/lib/state';
import { expect } from 'chai';
import { defaultGame } from '@civ-clone/core-game/defaultGame';
import registerFaithPrice from '../registerFaithPrice';
import '../index';

describe('What faith buys by difficulty, with Civilization III’s rules', function (): void {
  this.timeout(20000);

  // A pantheon, a religion, a Missionary and a Great Prophet: 10, 150, 60 and 200 as listed.
  const listed = [10, 150, 60, 200],
    prices = (Level: typeof Regent | null, human = false): number[] => {
      const game = new Game(),
        person = new Player(game.rules),
        computer = new Player(game.rules),
        state = new ReligionState(game, () => 1),
        player = human ? person : computer;

      game.players.register(computer, person);
      game.clients.register(new Client(person), new AIClient(computer));

      if (Level !== null) {
        game.difficulty.set(Level);
      }

      registerFaithPrice(game);

      return [
        state.pantheonCost(player),
        state.foundingCost(player),
        state.missionaryFaithCost(player),
        state.greatProphetFaith(player),
      ];
    };

  it('should be in the default game once the package is loaded', (): void =>
    expect(
      defaultGame.rules.getById('religion-civ3:faith-price/difficulty')
    ).to.not.equal(null));

  it('should be more for a computer player below Regent, and less above it', (): void => {
    expect(prices(Chieftain)).to.eql([20, 300, 120, 400]);
    expect(prices(Warlord)).to.eql([12, 180, 72, 240]);
    expect(prices(Regent)).to.eql(listed);
    expect(prices(Monarch)).to.eql([9, 135, 54, 180]);
    expect(prices(Emperor)).to.eql([8, 120, 48, 160]);
    expect(prices(Demigod)).to.eql([7, 105, 42, 140]);
    expect(prices(Deity)).to.eql([6, 90, 36, 120]);
    expect(prices(Sid)).to.eql([4, 60, 24, 80]);
  });

  it('should be what’s listed for a person at every level, and for everyone with no level', (): void => {
    [Chieftain, Regent, Sid].forEach((Level) =>
      expect(prices(Level, true)).to.eql(listed)
    );
    expect(prices(null)).to.eql(listed);
  });
});
