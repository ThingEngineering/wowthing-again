<script lang="ts">
    import { DateTime } from 'luxon';

    import { forcedReset } from '@/data/quests';
    import { timeStore } from '@/shared/stores/time';
    import { QuestStatus } from '@/enums/quest-status';
    import { toNiceDuration } from '@/utils/formatting';
    import type {
        UserQuestDataCharacterProgress,
        UserQuestDataCharacterProgressObjective,
    } from '@/types/data';
    import type { CharacterProps } from '@/types/props';

    type Props = CharacterProps & {
        progressQuest: UserQuestDataCharacterProgress;
        title: string;
    };
    let { character, progressQuest, title }: Props = $props();

    let status = $derived(progressQuest?.status ?? QuestStatus.NotStarted);

    let duration = $derived.by(() => {
        const isForcedReset = forcedReset[progressQuest?.objectives?.[0]?.type];
        if (progressQuest && (progressQuest.status === QuestStatus.Completed || isForcedReset)) {
            const expires = DateTime.fromSeconds(progressQuest.expires);
            return toNiceDuration(expires.diff($timeStore).toMillis());
        }
    });

    const objectiveStatus = (objective: UserQuestDataCharacterProgressObjective) =>
        objective.have < objective.need ? 1 : 2;

    const skipObjective = function (objectiveIndex: number): boolean {
        if (
            // Aiding the Accord quests have a weird first step
            [75859, 78446, 78447].includes(progressQuest.id) &&
            objectiveIndex === 0 &&
            progressQuest.objectives[0].have === 1
        ) {
            return true;
        }
        return false;
    };
</script>

<style lang="scss">
    table {
        td {
            padding: 0.25rem 0.5rem;
        }
    }
    .status-0 {
        color: var(--color-fail);
    }
    .status-1 {
        color: var(--color-shrug);
    }
    .status-2 {
        color: var(--color-success);
    }
</style>

<div class="wowthing-tooltip">
    <h4>{character.name}</h4>
    <h5>{progressQuest?.name || title}</h5>

    <table class="table-striped">
        <tbody>
            {#if status === QuestStatus.InProgress && progressQuest.objectives?.length > 0}
                {#each progressQuest.objectives as objective, objectiveIndex}
                    {#if !skipObjective(objectiveIndex)}
                        <tr>
                            <td class="progress status-{objectiveStatus(objective)}">
                                {objective.text}
                            </td>
                        </tr>
                    {/if}
                {/each}
            {:else}
                <tr>
                    <td class="progress status-{status === QuestStatus.Completed ? '2' : '0'}">
                        {#if status === QuestStatus.InProgress}
                            Update addon!
                        {:else if status === QuestStatus.NotStarted}
                            Quest not started!
                        {:else if status === QuestStatus.Completed}
                            Quest completed
                        {/if}
                    </td>
                </tr>
            {/if}

            {#if duration}
                <tr>
                    <td class="duration">Resets in {@html duration}</td>
                </tr>
            {/if}
        </tbody>
    </table>
</div>
