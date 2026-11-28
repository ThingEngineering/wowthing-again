<script lang="ts">
    import { Expansion } from '@/enums/expansion';
    import type { CharacterProps } from '@/types/props';

    import RowProfessionConcentration from '../HomeTableRowProfessionConcentration.svelte';

    let { character }: CharacterProps = $props();
</script>

<RowProfessionConcentration {character} expansion={Expansion.TheWarWithin} />
