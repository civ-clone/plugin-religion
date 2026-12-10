import { ReligionType } from './Religion';
import { defineExtension } from '@civ-clone/core-game/Extension';

/** The religions a game can found, in the order they're offered. A package of religions registers its own. */
export class ReligionRegistry {
  private _religions: ReligionType[] = [];

  entries(): ReligionType[] {
    return [...this._religions];
  }

  register(...religions: ReligionType[]): void {
    religions
      .filter((religion) => !this._religions.includes(religion))
      .forEach((religion) => this._religions.push(religion));
  }
}

/** Each game's religions: classes, which a save names (`FoundedReligion#religion`) and `game.classes` resolves. */
export const religions = defineExtension('core-religion:religions', {
  create: () => new ReligionRegistry(),
  disposition: 'classes',
});

export default ReligionRegistry;
