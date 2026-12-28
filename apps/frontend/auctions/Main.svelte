<script lang="ts">
    import { onMount } from 'svelte';

    import { auctionsAppState } from '@/auctions/stores/state';
    import { Language } from '@/enums/language';
    import { Region } from '@/enums/region';
    import { wowthingData } from '@/shared/stores/data';
    import { auctionStore } from '@/stores/auction';

    import Routes from './Routes.svelte';
    import Sidebar from './Sidebar.svelte';

    let { baseUrlPrefix }: { baseUrlPrefix?: string } = $props();

    let ready = $state(false);

    onMount(async () => {
        if (!$auctionsAppState.region) {
            $auctionsAppState.region = Region.US;
        }

        await Promise.all([
            auctionStore.fetch(),
            wowthingData.fetch(Language.enUS, {
                loadAchievements: false,
                loadDb: false,
                loadJournal: false,
                loadManual: false,
                loadQuests: false,
            }),
        ]);

        ready = true;
    });
</script>

{#if !ready}
    <p>L O A D I N G</p>
{:else}
    <Sidebar {baseUrlPrefix} />
    <Routes {baseUrlPrefix} />
{/if}
