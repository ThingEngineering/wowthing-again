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
        public flags: number,
        public areaId: number,
        public categoryId: number,
        public minimumLevel: number,
        public maximumLevel: number,
        public name: string
    ) {}
}
export type DataQuestArray = ConstructorParameters<typeof DataQuest>;
