<script lang="ts">
    import { taskMap } from '@/data/tasks';
    import { userState } from '@/user-home/state/user';

    import IconifyWrapper from '@/shared/components/images/IconifyWrapper.svelte';
    import ParsedText from '@/shared/components/parsed-text/ParsedText.svelte';

    type Props = { taskKey: string };
    let { taskKey }: Props = $props();

    let [taskName, choreName] = $derived(taskKey.split('|', 2));
    let task = $derived(taskMap[taskName]);
    let chore = $derived(task?.chores?.find((c) => c?.key === choreName));
    let completed = $derived(
        ((chore?.questIds as number[]) || []).some((questId) =>
            userState.weeklyQuestIds.has(questId)
        )
    );
</script>

{#if chore}
    <div
        class={{
            'bg-success': completed,
            'border-success': completed,
            'bg-warn': !completed,
            'border-warn': !completed,
        }}
        data-tooltip={chore.name}
        data-task-key={taskKey}
    >
        {#if chore.icon}
            {#if typeof chore.icon === 'string'}
                <ParsedText text={chore.icon} />
            {:else}
                <IconifyWrapper icon={chore.icon} />
            {/if}
        {:else if chore.name}
            <ParsedText text={chore.name} />
        {/if}
    </div>
{/if}
