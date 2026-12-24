<script lang="ts">
    import type { Snippet } from 'svelte';

    import type { ItemBinding } from '@/enums/item-binding';
    import { ItemLocation } from '@/enums/item-location';
    import { settingsState } from '@/shared/state/settings.svelte';
    import { wowthingData } from '@/shared/stores/data';
    import { itemSearchState } from '@/stores';
    import { getItemUrlSearch } from '@/utils/get-item-url';
    import { toNiceNumber } from '@/utils/formatting';
    import type {
        ItemSearchResponseCharacter,
        ItemSearchResponseCommon,
        ItemSearchResponseGuildBank,
    } from '@/types/items';

    import WowthingImage from '@/shared/components/images/WowthingImage.svelte';

    type Props = {
        bindType: Snippet<[ItemBinding, boolean]>;
        itemId: number;
        characterItem?: ItemSearchResponseCharacter;
        guildBankItem?: ItemSearchResponseGuildBank;
    };
    let { bindType, itemId, characterItem, guildBankItem }: Props = $props();

    let item: ItemSearchResponseCommon = $derived(characterItem || guildBankItem);
    let show = $derived($itemSearchState.minimumQuality <= item.quality);
</script>

{#if show}
    <tr class={{ highlight: !!guildBankItem }}>
        <td class="item text-overflow" colspan={settingsState.useAccountTags ? 2 : 1}>
            {@render bindType(characterItem.bindType, characterItem.bound)}
            <a
                class="quality{item.quality || wowthingData.items.items.get(itemId).quality || 0}"
                href={getItemUrlSearch(itemId, item)}
            >
                <WowthingImage name="item/{itemId}" size={20} border={1} />
                {wowthingData.items.items.get(itemId)?.name || `Item #${itemId}`}
            </a>
        </td>

        <td
            class="location text-overflow"
            data-tooltip={characterItem
                ? ItemLocation[characterItem.location]
                : `Tab ${guildBankItem.tab}`}
        >
            {#if characterItem}
                {ItemLocation[characterItem.location]}
            {:else}
                Tab {guildBankItem.tab}
            {/if}
        </td>
        <td class="count">
            {toNiceNumber(characterItem?.count || guildBankItem.count)}
        </td>
        <td class="item-level">
            {characterItem?.itemLevel ||
                guildBankItem?.itemLevel ||
                wowthingData.items.items.get(itemId).itemLevel ||
                0}
        </td>
    </tr>
{/if}
