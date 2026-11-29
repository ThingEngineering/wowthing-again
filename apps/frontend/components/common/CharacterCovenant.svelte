<script lang="ts">
    import { covenantMap } from '@/data/covenant';
    import type { CharacterProps } from '@/types/props';

    import WowthingImage from '@/shared/components/images/WowthingImage.svelte';

    let { character }: CharacterProps = $props();

    const covenant = $derived(
        character.shadowlands !== undefined
            ? covenantMap[character.shadowlands.covenantId]
            : undefined
    );
</script>

<style lang="scss">
    div :global(img) {
        background: rgba(77, 78, 79, 0.4);
    }
</style>

{#if covenant !== undefined}
    <div
        class={'covenant' + character.shadowlands.covenantId}
        data-tooltip={covenant.getTooltip(character.shadowlands.renownLevel)}
    >
        <WowthingImage name={covenant.icon} size={24} border={1} />{character.shadowlands
            .renownLevel}
    </div>
{:else}
    &nbsp;
{/if}
