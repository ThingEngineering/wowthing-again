<script lang="ts">
    import { sharedState } from '@/shared/state/shared.svelte';
    import { toNiceDuration } from '@/utils/formatting';
    import type { CharacterProps } from '@/types/props';

    type Props = Partial<CharacterProps> & { playedTotal?: number };
    let { character, playedTotal: initialPlayedTotal = 0 }: Props = $props();

    let playedTime = $derived((character?.playedTotal || initialPlayedTotal) * 1000);
    let show = $derived(!sharedState.public);
</script>

<style lang="scss">
    td {
        --max-width: 8rem;
        --width: 5.2rem;

        border-left: 1px solid var(--border-color);
        text-align: right;
    }
    code {
        background: none;
    }
</style>

{#if show}
    <td class="max-width">
        {#if playedTime}
            <code>{@html toNiceDuration(playedTime)}</code>
        {:else}
            <code>---</code>
        {/if}
    </td>
{/if}
