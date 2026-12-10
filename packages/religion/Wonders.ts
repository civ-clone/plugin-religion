import Wonder from '@civ-clone/core-wonder/Wonder';

// The add-on's religious Wonders, each built once in the world, with Civilization V's effects adapted
//  (`registerWonders`). Their names are their own: no engine class is called any of them.

/** Stonehenge: gathers faith in its city each turn. */
export class Stonehenge extends Wonder {}

/** The Great Mosque of Djenné: Missionaries and Great Prophets of its city spread their religion once more. */
export class GreatMosqueOfDjenne extends Wonder {}

/** Hagia Sophia: a Great Prophet is born in its city when it is completed. */
export class HagiaSophia extends Wonder {}

/** Borobudur: Missionaries appear in its city when it is completed. */
export class Borobudur extends Wonder {}
