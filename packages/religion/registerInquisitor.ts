import {
  Action as UnitActionRule,
  hasMovesLeft,
} from '@civ-clone/core-unit/Rules/Action';
import BuyInquisitor from './Strategies/BuyInquisitor';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import ExtinguishHolyCity from './Strategies/ExtinguishHolyCity';
import ExtinguishReligion from './ExtinguishReligion';
import ExtinguishedHolyCity from './ExtinguishedHolyCity';
import FoundedReligion from '@civ-clone/core-religion/FoundedReligion';
import Game from '@civ-clone/core-game/Game';
import GreatProphet from './GreatProphet';
import HeresyRemoved from './Rules/HeresyRemoved';
import HolyCityExtinguished from './Rules/HolyCityExtinguished';
import IgnoresZoneOfControl from '@civ-clone/base-unit-trait-ignores-zone-of-control/IgnoresZoneOfControl';
import Inquisitor from './Inquisitor';
import NonCombatant from '@civ-clone/base-unit-trait-non-combatant/NonCombatant';
import PlayerAction from '@civ-clone/core-player/PlayerAction';
import Priority from '@civ-clone/core-rule/Priority';
import PriorityRule from '@civ-clone/core-strategy/Rules/Priority';
import ReligionState from './lib/state';
import RemoveHeresy from './RemoveHeresy';
import Strategy from '@civ-clone/core-strategy/Strategy';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
import UseInquisitor from './Strategies/UseInquisitor';
import City from '@civ-clone/core-city/City';
import { unitTraits } from '@civ-clone/core-unit/Rules/UnitTraits';
import { unitYield } from '@civ-clone/core-unit/Rules/Yield';

/**
 * The Inquisitor in `game`, which only faith buys (`ReligionState#purchasesIn`), what it does, and a Great Prophet's
 *  ending of a holy city its player has taken; with the computer players' strategies for each, from `priority` among
 *  theirs: before the Missionary's, and after enhancing.
 */
export const registerInquisitor = (
  game: Game,
  state: ReligionState,
  priority: number
): void => {
  const inOrBeside = new Criterion(
      (unit: Unit, to: Tile, from: Tile): boolean =>
        to === from || to.isNeighbourOf(from)
    ),
    // The city at `tile` whose other religions `unit` could remove: its player's own, with someone in it who follows
    //  one.
    cleansable = (unit: Unit, tile: Tile): City | null => {
      const city = game.cities.getByTile(tile),
        religion = state.religionOfUnit(unit);

      return city !== null &&
        !city.destroyed() &&
        religion !== null &&
        city.player() === unit.player() &&
        state.otherReligions(city, religion).length > 0
        ? city
        : null;
    },
    // The religion whose holy city, at `tile`, `unit`'s player has taken and `unit` could end being that.
    extinguishable = (unit: Unit, tile: Tile): FoundedReligion | null => {
      const city = game.cities.getByTile(tile);

      return city === null || city.player() !== unit.player()
        ? null
        : state.takenHolyCityOf(city);
    },
    strategies: Strategy[] = [
      new BuyInquisitor(game.rules, game.landMasses, state),
      new UseInquisitor(
        game.rules,
        game.landMasses,
        game.pathFinders,
        game.turn,
        state
      ),
      new ExtinguishHolyCity(
        game.rules,
        game.landMasses,
        game.pathFinders,
        game.turn,
        state
      ),
    ];

  game.classes.register(Inquisitor, ExtinguishedHolyCity);

  game.rules.register(
    ...unitYield(Inquisitor, 0, 1, 2, 1),
    // As the Missionary's.
    ...unitTraits(
      'religion:unit/trait',
      Inquisitor,
      NonCombatant,
      IgnoresZoneOfControl
    ),
    new UnitActionRule(
      'religion:unit/action/remove-heresy',
      hasMovesLeft,
      new Criterion((unit: Unit): boolean => unit instanceof Inquisitor),
      inOrBeside,
      new Criterion(
        (unit: Unit, to: Tile): boolean => cleansable(unit, to) !== null
      ),
      new Effect(
        (unit: Unit, to: Tile, from: Tile): RemoveHeresy =>
          new RemoveHeresy(
            from,
            to,
            unit,
            cleansable(unit, to)!,
            state.religionOfUnit(unit)!,
            game.rules
          )
      )
    ),
    // Every other religion's hold on the city goes, what Missionaries have spread included. A holy city stays one: it
    //  goes on pressing its own religion on itself.
    new HeresyRemoved(
      'religion:unit/heresy-removed',
      new Effect((unit: Unit, city: City, religion: FoundedReligion): void => {
        state.removeHeresy(city, religion);
        unit.destroy();
      })
    ),
    new UnitActionRule(
      'religion:unit/action/extinguish-religion',
      hasMovesLeft,
      new Criterion((unit: Unit): boolean => unit instanceof GreatProphet),
      inOrBeside,
      new Criterion(
        (unit: Unit, to: Tile): boolean => extinguishable(unit, to) !== null
      ),
      // Whose followers there would take up its player's, which one who founded none hasn't.
      new Criterion(
        (unit: Unit): boolean => state.religionOf(unit.player()) !== null
      ),
      // One that has spread its religion can only spread it.
      new Criterion((unit: Unit): boolean => state.unspent(unit)),
      new Effect(
        (unit: Unit, to: Tile, from: Tile): ExtinguishReligion =>
          new ExtinguishReligion(
            from,
            to,
            unit,
            game.cities.getByTile(to)!,
            extinguishable(unit, to)!,
            game.rules
          )
      )
    ),
    // It's that religion's holy city no more, for good, and those in it who followed it follow the prophet's.
    new HolyCityExtinguished(
      'religion:unit/holy-city-extinguished',
      new Effect((unit: Unit, city: City, religion: FoundedReligion): void => {
        state.extinguish(city, religion, state.religionOfUnit(unit)!);
        unit.destroy();
      })
    ),
    ...strategies.map(
      (strategy) =>
        new PriorityRule(
          `religion:strategy/priority/${strategy.constructor.name}`,
          new Criterion(
            (_: PlayerAction, candidate: Strategy): boolean =>
              candidate === strategy
          ),
          new Effect((): Priority => new Priority(priority - 0.5))
        )
    )
  );

  game.strategies.register(...strategies);
};

export default registerInquisitor;
