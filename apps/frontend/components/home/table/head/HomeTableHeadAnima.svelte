<script lang="ts">
    import { componentTooltip } from '@/shared/utils/tooltips';
    import type { SortableProps } from '@/types/props';

    import Tooltip from '@/components/tooltips/currency/TooltipCurrency.svelte';
    import WowthingImage from '@/shared/components/images/WowthingImage.svelte';

    let { getSortState, setSortState }: SortableProps = $props();
</script>

<td
    class="sortable sorted-{getSortState()}"
    data-tooltip="Anima from items"
    onclick={() => setSortState()}
    use:componentTooltip={{
        component: Tooltip,
        props: {
            animaFromItems: true,
        },
    }}
>
    <WowthingImage name="item/189865" size={20} />
</td>
