<script lang="ts">
    import type { SlugsProps } from '@/types/props';

    import GuildBank from './GuildBank.svelte';
    import Sidebar from './Sidebar.svelte';

    let { slug1, slug2 }: SlugsProps = $props();
</script>

<div class="view">
    <Sidebar />
    {#if slug1}
        <GuildBank {slug1} {slug2} />
    {/if}
</div>
