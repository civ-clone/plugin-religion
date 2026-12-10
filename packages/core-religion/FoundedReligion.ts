import City from '@civ-clone/core-city/City';
import { DataObject } from '@civ-clone/core-data-object/DataObject';
import { EntityRegistry } from '@civ-clone/core-registry/EntityRegistry';
import Player from '@civ-clone/core-player/Player';
import { ReligionType } from './Religion';
import { defineExtension } from '@civ-clone/core-game/Extension';

/** A religion a player has founded: which, by whom, its holy city, and on which turn. */
export class FoundedReligion extends DataObject {
  static readonly transient = ['_foundedReligionRegistry'];

  private _founder: Player;
  private _foundedReligionRegistry: FoundedReligionRegistry;
  private _holyCity: City;
  private _religion: ReligionType;
  private _turn: number;

  constructor(
    religion: ReligionType,
    founder: Player,
    holyCity: City,
    turn: number,
    registry: FoundedReligionRegistry
  ) {
    super();

    this._religion = religion;
    this._founder = founder;
    this._holyCity = holyCity;
    this._turn = turn;
    this._foundedReligionRegistry = registry;

    this.addKey('founder', 'holyCity', 'religion', 'turn');
  }

  founder(): Player {
    return this._founder;
  }

  holyCity(): City {
    return this._holyCity;
  }

  registry(): FoundedReligionRegistry {
    return this._foundedReligionRegistry;
  }

  religion(): ReligionType {
    return this._religion;
  }

  turn(): number {
    return this._turn;
  }
}

export class FoundedReligionRegistry extends EntityRegistry<FoundedReligion> {
  constructor() {
    super(FoundedReligion);
  }

  /** The religion `player` founded, if any: a player founds one at most. */
  byFounder(player: Player): FoundedReligion | null {
    return (
      this.entries().find((founded) => founded.founder() === player) ?? null
    );
  }

  byReligion(religion: ReligionType): FoundedReligion | null {
    return (
      this.entries().find((founded) => founded.religion() === religion) ?? null
    );
  }
}

/** The religions founded in a game, saved with it. */
export const foundedReligions = defineExtension('core-religion:founded', {
  create: () => new FoundedReligionRegistry(),
  disposition: 'state',
  collaborator: '_foundedReligionRegistry',
});

export default FoundedReligion;
