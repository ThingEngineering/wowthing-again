<script lang="ts">
    import sortBy from 'lodash/sortBy';

    import { isCraftingProfession } from '@/data/professions';
    import { wowthingData } from '@/shared/stores/data';
    import { userState } from '@/user-home/state/user';
    import getSavedRoute from '@/utils/get-saved-route';
    import { auctionsCommoditiesSpecificStore } from './auction-store';

    import Sidebar from './Sidebar.svelte';
    import Table from './Table.svelte';

    let { slug }: { slug: string } = $props();

    const sortedProfessions = sortBy(
        Array.from(wowthingData.static.professionById.values()).filter(
            (prof) => isCraftingProfession[prof.id]
        ),
        (prof) => [prof.type, prof.name]
    );

    let [itemIds, regionIds] = $derived.by(() => {
        // eslint-disable-next-line svelte/prefer-svelte-reactivity
        const uniqueItemIds: Set<number> = new Set();
        for (const character of userState.general.visibleCharacters) {
            if (
                !sortedProfessions.some((prof) => character.patronOrders?.[prof.id] !== undefined)
            ) {
                continue;
            }

            for (const patronOrders of Object.values(character.patronOrders)) {
                for (const patronOrder of patronOrders) {
                    const { ability } = wowthingData.static.professionAbilityByAbilityId.get(
                        patronOrder.skillLineAbilityId
                    );
                    for (const reagent of ability.categoryReagents) {
                        for (const categoryId of reagent.categoryIds) {
                            for (const itemId of wowthingData.static.reagentCategoriesById.get(
                                categoryId
                            ) || []) {
                                uniqueItemIds.add(itemId);
                            }
                        }
                    }
                    for (const [, itemId] of ability.itemReagents) {
                        uniqueItemIds.add(itemId);
                    }
                }
            }
        }

        const sortedItemIds = sortBy(Array.from(uniqueItemIds), (id) => id);
        // if (itemIds === undefined || xor(itemIds, sortedItemIds).length > 0) {
        //     itemIds = sortedItemIds;
        // }

        const sortedRegionIds = sortBy(userState.general.allRegions, (region) => region);
        // if (regionIds === undefined || xor(regionIds, sortedRegionIds).length > 0) {
        //     regionIds = sortedRegionIds;
        // }

        return [sortedItemIds, sortedRegionIds];
    });

    $effect(() => getSavedRoute('professions/patron-orders', slug));
</script>

<Sidebar {sortedProfessions} />

{#await auctionsCommoditiesSpecificStore.search(regionIds, itemIds)}
    L O A D I N G . . .
{:then commodities}
    {#if slug === 'all' || slug === 'collectors'}
        <div class="wrapper-column">
            {#each sortedProfessions as profession}
                <Table {commodities} {profession} {slug} />
            {/each}
        </div>
    {:else}
        <Table {commodities} profession={sortedProfessions.find((prof) => prof.slug === slug)} />
    {/if}
{/await}
