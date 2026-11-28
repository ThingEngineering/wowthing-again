<script lang="ts">
    import { setContext, type Snippet } from 'svelte';

    import getSavedRoute from '@/utils/get-saved-route';
    import type { MultiSlugParams } from '@/types';
    import type { CollectibleContext } from '@/types/contexts';
    import type { ManualDataSetCategory } from '@/types/data/manual';

    import CollectibleSection from './CollectibleSection.svelte';
    import CollectibleSidebar from './CollectibleSidebar.svelte';
    import FamilyBattler from './pets/FamilyBattler.svelte';
    import PetSearch from './pets/Search.svelte';

    type Props = {
        params: MultiSlugParams;
        route: string;
        sets: ManualDataSetCategory[][];
        stats: CollectibleContext['stats'];
        thingType: string;
        userHas: Set<number>;
        extraOptions?: Snippet;
        thingMapFunc?: (thing: number) => number;
        thingQualityFunc?: (thing: number) => number;
    };
    let {
        params,
        route,
        sets,
        stats,
        thingType,
        userHas,
        extraOptions,
        thingMapFunc,
        thingQualityFunc,
    }: Props = $props();

    let context: CollectibleContext = $derived({
        countsKey: route.split('/').slice(-1)[0],
        route,
        stats,
        thingType,
        userHas,
        thingMapFunc,
        thingQualityFunc,
    });
    setContext('collectible', () => context);

    $effect(() => getSavedRoute(route, params.slug1, params.slug2));
</script>

<style lang="scss">
    .view {
        overflow-x: hidden;
    }
</style>

<div class="view">
    <CollectibleSidebar forPets={route.endsWith('pets')} {sets} />

    {#if params.slug1 === 'search'}
        <PetSearch />
    {:else if params.slug1 === 'family-battler'}
        <FamilyBattler slug={params.slug2} />
    {:else}
        <CollectibleSection slug1={params.slug1} slug2={params.slug2} {sets} {extraOptions} />
    {/if}
</div>
