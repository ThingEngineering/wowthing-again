import { get } from 'svelte/store';

import { Constants } from '@/data/constants';
import { dungeonMap } from '@/data/dungeon';
import { QuestStatus } from '@/enums/quest-status';
import { timeState } from '@/shared/state/time.svelte';
import { wowthingData } from '@/shared/stores/data';
import { lazyStore } from '@/stores/lazy';
import { userState } from '@/user-home/state/user';
import { leftPad } from '@/utils/formatting';
import { getCharacterRested } from '@/utils/get-character-rested';
import { getNextWeeklyReset } from '@/utils/get-next-reset';
import getProgress from '@/utils/get-progress';
import getRaidVaultItemLevel from '@/utils/get-raid-vault-item-level';
import { getVaultItemLevel } from '@/utils/mythic-plus';
import { getDungeonLevel } from '@/utils/mythic-plus/get-dungeon-level';
import { getWorldTier } from '@/utils/vault/get-world-tier';
import type { Character } from '@/types';

const MAX_TIME = 2 ** 31 * 1000;

const reverseMap = Object.fromEntries(
    ['abcdefghijklmnopqrstuvwxyz', 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', '0123456789'].flatMap((s) => {
        const forward = s.split('');
        const backward = forward.slice(0);
        backward.reverse();

        const result = [];
        for (let i = 0; i < forward.length; i++) {
            result.push([forward[i], backward[i]]);
        }
        return result;
    })
);

export function homeSort(char: Character, sortingBy: string, isReversed: boolean): string {
    const result = internalHomeSort(char, sortingBy);
    return isReversed
        ? result
              .split('')
              .map((c) => reverseMap[c] || c)
              .join('')
        : result;
}

