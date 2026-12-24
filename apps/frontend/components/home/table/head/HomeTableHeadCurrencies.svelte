<script lang="ts">
    import { currencyIconOverride } from '@/data/currencies';
    import { settingsState } from '@/shared/state/settings.svelte';
    import { wowthingData } from '@/shared/stores/data';
    import { componentTooltip } from '@/shared/utils/tooltips';
    import type { SortableProps } from '@/types/props';

    import Tooltip from '@/components/tooltips/currency/TooltipCurrency.svelte';
    import WowthingImage from '@/shared/components/images/WowthingImage.svelte';

    let { getSortState, setSortState }: SortableProps = $props();
</script>

<style lang="scss">
    td {
        --image-border-width: 2px;
        --padding-left: 0;
        --padding-right: 0;
        --width: 2rem;

        word-spacing: -0.2ch;
    }
</style>

{#each settingsState.activeView.homeCurrencies as currencyId (currencyId)}
    {const currencyIdString = $derived(currencyId.toString())}
    <td
        class="sortable sorted-{getSortState(currencyIdString)}"
        onclick={() => setSortState(currencyIdString)}
        use:componentTooltip={{
            component: Tooltip,
            propsFunc: () => ({
                currency: wowthingData.static.currencyById.get(currencyId),
                item: wowthingData.items.items.get(currencyId - 1000000),
            }),
        }}
    >
        {#if currencyId > 1000000}
            {const itemId = $derived(currencyId - 1000000)}
            {const item = $derived(wowthingData.items.items.get(itemId))}
            <WowthingImage
                name={currencyIconOverride[itemId] || `item/${itemId}`}
                size={16}
                border={2}
                cls="quality{item?.quality || 1}-border"
            />
        {:else}
            <WowthingImage
                name={currencyIconOverride[currencyId] || `currency/${currencyId}`}
                size={16}
                border={2}
                cls="quality1-border"
            />
        {/if}
    </td>
{/each}
