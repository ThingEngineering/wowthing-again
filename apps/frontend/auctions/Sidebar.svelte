<script lang="ts">
    import { replace, router } from 'svelte-spa-router';

    import { auctionsAppState } from '@/auctions/stores/state';
    import { Region } from '@/enums/region';
    import { auctionStore } from '@/stores/auction';
    import type { SidebarItem } from '@/shared/components/sub-sidebar/types';
    import type { AuctionCategory } from '@/types/data/auction';

    import Sidebar from '@/shared/components/sub-sidebar/SubSidebar.svelte';
    import TextInput from '@/shared/components/forms/TextInput.svelte';

    let { baseUrlPrefix }: { baseUrlPrefix: string } = $props();

    let searchValue = $state<string>();

    let baseUrl = $derived(
        `${baseUrlPrefix || ''}/browse/${Region[$auctionsAppState.region].toLowerCase()}`
    );

    const onSubmit = async function (event: Event) {
        event.preventDefault();

        if (searchValue?.trim()?.length > 0) {
            replace(
                `${baseUrlPrefix || ''}/search/${Region[$auctionsAppState.region].toLowerCase()}/${encodeURIComponent(searchValue)}`
            );
        }
    };

    const setRegion = function (region: string) {
        const oldRegion = $auctionsAppState.region;
        const newRegion = Region[region.toUpperCase() as keyof typeof Region];

        if (oldRegion !== newRegion) {
            $auctionsAppState.region = newRegion;
            replace(
                router.location.replace(
                    `/${Region[oldRegion].toLowerCase()}/`,
                    `/${Region[newRegion].toLowerCase()}/`
                )
            );
        }
    };

    function dataFunc(item: SidebarItem): string {
        const category = item as AuctionCategory;
        return `${category.id}-${category.itemClass}-${category.itemSubClass}-${category.inventoryType}`;
    }
</script>

<style lang="scss">
    .before {
        margin-bottom: 1rem;
        margin-top: 1px;
    }
    .regions {
        display: flex;
        justify-content: space-around;
        margin-bottom: 1rem;
        width: 100%;

        button {
            border-radius: var(--border-radius);
            cursor: pointer;
            flex-basis: 20%;
            font-size: 110%;

            &:global(.active) {
                background: var(--color-active-background);
                border-color: #fff;
            }
        }
    }
</style>

{#key $auctionsAppState.region}
    <Sidebar {baseUrl} items={$auctionStore.categories} scrollable={true} width="16rem" {dataFunc}>
        {#snippet before()}
            <div>
                <div class="regions">
                    {#each ['us', 'eu', 'kr', 'tw'] as region (region)}
                        <button
                            class={[
                                'border',
                                {
                                    active:
                                        Region[$auctionsAppState.region].toLowerCase() === region,
                                },
                            ]}
                            onclick={() => setRegion(region)}
                        >
                            {region.toUpperCase()}
                        </button>
                    {/each}
                </div>

                <form onsubmit={onSubmit}>
                    <TextInput
                        name="auctions_search"
                        placeholder="Search..."
                        bind:value={searchValue}
                    />
                </form>
            </div>
        {/snippet}
    </Sidebar>
{/key}
