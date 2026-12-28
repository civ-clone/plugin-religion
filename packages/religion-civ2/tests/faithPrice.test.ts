import {
  Chieftain,
  Deity,
  Emperor,
  King,
  Prince,
  Warlord,
} from '@civ-clone/civ2-difficulty/Difficulties';
import AIClient from '@civ-clone/core-ai-client/AIClient';
import Client from '@civ-clone/core-client/Client';
import Effect from '@civ-clone/core-rule/Effect';
import Game from '@civ-clone/core-game/Game';
import Player from '@civ-clone/core-player/Player';
import Rank from '@civ-clone/core-power/Rules/Rank';
import ReligionState from '@civ-clone/religion/lib/state';
import { expect } from 'chai';
import { defaultGame } from '@civ-clone/core-game/defaultGame';
import registerFaithPrice from '../registerFaithPrice';
import '../index';

describe('What faith buys by difficulty, with Civilization II’s rules', (): void => {
  // A pantheon, a religion, a Missionary and a Great Prophet: 10, 150, 60 and 200 as listed.
  const listed = [10, 150, 60, 200],
    prices = (
      Level: typeof King | null,
      { human = false, turn = 1, humanLeads = true } = {}
    ): number[] => {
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

      while (game.turn.value() < turn) {
        game.turn.increment();
      }

      game.rules.register(
        new Rank(
          new Effect((candidate: Player): number =>
            (candidate === person) === humanLeads ? 2 : 1
          )
        )
      );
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
      defaultGame.rules.getById('religion-civ2:faith-price/difficulty')
    ).to.not.equal(null));

  it('should be more for a computer player below King, and less above it', (): void => {
    expect(prices(Chieftain)).to.eql([15, 225, 90, 300]);
    expect(prices(Warlord)).to.eql([13, 195, 78, 260]);
    expect(prices(Prince)).to.eql([12, 180, 72, 240]);
    expect(prices(King)).to.eql(listed);
    expect(prices(Emperor)).to.eql([9, 135, 54, 180]);
    expect(prices(Deity)).to.eql([8, 120, 48, 160]);
  });

  it('should be less above Warlord from turn 200, while a human leads', (): void => {
    expect(prices(Warlord, { turn: 200 })).to.eql([13, 195, 78, 260]);
    expect(prices(King, { turn: 199 })).to.eql(listed);
    expect(prices(King, { turn: 200 })).to.eql([8, 120, 48, 160]);
    expect(prices(King, { humanLeads: false, turn: 200 })).to.eql(listed);
  });

  it('should be what’s listed for a human at every level, and for everyone with no level', (): void => {
    for (const Level of [Chieftain, Warlord, Prince, King, Emperor, Deity]) {
      expect(prices(Level, { human: true, turn: 200 })).to.eql(listed);
    }

    expect(prices(null)).to.eql(listed);
  });
});
