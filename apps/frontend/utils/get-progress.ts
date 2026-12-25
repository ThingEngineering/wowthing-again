import find from 'lodash/find';

import { covenantFeatureOrder, covenantMap } from '@/data/covenant';
import { factionIdMap } from '@/data/faction';
import { garrisonBuildingIcon, garrisonTrees, garrisonUnlockQuests } from '@/data/garrison';
import { GarrisonType } from '@/enums/garrison-type';
import { ProgressDataType } from '@/enums/progress-data-type';
import { QuestStatus } from '@/enums/quest-status';
import { wowthingData } from '@/shared/stores/data';
import { userState } from '@/user-home/state/user';
import { leftPad, toNiceNumber } from '@/utils/formatting';
import type {
    Character,
    CharacterShadowlandsCovenant,
    CharacterShadowlandsCovenantFeature,
} from '@/types';
import type {
    ManualDataProgressCategory,
    ManualDataProgressData,
    ManualDataProgressGroup,
} from '@/types/data/manual';
import type { StaticDataCharacterRace } from '@/shared/stores/static/types';
import { classByArmorTypeString } from '@/data/character-class';

export interface ProgressInfo {
    datas: ManualDataProgressData[];
    descriptionText: Record<number, string>;
    have: number;
    icon: string;
    inProgress: number;
    missingRequired: boolean;
    nameOverride: Record<number, string>;
    showCurrency: number;
    showReputation: number;
    statuses: QuestStatus[];
    total: number;
}

