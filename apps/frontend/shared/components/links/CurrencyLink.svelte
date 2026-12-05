<script lang="ts">
    import { wowthingData } from '@/shared/stores/data';
    import { settingsState } from '@/shared/state/settings.svelte';
    import { componentTooltip } from '@/shared/utils/tooltips';
    import type { ChildrenProp } from '@/types/props';

    import Tooltip from '@/components/tooltips/currency/TooltipCurrency.svelte';

    type Props = ChildrenProp & {
        currencyId?: number;
        itemId?: number;
        onclick?: (e: Event) => void;
    };
    let { currencyId, itemId, children, onclick }: Props = $props();

    let currency = $derived(wowthingData.static.currencyById.get(currencyId));
    let item = $derived(wowthingData.items.items.get(itemId));

    let url = $derived.by(() => {
        let retUrl = `https://${settingsState.wowheadBaseUrl}/`;

        if (currency) {
            retUrl += `currency=${currency.id}`;
        } else if (item) {
            retUrl += `item=${item.id}`;
        }

        return retUrl;
    });
</script>

<a
    href={url}
    data-disable-wowhead-tooltip="true"
    {onclick}
    use:componentTooltip={{
        component: Tooltip,
        props: {
            currency,
            item,
        },
    }}
>
    {@render children?.()}
</a>