function internalHomeSort(char: Character, sortingBy: string): string {
    const padValue = (places: number, max: number, value: number) =>
        leftPad(max - Math.floor(value), places, '0');

    if (sortingBy === 'gold') {
        return padValue(8, 10_000_000, char.gold);
    } else if (sortingBy === 'anima') {
        return padValue(7, 1_000_000, char.animaFromItems);
    } else if (sortingBy === 'bagSpace') {
        return padValue(4, 1_000, char.bagSlotsFree);
    } else if (sortingBy === 'bestItemLevel') {
        return padValue(
            5,
            10_000,
            Math.floor(parseFloat(char.bestItemLevels?.[char.activeSpecId]?.[0] || '0.0') * 10)
        );
    } else if (sortingBy === 'itemLevel') {
        return padValue(
            5,
            10_000,

            Math.floor(parseFloat(char.calculatedItemLevel || '0.0') * 10)
        );
    } else if (sortingBy === 'lastSeenAddon') {
        return padValue(13, MAX_TIME, char.lastSeenAddon?.toMillis() || 0);
    } else if (sortingBy === 'currentLocation') {
        // adding two spaces makes it sort before " > blah"
        return char.currentLocation + '  ' || 'ZZZZZ';
    } else if (sortingBy === 'hearthLocation') {
        // adding two spaces makes it sort before " > blah"
        return char.hearthLocation + '  ' || 'ZZZZZ';
    } else if (sortingBy === 'keystone') {
        if (char.level === Constants.characterMaxLevel && char.weekly?.keystoneScannedAt) {
            const resetTime = getNextWeeklyReset(char.weekly.keystoneScannedAt, char.realm.region);
            if (resetTime > timeState.slowTime) {
                return (
                    padValue(3, 100, char.weekly?.keystoneLevel || 0) +
                    (dungeonMap[char.weekly?.keystoneDungeon]?.abbreviation || 'ZZ')
                );
            }
        }

        return '100|ZZ';
    } else if (sortingBy === 'mythicPlusScore') {
        const season = Constants.mythicPlusSeason;
        const rating = char.mythicPlusSeasonScores?.[season] || char.raiderIo?.[season]?.all || 0;
        return padValue(6, 100_000, rating * 10);
    } else if (sortingBy === 'professionCooldowns') {
        const cooldownData = get(lazyStore).characters[char.id].professionCooldowns;
        return padValue(
            3,
            100,
            cooldownData.total > 0 ? (cooldownData.have / cooldownData.total) * 100 : -1
        );
        // } else if (sortBy === 'professionWorkOrders') {
        //     const orderData = lazyStore.characters[char.id].professionWorkOrders;
        //     return padValue(3, 10, (orderData.total > 0 ? orderData.have : -1));
    } else if (sortingBy === 'restedExperience') {
        if (char.level === Constants.characterMaxLevel) {
            return '999';
        } else {
            const [rested] = getCharacterRested(timeState.time, char);
            return padValue(3, 999, parseInt(rested));
        }
    } else if (sortingBy === 'statsSpeed') {
        return padValue(5, 99999, char.movementSpeed.total * 100);
    } else if (sortingBy === 'vaultMythicPlus') {
        if (char.weekly?.vault?.generatedRewards) {
            return '000|000|000';
        } else if (char.hasVaultRewards) {
            return '000|000|001';
        }

        const progress = char.isMaxLevel ? char.weekly?.vault?.dungeonProgress : [];
        const levels = [
            getVaultItemLevel(getDungeonLevel(progress?.[0]))[0] || progress?.[0]?.progress || 0,
            getVaultItemLevel(getDungeonLevel(progress?.[1]))[0] || progress?.[1]?.progress || 0,
            getVaultItemLevel(getDungeonLevel(progress?.[2]))[0] || progress?.[2]?.progress || 0,
        ];
        return [
            padValue(3, 900, levels[0]),
            padValue(3, 900, levels[1]),
            padValue(3, 900, levels[2]),
        ].join('|');
    } else if (sortingBy === 'vaultRaid') {
        if (char.weekly?.vault?.generatedRewards) {
            return '000|000|000';
        } else if (char.hasVaultRewards) {
            return '000|000|001';
        }

        const progress = char.isMaxLevel ? char.weekly?.vault?.raidProgress : [];
        return [
            padValue(3, 900, getRaidVaultItemLevel(progress?.[0])[0]),
            padValue(3, 900, getRaidVaultItemLevel(progress?.[1])[0]),
            padValue(3, 900, getRaidVaultItemLevel(progress?.[2])[0]),
        ].join('|');
    } else if (sortingBy === 'vaultWorld') {
        if (char.weekly?.vault?.generatedRewards) {
            return '000|000|000';
        } else if (char.hasVaultRewards) {
            return '000|000|001';
        }

        const progress = char.isMaxLevel ? char.weekly?.vault?.worldProgress : [];
        const levels = [
            getWorldTier(progress?.[0]?.level)[0] || progress?.[0]?.progress || 0,
            getWorldTier(progress?.[1]?.level)[0] || progress?.[1]?.progress || 0,
            getWorldTier(progress?.[2]?.level)[0] || progress?.[2]?.progress || 0,
        ];
        return [
            padValue(3, 900, levels[0]),
            padValue(3, 900, levels[1]),
            padValue(3, 900, levels[2]),
        ].join('|');
    } else if (sortingBy.startsWith('currencies:')) {
        const currencyId = parseInt(sortingBy.split(':')[1]);
        const value =
            currencyId > 1_000_000
                ? char.getItemCount(currencyId - 1_000_000)
                : char.currencies?.[currencyId]?.quantity || 0;
        return padValue(9, 100_000_000, value);
    } else if (sortingBy.startsWith('items:')) {
        const itemId = parseInt(sortingBy.split(':')[1]);
        return padValue(7, 1_000_000, char.getItemCount(itemId));
    } else if (sortingBy.startsWith('lockouts:')) {
        const lockoutKey = sortingBy.split(':')[1];
        const lockout = char.lockouts?.[lockoutKey];
        if (lockout?.locked === true) {
            return [
                padValue(3, 100, lockout.defeatedBosses),
                padValue(3, 100, lockout.maxBosses),
            ].join('|');
        } else {
            return '999|999';
        }
    } else if (sortingBy.startsWith('progress:')) {
        let value = -1;
        const progressParts = sortingBy.split(':')[1].split('|');
        const category = wowthingData.manual.progressSets.find(
            (p) => p?.[0]?.slug === progressParts[0]
        );
        if (category) {
            const subCategory = category.find((cat) => cat?.slug === progressParts[1]);
            if (subCategory) {
                const charProgress = getProgress(
                    char,
                    subCategory,
                    subCategory.groups[parseInt(progressParts[2])]
                );
                if (charProgress) {
                    value = charProgress.have * 100;
                }
            }
        }
        return padValue(5, 10_000, value);
    } else if (sortingBy.startsWith('tasks:')) {
        const fullTaskName = sortingBy.split(':').splice(1).join(':');
        const [, choreName] = fullTaskName.split('|', 2);
        const charTask = userState.activeViewTasks[char.id]?.[fullTaskName];
        const charChore = charTask?.chores?.[choreName];

        let value = -5;
        if (charChore) {
            value = charChore.progressCurrent * 100;

            if (charChore.status === QuestStatus.InProgress) {
                value += 50_000;
            } else if (charChore.status === QuestStatus.Completed) {
                value += 100_000;
            }
        } else if (charTask) {
            value = charTask.countCompleted * 100 + charTask.countStarted;
            if (charTask.countTotal > 0 && charTask.countCompleted === charTask.countTotal) {
                value += charTask.status === QuestStatus.Completed ? 100_000 : 90_000;
            }
        }

        return padValue(7, 1000000, value);
    }
}
