import {
  Chieftain,
  Emperor,
  King,
  Prince,
  Warlord,
} from '@civ-clone/civ1-difficulty/Difficulties';
import AIClient from '@civ-clone/core-ai-client/AIClient';
import Client from '@civ-clone/core-client/Client';
import Effect from '@civ-clone/core-rule/Effect';
import Game from '@civ-clone/core-game/Game';
import Player from '@civ-clone/core-player/Player';
import Rank from '@civ-clone/core-power/Rules/Rank';
import ReligionState from '@civ-clone/religion/lib/state';
import YearRule from '@civ-clone/core-game-year/Rules/Year';
import { expect } from 'chai';
import registerFaithPrice from '../registerFaithPrice';

describe('What faith buys by difficulty', (): void => {
  // A pantheon, a religion, a Missionary and a Great Prophet: 10, 150, 60 and 200 as listed.
  const listed = [10, 150, 60, 200],
    prices = (
      Level: typeof King | null,
      { human = false, year = -4000, humanLeads = true } = {}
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

      game.rules.register(
        new YearRule(new Effect((): number => year)),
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

  it('should be more for a computer player on the easier levels, and less on Emperor', (): void => {
    expect(prices(Chieftain)).to.eql([16, 240, 96, 320]);
    expect(prices(Warlord)).to.eql([14, 210, 84, 280]);
    expect(prices(Prince)).to.eql([12, 180, 72, 240]);
    expect(prices(King)).to.eql(listed);
    expect(prices(Emperor)).to.eql([8, 120, 48, 160]);
  });

  it('should be less from AD on Prince and above, while a human leads', (): void => {
    expect(prices(Chieftain, { year: 1 })).to.eql([16, 240, 96, 320]);
    expect(prices(Warlord, { year: 1 })).to.eql([14, 210, 84, 280]);
    expect(prices(Prince, { year: 1 })).to.eql(listed);
    expect(prices(King, { year: 1 })).to.eql([8, 120, 48, 160]);
    expect(prices(Emperor, { year: 1 })).to.eql([6, 90, 36, 120]);
    expect(prices(King, { humanLeads: false, year: 1 })).to.eql(listed);
  });

  it('should be what’s listed for a human at every level, and for everyone with no level', (): void => {
    for (const Level of [Chieftain, Warlord, Prince, King, Emperor]) {
      expect(prices(Level, { human: true, year: 1 })).to.eql(listed);
    }

    expect(prices(null)).to.eql(listed);
  });
});
