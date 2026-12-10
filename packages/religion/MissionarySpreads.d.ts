import { DataObject } from '@civ-clone/core-data-object/DataObject';
import { EntityRegistry } from '@civ-clone/core-registry/EntityRegistry';
import Unit from '@civ-clone/core-unit/Unit';
/** How many times a missionary has spread its religion: it is used up after as many as it may (`ReligionState#spreadsOf`). */
export declare class MissionarySpreads extends DataObject {
    static readonly transient: string[];
    private _missionarySpreadsRegistry;
    private _unit;
    private _used;
    constructor(unit: Unit, registry: MissionarySpreadsRegistry, used?: number);
    registry(): MissionarySpreadsRegistry;
    unit(): Unit;
    use(): number;
    used(): number;
}
export declare class MissionarySpreadsRegistry extends EntityRegistry<MissionarySpreads> {
    constructor();
    forUnit(unit: Unit): MissionarySpreads;
}
export declare const missionarySpreads: import("@civ-clone/core-game/Extension").Extension<MissionarySpreadsRegistry>;
export default MissionarySpreads;