export default function getProgress(
    character: Character,
    category: ManualDataProgressCategory,
    group: ManualDataProgressGroup,
    countAccountWide = true
): ProgressInfo {
    let have = 0;
    let inProgress = 0;
    let missingRequired = false;
    let showCurrency = 0;
    let total = 0;
    let icon = '';
    const showReputation = 0;

    let datas: ManualDataProgressData[];
    let statuses: QuestStatus[] = [];
    const descriptionText: Record<number, string> = {};
    const nameOverride: Record<number, string> = {};

    const characterRace = wowthingData.static.characterRaceById.get(character.raceId);

    let skipRequiredQuests = false;
    if (category.name === 'Garrisons' && group.name === 'Pet Quest') {
        const garrison = character.garrisons?.[GarrisonType.WarlordsOfDraenor];
        if (garrison?.level === 3) {
            skipRequiredQuests = true;
        }
    }

    if (
        character.level >= (category.minimumLevel || 0) &&
        character.level >= (group.minimumLevel || 0) &&
        (skipRequiredQuests ||
            ((category.requiredQuestIds.length === 0 ||
                checkCharacterQuestIds(character.id, category.requiredQuestIds)) &&
                ((group.requiredQuestIds?.length || 0) === 0 ||
                    checkCharacterQuestIds(character.id, group.requiredQuestIds))))
    ) {
        if (group.type === 'dragon-racing') {
            datas = [];
            for (const data of group.data[0]) {
                const times = data.description.split(' ').map((n) => parseInt(n) * 1000);
                const bestTime = character.currencies?.[data.ids[0]]?.quantity || 0;

                if (bestTime === 0 || bestTime > times[0]) {
                    datas.push({
                        ids: data.ids,
                        name: `:bronze-medal: ${data.name}`,
                        type: data.type,
                        value: 999999,
                    });
                } else {
                    have++;
                }

                if (bestTime === 0 || bestTime > times[1]) {
                    datas.push({
                        ids: data.ids,
                        name: `:silver-medal: ${data.name}`,
                        type: data.type,
                        value: times[0],
                    });
                } else {
                    have++;
                }

                datas.push({
                    ids: data.ids,
                    name: `:gold-medal: ${data.name}`,
                    type: data.type,
                    value: times[1],
                });
            }
        } else if (group.type === 'campaign') {
            datas = [];
            const lookupKey = group.lookup === 'faction' ? factionIdMap[character.faction] : 0;
            const campaign = wowthingData.static.campaignById.get(group.data[lookupKey][0].ids[0]);

            for (const questLineId of campaign.questLineIds) {
                const questLine = wowthingData.static.questLineById.get(questLineId);
                if (!questLine) {
                    console.warn('bad questLine?', campaign.id, questLineId);
                    return;
                }

                datas.push({
                    ids: questLine.questIds,
                    name: questLine.name,
                    type: ProgressDataType.Quest,
                    value: questLine.questIds.length,
                });
                // descriptionText[index] = `${haveQuests} / ${totalQuests}`;
            }
        } else if (group.type === 'questline') {
            datas = [];

            const lookupKey = getDataLookup(group, character, characterRace);
            for (const thing of group.data[lookupKey] || []) {
                const questLine = wowthingData.static.questLineById.get(thing.ids[0]);
                if (!questLine) {
                    console.warn('bad questLine?', thing.ids);
                    return;
                }

                datas.push({
                    ids: questLine.questIds,
                    name: questLine.name,
                    type: ProgressDataType.Quest,
                    value: questLine.questIds.length,
                });
            }
        } else {
            const lookupKey = getDataLookup(group, character, characterRace);
            datas = group.data[lookupKey];

            if (group.lookup === 'covenant' && datas) {
                icon = covenantMap[character.shadowlands.covenantId].icon;
            }
        }

        if (datas?.length > 0) {
            if (group.type === 'dragon-racing') {
                total = group.data[0].reduce((a, b) => a + 1 + b.description.split(' ').length, 0);
            } else if (datas[0].type === ProgressDataType.GarrisonTree) {
                total = datas.reduce((a, b) => a + b.value, 0);
            } else {
                total = datas.filter(
                    (data) =>
                        data.name !== 'separator' &&
                        (countAccountWide || data.type !== ProgressDataType.AccountQuest)
                ).length;
            }

            statuses = datas.map(() => QuestStatus.NotStarted);
            for (let dataIndex = 0; dataIndex < datas.length; dataIndex++) {
                let status = QuestStatus.NotStarted;

                const data = datas[dataIndex];
                if (data.name === 'separator') {
                    continue;
                }

                if (['accountQuest', 'quest'].includes(group.type) && !data.name) {
                    nameOverride[dataIndex] =
                        wowthingData.quests.questById.get(data.ids[0])?.name ||
                        `Quest #${data.ids[0]}`;
                }

                let haveThis = false;
                if (group.type === 'quest' || group.type === 'accountQuest') {
                    haveThis =
                        (group.type === 'quest' &&
                            checkCharacterQuestIds(character.id, data.ids)) ||
                        (group.type === 'accountQuest' && checkAccountQuestIds(data.ids));

                    const progressQuest = userState.quests.characterById
                        .get(character.id)
                        ?.progressQuestByKey?.get(`q${data.ids[0]}`);

                    if (progressQuest) {
                        status = QuestStatus.InProgress;
                    }

                    // `inProgress` isn't well named, it's really "completed but not turned in"
                    if (group.name === 'Delves') {
                        if (
                            progressQuest &&
                            progressQuest.objectives[0] &&
                            progressQuest.objectives[0].have === progressQuest.objectives[0].need
                        ) {
                            inProgress++;
                            status = QuestStatus.InProgress;
                        }
                    }
                } else if (group.type === 'campaign' || group.type === 'questline') {
                    const questStatuses = data.ids.map((questId) =>
                        userState.quests.characterById.get(character.id)?.hasQuestById?.has(questId)
                    );
                    const haveQuests = questStatuses.filter((v) => !!v).length;
                    haveThis = questStatuses.at(-1);

                    descriptionText[dataIndex] = `${haveQuests} / ${data.ids.length}`;

                    // if there's only one campaign/questline, use its data for overall
                    if (datas.length === 1) {
                        total = data.ids.length;
                        have = haveQuests - (haveThis ? 1 : 0);
                    } else if (group.type === 'questline') {
                        total = datas.reduce((acc, d) => acc + d.ids.length, 0);
                        have =
                            datas.reduce(
                                (acc, d) =>
                                    acc +
                                    d.ids
                                        .map((questId) =>
                                            userState.quests.characterById
                                                .get(character.id)
                                                ?.hasQuestById?.has(questId)
                                        )
                                        .filter((has) => has).length,
                                0
                            ) - (haveThis ? 1 : 0);
                    }
                } else if (group.type === 'item') {
                    haveThis = data.ids.some((id) => character.getItemCount(id) > 0);
                } else if (group.type === 'dragon-racing') {
                    const bestTime = character.currencies?.[data.ids[0]]?.quantity || 0;
                    if (bestTime > 0) {
                        haveThis = bestTime <= data.value;
                        if (data.value < 999999) {
                            descriptionText[dataIndex] =
                                `${Math.floor(bestTime / 1000)}.${bestTime % 1000}s / ${data.value / 1000}s`;
                        } else {
                            descriptionText[dataIndex] =
                                `${Math.floor(bestTime / 1000)}.${bestTime % 1000}s`;
                        }
                    } else if (data.value < 999999) {
                        descriptionText[dataIndex] = `${data.value / 1000}s`;
                    }
                } else if (group.type === 'mixed') {
                    switch (data.type) {
                        case ProgressDataType.Achievement: {
                            haveThis = userState.achievements.achievementEarnedById.has(
                                data.ids[0]
                            );
                            break;
                        }

                        case ProgressDataType.AddonAchievement: {
                            const cheev =
                                userState.achievements.addonAchievements?.[character.id]?.[
                                    data.ids[0]
                                ];
                            if (cheev) {
                                if (cheev.earned) {
                                    haveThis = true;
                                } else if (data.ids.length === 2) {
                                    haveThis =
                                        (cheev.criteria?.[data.ids[1]] || 0) >= (data.value || 1);
                                } else if (data.description && data.value) {
                                    // TODO do this properly
                                    let have: number;
                                    if (data.ids[0] === 11160) {
                                        have = (cheev.criteria || []).reduce(
                                            (a, b) => a + Math.min(1, b),
                                            0
                                        );
                                    } else {
                                        have = (cheev.criteria || []).reduce((a, b) => a + b, 0);
                                    }

                                    descriptionText[dataIndex] = data.description
                                        .replace('%1', have.toString())
                                        .replace('%2', data.value.toString());
                                }
                            } else if (data.description && data.value) {
                                descriptionText[dataIndex] = data.description
                                    .replace('%1', have.toString())
                                    .replace('%2', data.value.toString());
                            }
                            break;
                        }

                        case ProgressDataType.Always: {
                            haveThis = true;
                            break;
                        }

                        case ProgressDataType.Criteria: {
                            const criteria = (
                                userState.achievements.criteriaById.get(data.ids[0]) || []
                            ).filter(([characterId]) => characterId === character.id);
                            haveThis = criteria.length === 1 && criteria[0][1] >= (data.value || 1);
                            break;
                        }

                        case ProgressDataType.HonorLevel: {
                            haveThis = userState.general.honorLevel >= data.value;
                            break;
                        }

                        case ProgressDataType.Item: {
                            haveThis = data.ids.some((id) => character.getItemCount(id) > 0);
                            nameOverride[dataIndex] =
                                wowthingData.items.items.get(data.ids[0])?.name ||
                                `Item #${data.ids[0]}`;
                            break;
                        }

                        case ProgressDataType.Quest: {
                            haveThis = checkCharacterQuestIds(character.id, data.ids);
                            nameOverride[dataIndex] =
                                wowthingData.quests.questById.get(data.ids[0])?.name ||
                                data.name ||
                                `Quest #${data.ids[0]}`;
                            break;
                        }

                        case ProgressDataType.Quests: {
                            const haveQuests = data.ids.map((questId) =>
                                checkCharacterQuestIds(character.id, [questId])
                            );
                            const haveCount = haveQuests.filter((have) => have).length;
                            const questName =
                                wowthingData.quests.questById.get(data.ids[0])?.name ||
                                data.name ||
                                `Quest #${data.ids[0]}`;

                            haveThis = haveQuests.at(-1);
                            nameOverride[dataIndex] =
                                `[${leftPad(haveCount, 2, '0')}/${leftPad(haveQuests.length, 2, '0')}] ${questName}`;

                            break;
                        }

                        case ProgressDataType.QuestLine: {
                            const questLine = wowthingData.static.questLineById.get(data.ids[0]);
                            if (!questLine) {
                                console.warn('bad questLine?', data.ids);
                                break;
                            }

                            const haveQuests = questLine.questIds.map((questId) =>
                                checkCharacterQuestIds(character.id, [questId])
                            );
                            const haveCount = haveQuests.filter((have) => have).length;

                            haveThis = haveQuests.at(-1);
                            nameOverride[dataIndex] =
                                `[${leftPad(haveCount, 2, '0')}/${leftPad(haveQuests.length, 2, '0')}] ${questLine.name}`;

                            break;
                        }

                        case ProgressDataType.AccountQuest: {
                            haveThis = checkAccountQuestIds(data.ids);
                            nameOverride[dataIndex] =
                                wowthingData.quests.questById.get(data.ids[0])?.name ||
                                data.name ||
                                `Quest #${data.ids[0]}`;
                            break;
                        }

                        case ProgressDataType.SpellKnown: {
                            haveThis = character.knownSpells?.includes(data.ids[0]);
                            break;
                        }

                        case ProgressDataType.SpentCyphers: {
                            showCurrency = 1979; // Cyphers of the First Ones
                            const spent = getSpentCyphers(character);
                            haveThis = spent >= (data.value || 0);
                            if (!haveThis) {
                                descriptionText[dataIndex] =
                                    `${toNiceNumber(spent)} / ${toNiceNumber(data.value)}`;
                            }
                            break;
                        }

                        case ProgressDataType.AddonQuest: {
                            const quest = userState.quests.characterById
                                .get(character.id)
                                ?.progressQuestByKey?.get(`q${data.value}`);
                            if (quest) {
                                haveThis = quest.status === QuestStatus.Completed;
                                have = haveThis
                                    ? total - 1
                                    : quest.objectives.reduce((a, b) => a + b.have, 0);
                            }
                            break;
                        }

                        case ProgressDataType.GarrisonTree: {
                            const talent = character.garrisonTrees?.[data.ids[0]]?.[data.ids[1]];
                            if (talent?.[0] > 0) {
                                have += data.value - 1;
                                haveThis = talent[0] >= data.value;
                            }

                            descriptionText[dataIndex] = `Rank ${talent?.[0] || 0}/${data.value}`;
                            showCurrency = 1904; // Tower Knowledge

                            break;
                        }

                        case ProgressDataType.SlCovenant: {
                            const covenant =
                                character.shadowlands?.covenants?.[
                                    data.ids[0] === 0
                                        ? character.shadowlands?.covenantId
                                        : data.ids[0]
                                ];
                            if (
                                covenant &&
                                (covenant.conductor?.rank > 0 ||
                                    covenant.missions?.rank > 0 ||
                                    covenant.transport?.rank > 0 ||
                                    covenant.unique?.rank > 0)
                            ) {
                                const [featureKey, , featureMaxRank] =
                                    covenantFeatureOrder[data.value - 1];
                                const charBuilding = covenant[
                                    featureKey as keyof CharacterShadowlandsCovenant
                                ] as CharacterShadowlandsCovenantFeature;

                                if (data.ids[0] === 0) {
                                    icon = covenantMap[character.shadowlands.covenantId].icon;
                                }

                                have = charBuilding?.rank || 0;

                                if (charBuilding?.researchEnds > 0) {
                                    // const ends: DateTime = DateTime.fromSeconds(charBuilding.researchEnds)
                                    // if (ends <= now) {
                                    have++;
                                    // }
                                    // else {
                                    //     const duration = toNiceDuration(ends.diff($timeStore).toMillis())
                                    //     return `${feature.rank + 1} in<br><span class="status-shrug">${duration}</span>`
                                    // }
                                }

                                total = featureMaxRank;
                                descriptionText[dataIndex] = `Rank ${have}/${total}`;
                            } else {
                                have = -1;
                                total = -1;
                            }
                            break;
                        }

                        case ProgressDataType.WodGarrison: {
                            const garrison = character.garrisons?.[GarrisonType.WarlordsOfDraenor];

                            // Garrison level
                            if (data.value === undefined) {
                                if (garrison?.level > 0) {
                                    have = garrison.level;
                                    total = 3;
                                } else {
                                    if (
                                        checkCharacterQuestIds(character.id, garrisonUnlockQuests)
                                    ) {
                                        have = 1;
                                        total = 3;
                                    } else {
                                        have = -1;
                                        total = 0;
                                    }
                                }
                            } else if (garrison) {
                                const building = find(
                                    garrison.buildings,
                                    (building) => building.plotId === data.ids[0]
                                );

                                if (building) {
                                    have = building.rank;
                                    total = 3;
                                    descriptionText[dataIndex] = `Rank ${have}`;
                                    icon = garrisonBuildingIcon[building.buildingId];
                                    nameOverride[dataIndex] = building.name;
                                } else {
                                    if (garrison.level >= data.value) {
                                        have = -1;
                                    }
                                    total = 0;
                                }
                            } else {
                                total = 0;
                            }
                            break;
                        }

                        default:
                            console.log('UNKNOWN PROGRESS TYPE', data);
                            break;
                    }
                }

                if (haveThis) {
                    status = QuestStatus.Completed;
                    if (countAccountWide || data.type !== ProgressDataType.AccountQuest) {
                        have++;
                    }
                } else if (!haveThis && data.required === true) {
                    missingRequired = true;
                }

                statuses[dataIndex] = status;
            }
        }
    }

    return {
        datas,
        descriptionText,
        have,
        icon,
        inProgress,
        missingRequired,
        nameOverride,
        showCurrency,
        showReputation,
        statuses,
        total,
    };
}

