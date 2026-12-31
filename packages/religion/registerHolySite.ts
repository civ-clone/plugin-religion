import {
  Action as UnitActionRule,
  hasMovesLeft,
  isCurrentTile,
} from '@civ-clone/core-unit/Rules/Action';
import ActiveUnit from '@civ-clone/base-player-action-active-unit/ActiveUnit';
import BuildHolySite from './BuildHolySite';
import City from '@civ-clone/core-city/City';
import Created from '@civ-clone/core-city/Rules/Created';
import Criterion from '@civ-clone/core-rule/Criterion';
import Description from '@civ-clone/core-rule/Description';
import Effect from '@civ-clone/core-rule/Effect';
import Faith from '@civ-clone/base-yield-faith/Faith';
import Game from '@civ-clone/core-game/Game';
import GreatProphet from './GreatProphet';
import { HOLY_SITE_FAITH } from './numbers';
import HolySite from './HolySite';
import { Land } from '@civ-clone/core-terrain/Types';
import PlaceHolySite from './Strategies/PlaceHolySite';
import PlayerAction from '@civ-clone/core-player/PlayerAction';
import Player from '@civ-clone/core-player/Player';
import Priority from '@civ-clone/core-rule/Priority';
import PriorityRule from '@civ-clone/core-strategy/Rules/Priority';
import ReligionState from './lib/state';
import Removed from '@civ-clone/core-tile-improvement/Rules/Removed';
import Strategy from '@civ-clone/core-strategy/Strategy';
import UseMissionary from './Strategies/UseMissionary';
import { heldBy, holderOf } from '@civ-clone/core-territory/TileOwner';
import Tile from '@civ-clone/core-world/Tile';
import TileYield from '@civ-clone/core-world/Rules/Yield';
import Unit from '@civ-clone/core-unit/Unit';
import Yield from '@civ-clone/core-yield/Yield';

/**
 * Whether `player` may have a Holy Site built on `tile` in `game`: a land square one of their cities can work, not a
 *  city's own square, with no Holy Site on it yet. In a game with borders it's within the player's, as Civilization V's;
 *  in one without, a city's squares stand in for those lands. What else is on the square stays (a Mine, Irrigation, a
 *  Road): which of a rule set's improvements a Holy Site would take the place of, as Civilization V's does a farm or a
 *  mine, is the rule set's to say, and none says.
 */
export const holySiteAllowed =
  (game: Game, state: ReligionState) =>
  (player: Player, tile: Tile): boolean =>
    tile.isLand() &&
    game.cities.getByTile(tile) === null &&
    game.tileImprovements
      .getByTile(tile)
      .every((improvement): boolean => !(improvement instanceof HolySite)) &&
    state.cities(player).some(
      (city): boolean =>
        city.tiles().includes(tile) &&
        // In a game with borders, a city works only what its player holds.
        (heldBy(city) === null || holderOf(tile) === player)
    );

/**
 * The Holy Site in `game`: a Great Prophet standing on a square its player may have one on can build it there, at once,
 *  and is used up, as Civilization V's; the square then gathers HOLY_SITE_FAITH faith for the city working it. A
 *  computer player's Great Prophet that `useMissionary`, the Missionary's strategy, has nothing for builds one
 *  (`PlaceHolySite`), from `priority` among their strategies, after the Missionary's.
 */
export const registerHolySite = (
  game: Game,
  state: ReligionState,
  priority: number,
  useMissionary: UseMissionary
): void => {
  const allowed = holySiteAllowed(game, state),
    strategy = new PlaceHolySite(
      game.rules,
      game.landMasses,
      game.pathFinders,
      game.turn,
      game.workedTiles,
      state,
      allowed,
      (unit: Unit): boolean =>
        useMissionary.handles(new ActiveUnit(unit.player(), unit))
    );

  // One with too few cities to spread to builds instead, as it can't once it has spread.
  useMissionary.leaveTo((unit: Unit): boolean => strategy.couldBuild(unit));

  game.classes.register(HolySite);
  // Its class, as a rule set's own are, so a save names it and the Civilopedia has a page for it. No `Available` rule
  //  offers it, so no other unit builds one.
  game.availableTileImprovements.register(HolySite);

  game.rules.register(
    new UnitActionRule(
      'religion:unit/action/build-holy-site',
      hasMovesLeft,
      isCurrentTile,
      new Criterion((unit: Unit): boolean => unit instanceof GreatProphet),
      // One that has spread its religion can only spread it.
      new Criterion((unit: Unit): boolean => state.unspent(unit)),
      new Criterion((unit: Unit, to: Tile): boolean =>
        allowed(unit.player(), to)
      ),
      new Effect(
        (unit: Unit, to: Tile, from: Tile): BuildHolySite =>
          new BuildHolySite(from, to, unit, game.rules)
      )
    ),
    // Any player's city working it gathers its faith: one that takes the city, or works the square from another city,
    //  as well as its builder.
    new TileYield(
      'religion:tile/yield/holy-site',
      new Criterion((tile: Tile): boolean =>
        game.tileImprovements
          .getByTile(tile)
          .some((improvement): boolean => improvement instanceof HolySite)
      ),
      new Effect((): Yield => new Faith(HOLY_SITE_FAITH, 'religion:holy-site')),
      new Description({
        type: 'improvement_yield',
        subject: Land,
        yield: Faith,
        value: HOLY_SITE_FAITH,
        improvement: HolySite,
      })
    ),
    // A city founded on a Holy Site takes it off the square, as Civ1's does a Fortress, through the `Removed` rules so
    //  the square is redrawn: the city's own square is always worked, and would gather its faith for nothing. Taken off
    //  here too under a rule set with no `Removed` rules.
    new Created(
      'religion:city/created/remove-holy-site',
      new Effect((city: City): void =>
        game.tileImprovements
          .getByTile(city.tile())
          .filter((improvement): boolean => improvement instanceof HolySite)
          .forEach((holySite): void => {
            game.rules.process(Removed, city.tile(), holySite);

            if (game.tileImprovements.includes(holySite)) {
              game.tileImprovements.unregister(holySite);
              city.tile().clearYieldCache(null);
            }
          })
      )
    ),
    new PriorityRule(
      'religion:strategy/priority/PlaceHolySite',
      new Criterion(
        (action: PlayerAction, candidate: Strategy): boolean =>
          candidate === strategy
      ),
      new Effect((): Priority => new Priority(priority))
    )
  );

  game.strategies.register(strategy);
};

export default registerHolySite;
