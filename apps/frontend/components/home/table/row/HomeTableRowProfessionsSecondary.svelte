<script lang="ts">
    import type { CharacterProps } from '@/types/props';

    import HomeTableRowProfessions from './HomeTableRowProfessions.svelte';

    let { character }: CharacterProps = $props();
</script>

<HomeTableRowProfessions {character} professionType={1} />
