import { iconLibrary } from '@/shared/icons';
import { DbResetType } from '@/shared/stores/db/enums';
import type { Task } from '@/types/tasks';

export const housingTasks: Task[] = [
    {
        key: 'housing',
        name: '[Housing]',
        shortName: '🏠',
        showSeparate: true,
        chores: [
            {
                key: 'cursedKeepsake',
                name: 'Cursed Keepsake',
                icon: iconLibrary.gameVoodooDoll,
                accountWide: true,
                questReset: DbResetType.Weekly,
                questIds: [98204],
            },
            {
                key: 'neighborhood',
                name: 'Neighborhood',
                icon: iconLibrary.gameVillage,
                accountWide: true,
                questReset: DbResetType.Weekly,
                questIds: [
                    95413, // Community Engagement
                    95416, // Going Postal
                    95440, // Housewarming
                    95438, // Lost Animals
                ],
            },
        ],
    },
];
