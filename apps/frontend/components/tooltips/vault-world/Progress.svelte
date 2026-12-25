<script lang="ts">
    import getItemLevelQuality from '@/utils/get-item-level-quality';
    import { getWorldTier } from '@/utils/vault/get-world-tier';
    import type { CharacterWeeklyProgress } from '@/types';

    type Props = {
        progress: CharacterWeeklyProgress;
        runCount: number;
        runIndex: number;
        runs: [number, string][];
        highlightLast?: boolean;
    };
    let { progress, runCount, runIndex, runs, highlightLast }: Props = $props();

    let [cls, dungeonName, itemLevel] = $derived.by(() => {
        if (progress.progress >= progress.threshold) {
            return [
                'vault-reward',
                progress.level > 1 ? 'Delves' : 'Activities/Delves',
                getWorldTier(progress.level)[0],
            ];
        } else {
            const more = progress.threshold - progress.progress;
            return [
                'vault-more',
                `Do ${more} more ${more === 1 ? 'activity/delve' : 'activities/delves'}`,
                0,
            ];
        }
    });

    let progressRuns = $derived(runs.slice(runIndex * 2, runIndex * 2 + runCount));
</script>

<style lang="scss">
    .level {
        text-align: right;
        white-space: nowrap;
    }
    .map-level {
        display: flex;
        gap: 0.2rem;
    }
</style>

<tr class={cls}>
    <td class="level">
        {#if progress.level > 0}
            {progress.level}
        {/if}
    </td>
    <td class="dungeon-name">
        {#if progressRuns.length > 0}
            {const remaining = $derived(progress.threshold - progress.progress)}
            {#each progressRuns as [level, map], sighIndex}
                <div
                    class={[
                        'map-level',
                        { quality1: !highlightLast || sighIndex !== runCount - 1 },
                    ]}
                >
                    {#if level && map}
                        <code>[{level}]</code>
                        {map}
                    {:else}
                        ???
                    {/if}
                </div>
            {/each}

            {#if remaining > 0}
                {dungeonName}
            {/if}
        {:else}
            {dungeonName}
        {/if}
    </td>
    {#if itemLevel}
        <td class="item-level quality{getItemLevelQuality(itemLevel)}">{itemLevel}</td>
    {:else}
        <td></td>
    {/if}
</tr>
