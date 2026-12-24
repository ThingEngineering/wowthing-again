<script lang="ts">
    import type { Snippet } from 'svelte';

    import type { ItemBinding } from '@/enums/item-binding';
    import { itemSearchState } from '@/stores';
    import { toNiceNumber } from '@/utils/formatting';
    import { settingsState } from '@/shared/state/settings.svelte';
    import { wowthingData } from '@/shared/stores/data';
    import type { ItemSearchResponseCharacter, ItemSearchResponseItem } from '@/types/items';

    import Row from './ItemsSearchItemRow.svelte';
    import WowthingImage from '@/shared/components/images/WowthingImage.svelte';

    type Props = {
        bindType: Snippet<[ItemBinding, boolean]>;
        response: ItemSearchResponseItem[];
    };

    let { bindType, response }: Props = $props();

    type Sigh = {
        characterItems: ItemSearchResponseCharacter[];
        itemCount: number;
    };
    const getCombinedItems = (item: ItemSearchResponseItem): Sigh => {
        const ret: Sigh = {
            characterItems: [],
            itemCount: 0,
        };

        ret.characterItems = [...(item.characters || [])];
        if ($itemSearchState.includeEquipped) {
            ret.characterItems.push(...(item.equipped || []));
        }

        if (!$itemSearchState.includeSoulbound) {
            ret.characterItems = ret.characterItems.filter((ci) => !ci.bound);
        }

        ret.itemCount =
            ret.characterItems.reduce((a, b) => a + b.count, 0) +
            (item.guildBanks?.reduce((a, b) => a + b.count, 0) || 0) +
            (item.warbank?.reduce((a, b) => a + b.count, 0) || 0);

        return ret;
    };
</script>

{#each response as item (item)}
    {const { characterItems, itemCount } = $derived(getCombinedItems(item))}
    {#if itemCount > 0}
        <table class="table table-striped search-table">
            <thead>
                <tr class="item-row">
                    <th
                        class="item quality{wowthingData.items.items.get(item.itemId)
                            .quality} text-overflow"
                        colspan={settingsState.useAccountTags ? 4 : 3}
                    >
                        <WowthingImage name="item/{item.itemId}" size={20} border={1} />
                        {item.itemName}
                    </th>
                    <th class="count" data-tooltip={itemCount.toLocaleString()}>
                        {toNiceNumber(itemCount)}
                    </th>
                    <th class="item-level">ILvl</th>
                </tr>
            </thead>

            <tbody>
                {#each characterItems as characterItem}
                    <Row itemId={item.itemId} {characterItem} {bindType} />
                {/each}

                {#each item.guildBanks || [] as guildBankItem}
                    <Row itemId={item.itemId} {guildBankItem} {bindType} />
                {/each}

                {#each item.warbank || [] as warbankItem}
                    <Row itemId={item.itemId} {warbankItem} {bindType} />
                {/each}
            </tbody>
        </table>
    {/if}
{:else}
    <table class="table table-striped search-table">
        <tbody>
            <tr>
                <td>No items found.</td>
            </tr>
        </tbody>
    </table>
{/each}
