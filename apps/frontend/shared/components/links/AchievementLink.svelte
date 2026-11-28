<script lang="ts">
    import { settingsState } from '@/shared/state/settings.svelte';
    import type { ChildrenProp } from '@/types/props';

    type Props = ChildrenProp & { id: number };
    let { id, children }: Props = $props();

    let url = $derived(
        settingsState.value.general.useWowdb
            ? `https://www.wowdb.com/achievements/${id}`
            : `https://${settingsState.wowheadBaseUrl}/achievement=${id}`
    );
</script>

<a href={url}>
    {@render children?.()}
</a>
