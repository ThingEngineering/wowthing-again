import { wodTasks } from './05-warlords-of-draenor';
import { legionTasks } from './06-legion';
import { bfaTasks } from './07-battle-for-azeroth';
import { slTasks } from './08-shadowlands';
import { dfTasks } from './09-dragonflight';
import { twwTasks } from './10-the-war-within';
import { midTasks } from './11-midnight';
import { battlePetTasks } from './battle-pets';
import { eventTasks } from './events';
import { housingTasks } from './housing';
import { pvpTasks } from './pvp';
import type { Task } from '@/types/tasks';

export const taskList: Task[] = [
    ...eventTasks,
    ...battlePetTasks,
    ...housingTasks,
    ...pvpTasks,
    ...wodTasks,
    ...legionTasks,
    ...bfaTasks,
    ...slTasks,
    ...dfTasks,
    ...twwTasks,
    ...midTasks,
];

export const taskMap: Record<string, Task> = Object.fromEntries(
    taskList.map((task) => [task.key, task])
);

export const taskChoreMap = Object.fromEntries(
    taskList.flatMap((task) =>
        task.chores.filter((chore) => !!chore).map((chore) => [`${task.key}_${chore.key}`, chore])
    )
);
