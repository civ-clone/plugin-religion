import {
  Action as UnitActionRule,
  hasMovesLeft,
  isCurrentTile,
} from '@civ-clone/core-unit/Rules/Action';
import ActiveUnit from '@civ-clone/base-player-action-active-unit/ActiveUnit';
import BuildHolySite from './BuildHolySite';
import Built from '@civ-clone/core-tile-improvement/Rules/Built';
import CanImprove from '@civ-clone/base-unit-action-rules/lib/CanImprove';
import Criterion from '@civ-clone/core-rule/Criterion';
import Description from '@civ-clone/core-rule/Description';
import Effect from '@civ-clone/core-rule/Effect';
import Farmland from '@civ-clone/base-tile-improvement-farmland/Farmland';
import Faith from '@civ-clone/base-yield-faith/Faith';
import Game from '@civ-clone/core-game/Game';
import GreatProphet from './GreatProphet';
import { HOLY_SITE_FAITH } from './numbers';
import HolySite from './HolySite';
import Irrigation from '@civ-clone/base-tile-improvement-irrigation/Irrigation';
import Mine from '@civ-clone/base-tile-improvement-mine/Mine';
import { Low } from '@civ-clone/core-rule/Priorities';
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
import {
  clearYields,
  greatImprovementVetoes,
  registerGreatImprovements,
} from '@civ-clone/base-great-improvement/greatImprovements';
import { isGreatImprovement } from '@civ-clone/base-great-improvement/Improvements';
import { heldBy, holderOf } from '@civ-clone/core-territory/TileOwner';
import Tile from '@civ-clone/core-world/Tile';
import TileImprovement from '@civ-clone/core-tile-improvement/TileImprovement';
import TileYield from '@civ-clone/core-world/Rules/Yield';
import Unit from '@civ-clone/core-unit/Unit';
import Yield from '@civ-clone/core-yield/Yield';

/**
 * Whether `player` may have a Holy Site built on `tile` in `game`: a land tile one of their cities can work, not a
 *  city's own, with no Holy Site or great improvement (an Academy, say) on it yet. In a game with borders it's within
 *  the player's, as Civilization V's; in one without, a city's tiles stand in for those lands. It takes the place of any
 *  farming or mining there, as Civilization V's does; roads stay.
 */
export const holySiteAllowed =
  (game: Game, state: ReligionState) =>
  (player: Player, tile: Tile): boolean =>
    tile.isLand() &&
    game.cities.getByTile(tile) === null &&
    game.tileImprovements
      .getByTile(tile)
      .every(
        (improvement): boolean =>
          !(improvement instanceof HolySite) && !isGreatImprovement(improvement)
      ) &&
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
    isReplaced = (improvement: TileImprovement): boolean =>
      improvement instanceof Irrigation ||
      improvement instanceof Farmland ||
      improvement instanceof Mine,
    // Through the `Removed` rules, so that the map is told. A rule set without any has it taken off here.
    takeOff = (tile: Tile, improvement: TileImprovement): void => {
      game.rules.process(Removed, tile, improvement);

      if (game.tileImprovements.includes(improvement)) {
        game.tileImprovements.unregister(improvement);
      }

      clearYields(tile, game);
    },
    strategy = new PlaceHolySite(
      game.rules,
      game.landMasses,
      game.pathFinders,
      game.turn,
      game.workedTiles,
      state,
      allowed,
      (unit: Unit): boolean =>
        useMissionary.handles(new ActiveUnit(unit.player(), unit)),
      (tile: Tile): boolean =>
        !game.tileImprovements.getByTile(tile).some(isReplaced)
    );

  // One with too few cities to spread to builds instead, as it can't once it has spread.
  useMissionary.leaveTo((unit: Unit): boolean => strategy.couldBuild(unit));

  // A tile has the one or the other: a Holy Site takes the place of a Mine or Irrigation, those built there afterwards
  //  come off again, and a city founded on one takes it off. It can be pillaged, too. Also registers its class, so a
  //  save names it and the Civilopedia has a page for it.
  registerGreatImprovements(game, {
    prefix: 'religion',
    improvements: [HolySite],
  });

  // A game saved before a Holy Site took the place of what was on its tile may have both there still.
  game.engine.on('save:loaded', (): void =>
    game.tileImprovements
      .filter((improvement): boolean => improvement instanceof HolySite)
      .map((holySite): Tile => holySite.tile())
      .forEach((tile): void =>
        game.tileImprovements
          .getByTile(tile)
          .filter(isReplaced)
          .forEach((improvement): void => takeOff(tile, improvement))
      )
  );

  game.rules.register(
    // So that no worker is offered what would only come off again.
    ...greatImprovementVetoes(CanImprove, game, {
      prefix: 'religion',
      improvements: [HolySite],
    }),
    // A great person's improvement takes the place of a Holy Site, as it does of anything else that fills a tile.
    new Built(
      'religion:tile-improvement/built/replace-holy-site',
      new Low(),
      new Criterion((tile: Tile, improvement: TileImprovement): boolean =>
        isGreatImprovement(improvement)
      ),
      new Effect((tile: Tile): void =>
        game.tileImprovements
          .getByTile(tile)
          .filter((improvement): boolean => improvement instanceof HolySite)
          .forEach((holySite): void => takeOff(tile, holySite))
      )
    ),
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
