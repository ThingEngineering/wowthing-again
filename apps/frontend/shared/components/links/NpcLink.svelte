<script lang="ts">
    import { settingsState } from '@/shared/state/settings.svelte';
    import type { ChildrenProp } from '@/types/props';

    type Props = ChildrenProp & {
        id: number;
        noTooltip?: boolean;
        toComments?: boolean;
    };
    let { id, noTooltip, toComments, children }: Props = $props();

    let url = $derived.by(() => {
        if (settingsState.value.general.useWowdb) {
            return `https://www.wowdb.com/npcs/${id}`;
        } else {
            let url = `https://${settingsState.wowheadBaseUrl}/npc=${id}`;
            if (toComments) {
                url += '#comments';
            }
            return url;
        }
    });
</script>

{#if id > 0}
    <a href={url} data-disable-wowhead-tooltip={noTooltip ? 'true' : undefined}>
        {@render children?.()}
    </a>
{:else}
    {@render children?.()}
{/if}
