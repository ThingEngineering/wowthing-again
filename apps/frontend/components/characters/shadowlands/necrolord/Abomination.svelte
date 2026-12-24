<script lang="ts">
    import { classIdToArmorType } from '@/data/character-class';
    import { wowthingData } from '@/shared/stores/data';
    import { userState } from '@/user-home/state/user';
    import type { CovenantAbomination } from '@/data/covenant';
    import type { CharacterShadowlandsCovenantFeature } from '@/types';

    import { getCharactersContext } from '../../context';

    import CollectedIcon from '@/shared/components/icons/CollectedIcon.svelte';
    import WowheadLink from '@/shared/components/links/WowheadLink.svelte';
    import WowthingImage from '@/shared/components/images/WowthingImage.svelte';

    type Props = {
        abomination: CovenantAbomination;
        charHas: boolean;
        feature: CharacterShadowlandsCovenantFeature;
    };
    let { abomination, charHas, feature }: Props = $props();

    const { character } = getCharactersContext()();

    let canBuild = $derived(feature?.rank >= abomination.requiredRank);

    let [questItemId, userHasQuestItem] = $derived.by(() => {
        if (abomination.itemIds) {
            const itemIndex = classIdToArmorType[character.classId] - 1;
            const itemId = abomination.itemIds[itemIndex];
            return [itemId, userState.general.hasAppearanceBySource.has(itemId * 1000)];
        }
    });
</script>

<style lang="scss">
    .abomination {
        --collected-right: -1px;
        --collected-top: -2px;
        --image-border-width: 2px;
        --scale: 1.2;

        :global(> a) {
            display: block;
            height: 52px;
            position: relative;
        }
    }
    .not-buildable {
        filter: grayscale(100%) brightness(40%) sepia(100%) hue-rotate(-50deg) saturate(300%)
            contrast(0.9);
    }
    .costs {
        --image-margin-top: -4px;

        text-align: right;
        width: 100%;
    }
    .cost.status-success {
        filter: saturate(200%) contrast(200%);
    }
    .quest-item {
        --image-border-color: var(--quality4-color);

        position: absolute;
        top: -1px;
        right: 0;
    }
    .name {
        bottom: 1px;
    }
</style>

<div
    class={[
        'abomination',
        {
            missing: canBuild && !charHas,
            'not-buildable': !canBuild,
            'border-fail': !charHas && questItemId,
            'status-shrug': charHas && questItemId && !userHasQuestItem,
            'status-success': charHas && (!questItemId || userHasQuestItem),
        },
    ]}
>
    <WowheadLink
        type={abomination.name === 'Unity' ? 'quest' : 'spell'}
        id={abomination.name === 'Unity' ? abomination.questId : abomination.spellId}
    >
        <WowthingImage name="spell/{abomination.spellId}" size={48} border={2} />

        {#if questItemId}
            {#if userHasQuestItem}
                <CollectedIcon />
            {:else}
                <span class="quest-item drop-shadow">
                    <WowheadLink type="item" id={questItemId}>
                        <WowthingImage name="item/{questItemId}" size={20} border={2} />
                    </WowheadLink>
                </span>
            {/if}
        {/if}

        {#if abomination.shortName}
            <span class="name pill abs-center">{abomination.shortName}</span>
        {/if}
    </WowheadLink>

    {#if !charHas}
        <div class="costs">
            <div
                class={[
                    'cost',
                    { 'status-success': character.getItemCount(178061) >= abomination.flesh },
                ]}
                data-tooltip={`${abomination.flesh}x ${wowthingData.items.items.get(178061).name}`}
            >
                {abomination.flesh}
                <WowthingImage name="item/178061" size={16} border={1} />
            </div>

            {#if abomination.parts > 0}
                <div
                    class={[
                        'cost',
                        { 'status-success': character.getItemCount(183744) >= abomination.parts },
                    ]}
                    data-tooltip={`${abomination.parts}x ${wowthingData.items.items.get(183744).name}`}
                >
                    {abomination.parts}
                    <WowthingImage name="item/183744" size={16} border={1} />
                </div>
            {/if}
        </div>
    {/if}
</div>
