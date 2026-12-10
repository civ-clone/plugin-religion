import {
  Action as UnitActionRule,
  hasMovesLeft,
  isCurrentTile,
} from '@civ-clone/core-unit/Rules/Action';
import BuildHolySite from './BuildHolySite';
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
import Strategy from '@civ-clone/core-strategy/Strategy';
import Tile from '@civ-clone/core-world/Tile';
import TileYield from '@civ-clone/core-world/Rules/Yield';
import Unit from '@civ-clone/core-unit/Unit';
import Yield from '@civ-clone/core-yield/Yield';

/**
 * Whether `player` may have a Holy Site built on `tile` in `game`: a land square one of their cities can work, not a
 *  city's own square, with no Holy Site on it yet. Civ1 has no borders, so a city's squares stand in for Civilization
 *  V's lands. What else is on the square stays (a Mine, Irrigation, a Road): which of a rule set's improvements a Holy
 *  Site would take the place of, as Civilization V's does a farm or a mine, is the rule set's to say, and none says.
 */
export const holySiteAllowed =
  (game: Game, state: ReligionState) =>
  (player: Player, tile: Tile): boolean =>
    tile.isLand() &&
    game.cities.getByTile(tile) === null &&
    game.tileImprovements
      .getByTile(tile)
      .every((improvement): boolean => !(improvement instanceof HolySite)) &&
    state.cities(player).some((city): boolean => city.tiles().includes(tile));

/**
 * The Holy Site in `game`: a Great Prophet standing on a square its player may have one on can build it there, at once,
 *  and is used up, as Civilization V's; the square then gathers HOLY_SITE_FAITH faith for the city working it. A
 *  computer player's Great Prophet with no city to spread its religion to builds one (`PlaceHolySite`), from
 *  `priority` among their strategies, after the Missionary's.
 */
export const registerHolySite = (
  game: Game,
  state: ReligionState,
  priority: number
): void => {
  const allowed = holySiteAllowed(game, state),
    strategy = new PlaceHolySite(
      game.rules,
      game.cities,
      game.landMasses,
      game.pathFinders,
      game.turn,
      state,
      allowed
    );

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
