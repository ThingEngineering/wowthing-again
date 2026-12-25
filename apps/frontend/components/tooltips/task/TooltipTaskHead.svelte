<script lang="ts">
    import { DateTime } from 'luxon';

    import { QuestStatus } from '@/enums/quest-status';
    import { settingsState } from '@/shared/state/settings.svelte';
    import { timeState } from '@/shared/state/time.svelte';
    import { userState } from '@/user-home/state/user';
    import { toNiceDuration } from '@/utils/formatting';
    import { getNumberKeyedEntries } from '@/utils/get-number-keyed-entries';
    import type { Character } from '@/types/character';
    import type { Chore, Task } from '@/types/tasks';
    import type { CharacterTask } from '@/user-home/state/user/types/tasks.svelte';

    import ParsedText from '@/shared/components/parsed-text/ParsedText.svelte';

    type Props = {
        characters: Character[];
        chore: Chore;
        fullTaskName: string;
        task: Task;
        visibleCharacters: Character[];
        expiresAt?: DateTime;
    };
    let { characters, chore, fullTaskName, task, visibleCharacters, expiresAt }: Props = $props();

    // TODO: get title from character quests?

    let limitToGroup = $derived(settingsState.activeView.limitTaskHeaderTooltipToGroup);
    let disabledChores = $derived(settingsState.activeView.disabledChores?.[fullTaskName] || []);

    let { choreStats, overallStats } = $derived.by(() => {
        const choreStats: Record<string, Record<QuestStatus, number>> = {};
        const overallStats = { completed: 0, inProgress: 0, needToGet: 0, total: 0 };

        const doChore = (characterTask: CharacterTask, choreKey: string) => {
            const characterChore = characterTask.chores[choreKey];
            if (!characterChore) {
                return;
            }

            const stats = (choreStats[choreKey] ||= { 0: 0, 1: 0, 2: 0, 3: 0 });
            overallStats.total++;

            if (characterChore?.status === QuestStatus.Completed) {
                stats[QuestStatus.Completed]++;
                overallStats.completed++;
            } else if (characterChore?.status === QuestStatus.InProgress) {
                stats[QuestStatus.InProgress]++;
                overallStats.inProgress++;
            } else {
                stats[QuestStatus.NotStarted]++;
            }
        };

        const characterIds = new Set(
            (limitToGroup ? characters : visibleCharacters).map((char) => char.id)
        );

        for (const [characterId, characterTasks] of getNumberKeyedEntries(
            userState.activeViewTasks
        )) {
            if (!characterIds.has(characterId)) {
                continue;
            }

            const characterTask = characterTasks[fullTaskName];
            if (!characterTask) {
                continue;
            }

            if (chore) {
                doChore(characterTask, chore.key);
            } else {
                for (const chore of task.chores.filter((c) => !!c)) {
                    doChore(characterTask, chore.key);
                }
            }
        }

        overallStats.needToGet =
            overallStats.total - overallStats.inProgress - overallStats.completed;

        return { choreStats, overallStats };
    });
</script>

<style lang="scss">
    .label {
        text-align: right;
    }
    .value {
        --image-border-width: 1px;

        text-align: left;
    }
    .faded {
        opacity: 0.7;
    }
</style>

<div class="wowthing-tooltip">
    <h4>{task.name}</h4>
    <table class="table-striped">
        <tbody>
            {#each task.chores.filter((c) => !!c) as taskChore (taskChore.key)}
                {const disabled = $derived(disabledChores.indexOf(taskChore.key) >= 0)}
                {const questStatuses = $derived(choreStats[taskChore.key])}
                {#if questStatuses && Object.values(questStatuses).reduce((a, b) => a + b, 0) > 0 && (!disabled || questStatuses[1] > 0 || questStatuses[2] > 0)}
                    <tr class={{ faded: disabled }}>
                        <td class="value">
                            <ParsedText text={taskChore.name} />
                        </td>
                        <td class="label status-fail">{questStatuses[0]}</td>
                        <td class="label status-shrug">{questStatuses[1]}</td>
                        <td class="label status-success">{questStatuses[2]}</td>
                    </tr>
                {/if}
            {:else}
                <tr>
                    <td class="label status-success">Completed:</td>
                    <td class="value">{overallStats.completed}</td>
                </tr>
                {#if overallStats.inProgress > 0}
                    <tr>
                        <td class="label status-shrug">In progress:</td>
                        <td class="value">{overallStats.inProgress}</td>
                    </tr>
                {/if}
                {#if overallStats.needToGet > 0}
                    <tr>
                        <td class="label status-fail">Not started:</td>
                        <td class="value">{overallStats.needToGet}</td>
                    </tr>
                {/if}
            {/each}
        </tbody>
    </table>

    {#if expiresAt}
        {const expiresIn = $derived(Math.floor(expiresAt.diff(timeState.time).toMillis()))}
        <div class="bottom">
            Expires in {toNiceDuration(expiresIn, { useNbsp: false })}
        </div>
    {/if}
</div>
