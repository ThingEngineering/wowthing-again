import { QuestFlags } from '@/enums/quest-flags';

export interface RawQuests {
    areaNames: Record<number, string>;
    categoryNames: Record<number, string>;
    rawQuests: DataQuestArray[];
}

export class DataQuests {
    public areaNames: RawQuests['areaNames'];
    public categoryNames: RawQuests['categoryNames'];

    public questById: Map<number, DataQuest> = new Map();
    public questIdsByAreaId: Map<number, number[]> = new Map();
    public questIdsByCategoryId: Map<number, number[]> = new Map();
}

export class DataQuest {
    constructor(
        public id: number,
        public flags: QuestFlags,
        public areaId: number,
        public categoryId: number,
        public typeId: number,
        public minimumLevel: number,
        public maximumLevel: number,
        public name: string
    ) {}

    get isDaily(): boolean {
        return (this.flags & QuestFlags.Daily) > 0;
    }
    get isWeekly(): boolean {
        return (this.flags & QuestFlags.Weekly) > 0;
    }
    get isAllianceOnly(): boolean {
        return (this.flags & QuestFlags.AllianceOnly) > 0;
    }
    get isHordeOnly(): boolean {
        return (this.flags & QuestFlags.HordeOnly) > 0;
    }
}
export type DataQuestArray = ConstructorParameters<typeof DataQuest>;