function checkAccountQuestIds(questIds: number[]) {
    return questIds.some((questId) => userState.quests.anyCharacterHasById.has(questId));
}

function checkCharacterQuestIds(characterId: number, questIds: number[]) {
    return questIds.some((id) =>
        userState.quests.characterById.get(characterId)?.hasQuestById?.has(id)
    );
}

function getDataLookup(
    group: ManualDataProgressGroup,
    character: Character,
    characterRace: StaticDataCharacterRace
) {
    switch (group.lookup) {
        case 'armor':
            return Object.entries(classByArmorTypeString)
                .filter(([, classIds]) => classIds.includes(character.classId))
                .map(([armorType]) => armorType)[0];

        case 'class':
            return wowthingData.static.characterClassById.get(character.classId).slug;

        case 'covenant':
            return character.shadowlands?.covenantId;

        case 'faction':
            return factionIdMap[character.faction];

        case 'faction-class':
            return `${factionIdMap[character.faction]}-${wowthingData.static.characterClassById.get(character.classId).slug}`;

        case 'race':
            return characterRace.slug;

        default:
            return 0;
    }
}

function getSpentCyphers(character: Character): number {
    const characterTree = character.garrisonTrees?.[garrisonTrees.cypherResearch.id];
    if (characterTree) {
        let total = 0;
        for (const tier of garrisonTrees.cypherResearch.tiers) {
            for (const talent of tier) {
                if (talent === null) {
                    continue;
                }

                const rank = characterTree[talent.id]?.[0] || 0;
                for (let i = 0; i < rank; i++) {
                    total += talent.costs[i];
                }
            }
        }
        return total;
    }
    return 0;
}
