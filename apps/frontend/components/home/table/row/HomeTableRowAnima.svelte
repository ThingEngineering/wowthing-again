<script lang="ts">
    import type { CharacterProps } from '@/types/props';
    import { toNiceNumber } from '@/utils/formatting';

    let { character }: CharacterProps = $props();

    let anima = $derived(character.animaFromItems);
</script>

<style lang="scss">
    td {
        border-left: 1px solid var(--border-color);
        text-align: right;
    }
</style>

<td data-tooltip={`${anima.toLocaleString()} anima from items`}>{toNiceNumber(anima)}</td>
