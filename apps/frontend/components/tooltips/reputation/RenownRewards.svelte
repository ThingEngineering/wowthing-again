<script lang="ts">
    import type { StaticDataRenownReward } from '@/shared/stores/static/types';

    type Props = { renownCurrent: number; reputationId: number; rewards: StaticDataRenownReward[] };
    let { renownCurrent, reputationId, rewards }: Props = $props();

    // Prey: Season 1 has "New Quest Unlocked" descriptions, useful
    const useName = (level: number, index: number) =>
        reputationId === 2764 &&
        ((level === 1 && index === 0) ||
            (level === 3 && index === 0) ||
            (level === 4 && index === 0));
</script>

<style lang="scss">
    table {
        font-size: 95%;
        margin-top: 0.5rem;
        width: 24rem;
    }
    .level {
        --width: 2rem;

        text-align: right;
    }
    .text {
        --width: 100%;

        line-height: 1.2;
        text-align: left;
    }
    ul {
        margin: 0;
        padding-left: 1rem;
    }
</style>

<table class="table table-striped b-t b-b">
    <tbody>
        {#each rewards as { level, names, toastDescriptions } (level)}
            {const nextLevel = $derived(level === Math.floor(renownCurrent + 1))}
            <tr>
                <td class="level">{level}</td>
                <td
                    class={[
                        'text',
                        {
                            'status-success': level <= renownCurrent,
                            'status-shrug': nextLevel,
                        },
                    ]}
                >
                    <ul>
                        {#each { length: names.length }, index}
                            {const name = $derived(names[index])}
                            {const desc = $derived(toastDescriptions[index])}
                            <li class="reward">
                                {#if useName(level, index)}
                                    Quests - {name}
                                {:else if desc}
                                    {desc}
                                {:else}
                                    {name || '???'} - ???
                                {/if}
                            </li>
                        {/each}
                    </ul>
                </td>
            </tr>
        {/each}
    </tbody>
</table>
