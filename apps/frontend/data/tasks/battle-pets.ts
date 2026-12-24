import { DbResetType } from '@/shared/stores/db/enums';
import type { Task } from '@/types/tasks';
import { achievementIdToDailyQuestIds } from '../battle-pets';

export const battlePetTasks: Task[] = [
    {
        key: 'battlePets',
        name: '[Pets] Battle',
        shortName: 'Pets',
        showSeparate: true,
        chores: [
            {
                key: 'celestialTournament',
                name: 'Celestial Tournament',
                // icon: '{image:achievement/8410}',
                icon: ':pet:CT',
                accountWide: true,
                questReset: DbResetType.Weekly,
                questIds: [33137],
            },
            {
                key: 'blackrockDepths',
                name: 'Blackrock Depths',
                // icon: '{image:achievement/14020}',
                icon: ':pet:BRD',
                accountWide: true,
                questReset: DbResetType.Weekly,
                questIds: [58458],
            },
            {
                key: 'deadmines',
                name: 'Deadmines',
                // icon: '{image:achievement/11856}',
                icon: ':pet:DM',
                accountWide: true,
                questReset: DbResetType.Weekly,
                questIds: [46292],
            },
            {
                key: 'gnomeregan',
                name: 'Gnomeregan',
                // icon: '{image:achievement/13269}',
                icon: ':pet:GR',
                accountWide: true,
                questReset: DbResetType.Weekly,
                questIds: [54186],
            },
            {
                key: 'stratholme',
                name: 'Stratholme',
                // icon: '{image:achievement/13627}',
                icon: ':pet:ST',
                accountWide: true,
                questReset: DbResetType.Weekly,
                questIds: [56492],
            },
            {
                key: 'wailingCaverns',
                name: 'Wailing Caverns',
                // icon: '{image:achievement/11765}',
                icon: ':pet:WC',
                accountWide: true,
                questReset: DbResetType.Weekly,
                questIds: [45539],
            },
            null,
            {
                key: 'kalimdorDailies',
                name: 'Kalimdor Dailies',
                icon: ':pet:Kal',
                accountWide: true,
                questReset: DbResetType.Daily,
                subChores: achievementIdToDailyQuestIds[61040].map((questId) => ({
                    key: `${questId}`,
                    name: `${questId}`,
                    questIds: [questId],
                })),
            },
        ],
    },
];
