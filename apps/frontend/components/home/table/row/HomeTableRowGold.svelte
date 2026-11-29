<script lang="ts">
    import { sharedState } from '@/shared/state/shared.svelte';
    import type { CharacterProps, SortableProps } from '@/types/props';

    type Props = {
        gold?: number;
        showSortable?: boolean;
    } & Partial<CharacterProps> &
        Partial<SortableProps>;

    let {
        character,
        gold: initialGold = 0,
        showSortable = false,
        getSortState,
        setSortState,
    }: Props = $props();

    let gold = $derived(character?.gold || initialGold);
    let show = $derived(!sharedState.public);
</script>

<style lang="scss">
    td {
        --max-width: 6rem;
        --width: 4rem;

        border-left: 1px solid var(--border-color);
        text-align: right;
    }
</style>

{#if show}
    {#if showSortable}
        <td class="max-width sortable sorted-{getSortState()}" onclick={() => setSortState()}>
            {gold.toLocaleString()} g
        </td>
    {:else}
        <td class="max-width">
            {gold.toLocaleString()} g
        </td>
    {/if}
{/if}
