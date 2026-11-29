<script lang="ts">
    import getSavedRoute from '@/utils/get-saved-route';
    import type { ParamsSlugsProps } from '@/types/props';

    import Map from './ZoneMapsMap.svelte';
    import Sidebar from './ZoneMapsSidebar.svelte';

    let { params }: ParamsSlugsProps = $props();

    $effect(() => getSavedRoute('zone-maps', params.slug1, params.slug2));
</script>

<Sidebar />
<Map slug1={params.slug1} slug2={params.slug2} />
