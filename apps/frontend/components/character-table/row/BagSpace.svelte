<script lang="ts">
    import type { CharacterProps } from '@/types/props';

    let { character }: CharacterProps = $props();

    let slots = $derived(character.bagSlotsFree);
</script>

<style lang="scss">
    td {
        --width: 2rem;
    }
</style>

<td
    class={[
        'r b-l',
        {
            'status-success': slots >= 30,
            'status-shrug': slots >= 10 && slots < 30,
            'status-warn': slots > 0 && slots < 10,
            'status-fail': slots === 0,
        },
    ]}
    data-tooltip={`${slots} / ${character.bagSlotsTotal} empty bag slots`}
>
    {slots}
</td>
