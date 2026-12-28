<script lang="ts">
    import type { GarrisonTree } from '@/types';
    import { getCharactersContext } from '../context';

    import WowheadLink from '@/shared/components/links/WowheadLink.svelte';
    import WowthingImage from '@/shared/components/images/WowthingImage.svelte';

    type Props = { tree: GarrisonTree };
    let { tree }: Props = $props();

    const { character } = getCharactersContext()();

    let status = $derived(character.garrisonTrees?.[tree.id]);
</script>

<style lang="scss">
    .row {
        --image-border-radius: var(--border-radius-large);
        --image-border-width: 2px;

        display: flex;
        min-height: 40px;
    }
    .talent {
        align-items: center;
        display: flex;
        flex-direction: column;
        padding: 0.5rem 0;
        width: 7rem;

        &.bordered:not(:first-child) {
            border-left: 1px solid var(--border-color);
        }

        &.empty {
            padding: 0;
        }
        &.status-fail {
            filter: opacity(70%);
        }
    }
    .rank {
        padding: 1px 3px 2px 3px;
        position: unset;
        transform: none;
        word-spacing: -0.1ch;
    }
</style>

{#each tree.tiers as tier}
    <div class={['row', { bordered: tree.direction === 'horizontal' }]}>
        {#each tier as talent}
            {const hasRank = $derived(status?.[talent?.id]?.[0] || 0)}
            {const noRequired = $derived(
                talent?.requires > 0 && (status?.[talent?.requires]?.[0] || 0) === 0
            )}
            {#if talent !== null}
                <div
                    class={[
                        'talent',
                        {
                            bordered: tree.direction === 'vertical',
                            'status-success': hasRank === talent.ranks,
                            'status-shrug': hasRank > 0 && hasRank < talent.ranks,
                            'border-fail': noRequired,
                        },
                    ]}
                >
                    <WowheadLink type="order-advancement" id={talent.id}>
                        <WowthingImage name="garrison-talent/{talent.id}" size={56} border={2} />
                    </WowheadLink>

                    {#if !noRequired && talent.ranks > 1}
                        <div class="pill rank">
                            {hasRank} / {talent.ranks}
                        </div>
                    {/if}
                </div>
            {:else}
                <div class={['talent empty', { bordered: tree.direction === 'vertical' }]}></div>
            {/if}
        {/each}
    </div>
{/each}
