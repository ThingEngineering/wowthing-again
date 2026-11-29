<script lang="ts">
    import { covenantNameMap } from '@/data/covenant';
    import { progressState } from '@/stores/local-storage';
    import { componentTooltip } from '@/shared/utils/tooltips';
    import type { ManualDataProgressGroup } from '@/types/data/manual';

    import CovenantIcon from '@/shared/components/icons/CovenantIcon.svelte';
    import ParsedText from '@/shared/components/parsed-text/ParsedText.svelte';
    import TableSortedBy from '@/components/common/TableSortedBy.svelte';
    import Tooltip from '@/shared/components/parsed-text/Tooltip.svelte';
    import WowthingImage from '@/shared/components/images/WowthingImage.svelte';

    type Props = {
        group: ManualDataProgressGroup;
        slugKey: string;
        sortKey: string;
        sortingBy: boolean;
    };
    let { group, slugKey, sortKey, sortingBy }: Props = $props();

    let icons = $derived((group.icon || '').split(' '));

    let onclick = $derived((event: Event) => {
        event.preventDefault();
        $progressState.sortOrder[slugKey] = sortingBy ? null : sortKey;
    });

    let covenantName = $derived.by(() => {
        const firstPart = group.name.startsWith('Night Fae')
            ? 'Night Fae'
            : group.name.split(' ')[0];
        if (covenantNameMap[firstPart]) {
            return firstPart;
        }
    });

    let tooltipText = $derived.by(() => {
        if (group.lookup === 'faction') {
            const parts = group.name.split('|');
            if (parts.length === 2) {
                return `:alliance: ${parts[0]}<br>:horde: ${parts[1]}`;
            }
        }
        return group.name;
    });
</script>

<style lang="scss">
    th {
        --image-border-width: 0;

        background: var(--color-thing-background);
        border: 1px solid var(--border-color);
        border-right-width: 0;
        border-top-width: 0;
        padding: 0.1rem;
        text-align: center;
    }
    div {
        position: relative;
    }
    .pill {
        bottom: 0px;
    }
    .covenant-icon {
        --image-border-color: #cccc00;
        --image-border-radius: 50%;
        --image-border-width: 2px;

        background: var(--color-thing-background);
        border-radius: 50%;
        position: absolute;
        top: -7px;
        left: -7px;
    }
</style>

<th
    {onclick}
    use:componentTooltip={{
        component: Tooltip,
        props: {
            content: tooltipText,
        },
    }}
>
    <div class="split-icon-{icons.length === 2 ? 'yes' : 'no'}">
        {#if icons.length === 2}
            <WowthingImage name={icons[0]} size={40} border={0} />
            <WowthingImage name={icons[1]} size={40} border={0} />
        {:else}
            <WowthingImage name={icons[0]} size={40} border={0} />
        {/if}

        {#if sortingBy}
            <TableSortedBy />
        {/if}

        {#if group.iconText}
            <span class="pill abs-center">
                <ParsedText text={group.iconText} />
            </span>
        {/if}

        {#if covenantName}
            <span class="covenant-icon">
                <CovenantIcon {covenantName} size={24} />
            </span>
        {/if}
    </div>
</th>
