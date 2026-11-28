<script lang="ts">
    import { settingsState } from '@/shared/state/settings.svelte';
    import type { AnchorEventProps, ChildrenProp } from '@/types/props';

    type Props = AnchorEventProps &
        ChildrenProp & {
            id: number;
            type: string;
            extraClass?: string;
            extraParams?: Record<string, string>;
            noTooltip?: boolean;
            rename?: boolean;
            toComments?: boolean;
            tooltip?: string;
        };
    let {
        id,
        type,
        extraClass,
        extraParams = {},
        noTooltip,
        rename,
        toComments,
        tooltip,
        children,
        onclick,
    }: Props = $props();

    // TODO: hook up a setting to control links in new tabs

    let url = $derived.by(() => {
        let retUrl = `https://${settingsState.wowheadBaseUrl}/${type}=${id}`;

        if (Object.keys(extraParams || {}).length > 0) {
            retUrl += '?';
            let first = true;
            for (const param in extraParams) {
                if (extraParams[param] === undefined || extraParams[param] === '') {
                    continue;
                }

                if (first) {
                    first = false;
                } else {
                    retUrl += '&';
                }
                retUrl += `${param}=${extraParams[param]}`;
            }
        }

        if (toComments) {
            retUrl += '#comments';
        }

        return retUrl;
    });
</script>

{#if id > 0}
    <a
        class="text-overflow{extraClass ? ` ${extraClass}` : ''}"
        href={url}
        rel="noopener"
        target="_blank"
        data-tooltip={tooltip}
        data-disable-wowhead-tooltip={noTooltip ? 'true' : undefined}
        data-wh-rename-link={rename ? 'true' : undefined}
        {onclick}
    >
        {@render children?.()}
    </a>
{:else}
    {@render children?.()}
{/if}
