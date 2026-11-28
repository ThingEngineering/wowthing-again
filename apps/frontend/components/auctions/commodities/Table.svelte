<script lang="ts">
    import { Region } from '@/enums/region';
    import { uiIcons } from '@/shared/icons';
    import { settingsState } from '@/shared/state/settings.svelte';
    import { userState } from '@/user-home/state/user';

    import { commoditiesState } from './local-storage';
    import type { CharacterCommodities } from './get-character-commodities';
    import type { CommodityData } from './store';

    import IconifyWrapper from '@/shared/components/images/IconifyWrapper.svelte';
    import ParsedText from '@/shared/components/parsed-text/ParsedText.svelte';
    import WowheadLink from '@/shared/components/links/WowheadLink.svelte';
    import WowthingImage from '@/shared/components/images/WowthingImage.svelte';

    type Props = {
        characterData: CharacterCommodities;
        commodities: CommodityData;
    };
    let { characterData, commodities }: Props = $props();

    let character = $derived(userState.general.characterById[characterData.characterId]);
    let isExpanded = $derived($commoditiesState.expanded[characterData.characterId] === true);

    let items = $derived.by(() => {
        const ret = Object.entries(characterData.itemCounts).map(([itemIdString, itemCount]) => {
            const itemId = parseInt(itemIdString);
            return [
                itemId,
                itemCount,
                (itemCount * commodities.regions[character.realm.region][itemId]) / 100,
            ];
        }) as [number, number, number][];
        ret.sort((a, b) => b[2] - a[2]);
        return ret;
    });
</script>

<style lang="scss">
    table {
        --image-border-width: 1px;
        --image-margin-top: -4px;

        display: inline-block;
        margin-bottom: 0.5rem;
        min-width: 25rem;
        width: 25rem;
    }
    .character-realm {
        --width: 19.5rem;

        .realm {
            float: right;
        }
    }
    .tag {
        background: var(--color-highlight-background);
        border-left: 1px solid var(--border-color);
        border-right: 1px solid var(--border-color);
        margin-right: var(--padding-size);
        padding: 0 var(--padding-size);
    }
    .name {
        --width: 16rem;
    }
    .count {
        --width: 3rem;

        text-align: right;
    }
    .value {
        --width: 5rem;

        text-align: right;
        white-space: nowrap;
    }
</style>

<table class="table table-striped">
    <thead>
        <tr>
            <td class="character-realm" colspan="2">
                <IconifyWrapper
                    icon={isExpanded ? uiIcons.minus : uiIcons.plus}
                    onclick={() =>
                        ($commoditiesState.expanded[characterData.characterId] = !isExpanded)}
                    tooltip={isExpanded ? 'Collapse this character' : 'Expand this character'}
                />
                {#if settingsState.useAccountTags}
                    <span class="tag">
                        {settingsState.value.accounts?.[character.accountId]?.tag}
                    </span>
                {/if}
                <span class="class-{character.classId}">
                    {character.name}
                </span>
                <span class="realm">
                    {Region[character.realm.region]}-{character.realm.name}
                </span>
            </td>
            <td class="value">
                {Math.floor(characterData.totalValue).toLocaleString()} g
            </td>
        </tr>
    </thead>
    <tbody>
        {#if isExpanded}
            {#each items as [itemId, itemCount, itemValue] (itemId)}
                <tr>
                    <td class="name text-overflow">
                        <WowheadLink type="item" id={itemId}>
                            <WowthingImage name={`item/${itemId}`} size={16} border={1} />
                            <ParsedText text={`{item:${itemId}}`} />
                        </WowheadLink>
                    </td>
                    <td class="count">
                        {itemCount.toLocaleString()}
                    </td>
                    <td class="value">
                        {Math.floor(itemValue).toLocaleString()} g
                    </td>
                </tr>
            {/each}
        {/if}
    </tbody>
</table>
