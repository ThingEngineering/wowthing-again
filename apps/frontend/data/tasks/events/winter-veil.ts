import { Holiday } from '@/enums/holiday';
import { iconLibrary } from '@/shared/icons';
import { DbResetType } from '@/shared/stores/db/enums';
import type { Task } from '@/types/tasks';

export const eventWinterVeil: Task = {
    key: 'eventWinterVeil',
    name: '[Event] Winter Veil',
    requiredHolidays: [Holiday.WinterVeil],
    shortName: '🎅',
    minimumLevel: 10,
    showSeparate: true,
    chores: [
        {
            key: 'meanOne',
            name: "You're A Mean One",
            icon: iconLibrary.gameSasquatch,
            minimumLevel: 30,
            questReset: DbResetType.Daily,
            questIds: [
                7043, // Alliance
                6983, // Horde
            ],
        },
        // 93998 - guardian of the tree
        // 100134 - tree-fense!
        // 93452 - [d?] retrieve crumpled present
        // 99681 - [d?] a slightly damp gift?
    ],
};
