import { Strings } from '@/data/constants';
import { iconLibrary } from '@/shared/icons';
import { DbResetType } from '@/shared/stores/db/enums';
import { userState } from '@/user-home/state/user';
import type { Task } from '@/types/tasks';

// const PREY_REPUTATION_ID = 2764;
const NORMAL_UNLOCK = 93086; // To the Sanctum!
const HARD_UNLOCK = 92178; // Practical Magic
const NIGHTMARE_UNLOCK = 92182; // The Sheep or the Wolf

// const renownFunc = (renown?: number) => {
//     if (!renown) {
//         return true;
//     }

//     const repCharacter =
//         userState.general.characterById[userState.reputations[PREY_REPUTATION_ID]?.characterId];
//     return repCharacter?.reputationData?.['midnight']?.sets?.[2]?.[2]?.value >= renown * 4000;
// };

export const midPrey: Task = {
    key: 'midPrey',
    name: '[Mid] Prey',
    shortName: 'Prey',
    minimumLevel: 80,
    showSeparate: true,
    sumChores: true,
    chores: [
        {
            key: 'preyPreferential',
            name: '1st Preferential Killing',
            accountWide: true,
            alwaysStarted: true,
            questReset: DbResetType.Weekly,
            questResetForced: true,
            questIds: [97115],
        },
        {
            key: 'preyRep',
            name: 'Bonus Remnants/Renown',
            icon: iconLibrary.gameHeartPlus,
            accountWide: true,
            alwaysStarted: true,
            questCount: 4,
            // these seem to be account-wide
            questIds: [93872, 93873, 93874, 93875],
            questReset: DbResetType.Weekly,
        },
        {
            key: 'preyNormal',
            name: 'Normal - {item:257023}',
            icon: iconLibrary.mdiDog,
            alwaysStarted: true,
            questCount: 2,
            questReset: DbResetType.Weekly,
            questIds: [93168, 93853],
            canGetFunc: () =>
                userState.quests.anyCharacterHasById.has(NORMAL_UNLOCK)
                    ? ''
                    : Strings.doUnlockQuests,
        },
        {
            key: 'preyHard',
            name: 'Hard - {item:257026}',
            icon: iconLibrary.gameBearFace,
            minimumLevel: 90,
            alwaysStarted: true,
            questCount: 2,
            questReset: DbResetType.Weekly,
            questIds: [93169, 93857],
            // couldGetFunc: () => renownFunc(1),
            canGetFunc: () =>
                userState.quests.anyCharacterHasById.has(HARD_UNLOCK) ? '' : Strings.doUnlockQuests,
        },
        {
            key: 'preyNightmare',
            name: 'Nightmare - {item:262346}',
            icon: iconLibrary.gameCrownedSkull,
            minimumLevel: 90,
            alwaysStarted: true,
            questCount: 2,
            questReset: DbResetType.Weekly,
            questIds: [93170, 93861],
            // couldGetFunc: () => renownFunc(4),
            canGetFunc: () =>
                userState.quests.anyCharacterHasById.has(NIGHTMARE_UNLOCK)
                    ? ''
                    : Strings.doUnlockQuests,
        },
        {
            key: 'preyNightmarishTask',
            name: 'A Nightmarish Task',
            icon: iconLibrary.fluentAngryFaceWithHorns,
            minimumLevel: 90,
            questReset: DbResetType.Weekly,
            questIds: [94446],
            // couldGetFunc: () => renownFunc(4),
            canGetFunc: () =>
                userState.quests.anyCharacterHasById.has(NIGHTMARE_UNLOCK)
                    ? ''
                    : Strings.doUnlockQuests,
        },
    ],
};
