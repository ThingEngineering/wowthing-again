import { DateTime } from 'luxon';

import { callingQuestToHoliday, holidayIds, worldQuestToHoliday } from '@/data/holidays';
import { emissaryQuestToHoliday } from '@/data/reputation';
import { Expansion } from '@/enums/expansion';
import { Region } from '@/enums/region';
import { settingsState } from '@/shared/state/settings.svelte';
import { timeState } from '@/shared/state/time.svelte';
import { wowthingData } from '@/shared/stores/data';
import { userState } from '@/user-home/state/user';
import { dynamicDataStore } from '@/user-home/stores/dynamicData.svelte';
import { enumValues } from '@/utils/enum-values';
import { getNumberKeyedEntries } from '@/utils/get-number-keyed-entries';
import type { StaticDataHoliday } from '@/shared/stores/static/types';

export type ActiveHoliday = {
    holiday: StaticDataHoliday;
    startDateIndex: number;
    startDate: DateTime;
    endDate: DateTime;
    soon?: boolean;
};
export type ActiveHolidayMap = Record<number, ActiveHoliday>;

class ActiveHolidays {
    allRegions = $derived.by(() => {
        const ret: Record<number, ActiveHolidayMap> = {};

        const currentTime = timeState.time;
        const fakeStartTime = currentTime.plus({ days: 2 });

        for (const region of enumValues(Region)) {
            const activeHolidays: ActiveHolidayMap = (ret[region] = {});
            const setActive = (holiday: StaticDataHoliday, data: ActiveHoliday) => {
                for (const [holidayEnum, [nameIds, descriptionIds]] of getNumberKeyedEntries(
                    holidayIds
                )) {
                    const actualDescriptionIds = descriptionIds || [];
                    if (nameIds.length === 0 && actualDescriptionIds.length === 0) {
                        continue;
                    }

                    if (
                        (nameIds.length === 0 || nameIds.includes(holiday.nameId)) &&
                        (actualDescriptionIds.length === 0 ||
                            actualDescriptionIds.includes(holiday.descriptionId))
                    ) {
                        activeHolidays[holidayEnum] = data;
                    }
                }
            };

            const holidayRegionMask = 1 << (region - 1);
            const filteredHolidays = Array.from(wowthingData.static.holidayById.values()).filter(
                (holiday) =>
                    holiday.durations.length > 0 &&
                    (holiday.regionMask === 0 || (holiday.regionMask & holidayRegionMask) > 0)
            );

            for (const holiday of filteredHolidays) {
                // const taskKeys = wowthingData.static.holidayIdToKeys.get(holiday.id);
                // if (!taskKeys || taskKeys.every((key) => activeHolidays[key])) {
                //     continue;
                // }

                for (
                    let startDateIndex = 0;
                    startDateIndex < holiday.startDates.length;
                    startDateIndex++
                ) {
                    const initialStartDate = holiday.startDates[startDateIndex];
                    const startDate = changeToRegion(region, initialStartDate);

                    // Repeats, duration0 is duration and duration1 is time between
                    if (holiday.looping === 1) {
                        let actualStartDate = startDate;
                        let escapeCounter = 0;
                        while (actualStartDate < currentTime) {
                            escapeCounter++;
                            if (escapeCounter > 1000) {
                                console.error('looping holiday took WAY too long!', holiday);
                                break;
                            }

                            const endDate = actualStartDate.plus({ hours: holiday.durations[0] });
                            if (endDate > currentTime) {
                                const holidayData = {
                                    holiday,
                                    startDateIndex,
                                    startDate: actualStartDate,
                                    endDate,
                                };
                                setActive(holiday, holidayData);
                                break;
                            }

                            actualStartDate = endDate.plus({ hours: holiday.durations[1] });
                        }
                    } else {
                        const actualStartDate =
                            holiday.durations.length > 1
                                ? startDate.plus({ hours: holiday.durations[0] })
                                : startDate;
                        const endDate = actualStartDate.plus({
                            hours: holiday.durations[holiday.durations.length - 1],
                        });

                        if (actualStartDate < fakeStartTime && endDate > currentTime) {
                            const holidayData = {
                                holiday,
                                startDateIndex,
                                startDate: actualStartDate,
                                endDate,
                                soon: actualStartDate > currentTime,
                            };
                            setActive(holiday, holidayData);
                            break;
                        }
                    }
                }
            }

            // fake holidays for emissary quests
            const dynamicData = dynamicDataStore.getCached(region);
            for (const [expansion, quests] of getNumberKeyedEntries(dynamicData.emissaryQuests)) {
                const validQuests = quests.filter((eq) => eq.expiresAt > currentTime);

                for (const validQuest of validQuests) {
                    const emissaryHoliday =
                        expansion === Expansion.Shadowlands
                            ? callingQuestToHoliday[validQuest.questId]
                            : emissaryQuestToHoliday[validQuest.questId];
                    if (emissaryHoliday) {
                        activeHolidays[emissaryHoliday] = {
                            holiday: null,
                            startDateIndex: -1,
                            startDate: validQuest.expiresAt.minus({ days: 3 }),
                            endDate: validQuest.expiresAt,
                            soon: false,
                        };
                    } else {
                        console.warn('invalid holiday?', {
                            emissaryQuest: validQuest,
                            emissaryHoliday,
                        });
                    }
                }
            }

            // fake holidays for world quests
            for (const worldQuests of Object.values(dynamicData.worldQuests)) {
                for (const worldQuest of worldQuests) {
                    const [worldQuestHoliday, minusTime] =
                        worldQuestToHoliday[worldQuest.questId] || [];
                    if (worldQuestHoliday) {
                        activeHolidays[worldQuestHoliday] = {
                            holiday: null,
                            startDateIndex: -1,
                            startDate: worldQuest.expires.minus(minusTime),
                            endDate: worldQuest.expires,
                            soon: false,
                        };
                    }
                }
            }
        }

        return ret;
    });

    value = $derived.by(() => {
        // console.time('activeHolidays');

        const allRegions = userState.general.allRegions || [];
        if (allRegions.length === 0) {
            return {} as ActiveHolidayMap;
        }

        const holidayRegion =
            allRegions.length > 1 && allRegions.includes(settingsState.value.general.holidayRegion)
                ? settingsState.value.general.holidayRegion
                : allRegions[0];

        const activeHolidays = this.allRegions[holidayRegion];

        // console.timeEnd('activeHolidays');

        return activeHolidays;
    });
}

export const activeHolidays = new ActiveHolidays();

export function changeToRegion(region: Region, value: DateTime<boolean>) {
    // 1am US time -> 1am <region>> time -> back to system time :|
    if (region === Region.EU) {
        return value.setZone('Europe/Paris', { keepLocalTime: true });
    } else {
        // TODO: Region.KR, Region.TW
        return value;
    }
}
