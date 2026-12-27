import Action from '@civ-clone/core-unit/Action';
import City from '@civ-clone/core-city/City';
import Errand from './Errand';
import FoundedReligion from '@civ-clone/core-religion/FoundedReligion';
import Inquisitor from '../Inquisitor';
import { LandMassRegistry } from '@civ-clone/core-world/LandMassRegistry';
import { PathFinderRegistry } from '@civ-clone/core-world-path/PathFinderRegistry';
import ReligionState from '../lib/state';
import RemoveHeresy from '../RemoveHeresy';
import { RuleRegistry } from '@civ-clone/core-rule/RuleRegistry';
import Tile from '@civ-clone/core-world/Tile';
import Turn from '@civ-clone/core-turn-based-game/Turn';
import Unit from '@civ-clone/core-unit/Unit';

/**
 * A computer player's Inquisitor removes other religions from the nearest of their cities on its land that is worth it
 *  (`ReligionState#worthCleansing`), and with none that is, or that it can reach, stands guard: in their holy city, or else in the nearest of their
 *  cities following its religion, that no other Inquisitor of theirs guards. One of another's religion than the one they
 *  founded, which would remove their own, is left to the set's strategies.
 */
export class UseInquisitor extends Errand {
  private _landMasses: LandMassRegistry;
  private _state: ReligionState;

  constructor(
    ruleRegistry: RuleRegistry,
    landMasses: LandMassRegistry,
    pathFinders: PathFinderRegistry,
    turn: Turn,
    state: ReligionState
  ) {
    super(ruleRegistry, pathFinders, turn);

    this._landMasses = landMasses;
    this._state = state;
  }

  protected runs(unit: Unit): boolean {
    if (!(unit instanceof Inquisitor)) {
      return false;
    }

    const religion = this._state.religionOfUnit(unit),
      own = this._state.religionOf(unit.player());

    return religion !== null && (own === null || own === religion);
  }

  protected act(unit: Unit): Action | null {
    const religion = this._state.religionOfUnit(unit)!;

    for (const city of this.cities(unit)) {
      const tile = city.tile();

      if (
        (tile === unit.tile() || tile.isNeighbourOf(unit.tile())) &&
        this._state.worthCleansing(city, religion)
      ) {
        const action = unit
          .actions(tile)
          .find((action) => action instanceof RemoveHeresy);

        if (action !== undefined) {
          return action;
        }
      }
    }

    return null;
  }

  protected places(unit: Unit): Tile[][] {
    const religion = this._state.religionOfUnit(unit)!,
      holyCity = this._state.holyCityOf(religion),
      cities = this.cities(unit),
      posts = this.posts(unit, religion, cities);

    return [
      cities.filter((city) => this._state.worthCleansing(city, religion)),
      posts.filter((city) => city === holyCity),
      posts,
    ].map((kind) => kind.map((city) => city.tile()));
  }

  protected stays(unit: Unit): boolean {
    return this.cities(unit).some((city) => city.tile() === unit.tile());
  }

  // Where it would stand guard, nearest first.
  private posts(unit: Unit, religion: FoundedReligion, cities: City[]): City[] {
    const holyCity = this._state.holyCityOf(religion);

    return cities.filter(
      (city) =>
        (city === holyCity || this._state.majority(city) === religion) &&
        !this._state
          .guards(city)
          .some(
            (guard) =>
              guard !== unit && this._state.religionOfUnit(guard) === religion
          )
    );
  }

  // Its player's cities on its land, nearest first.
  private cities(unit: Unit): City[] {
    const land = this._landMasses.getByTile(unit.tile());

    return land === null
      ? []
      : this._state
          .cities(unit.player())
          .filter((city) => this._landMasses.getByTile(city.tile()) === land)
          .sort(
            (a, b) =>
              a.tile().distanceFrom(unit.tile()) -
              b.tile().distanceFrom(unit.tile())
          );
  }
}

export default UseInquisitor;
