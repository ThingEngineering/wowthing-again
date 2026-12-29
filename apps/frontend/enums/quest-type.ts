export enum QuestType {
    Group = 1,
    Pvp = 41,
    Raid = 62,
    Dungeon = 81,
    Legendary = 83,
    Heroic = 85,
    Raid10 = 88,
    Raid25 = 89,
    Scenario = 98,
}

export const instanceQuestTypes = [
    QuestType.Raid,
    QuestType.Dungeon,
    QuestType.Raid10,
    QuestType.Raid25,
    QuestType.Scenario,
];
