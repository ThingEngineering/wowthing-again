<script lang="ts">
    import { expansionSlugMap } from '@/data/expansion';
    import { getNameForFaction } from '@/utils/get-name-for-faction';
    import getPercentClass from '@/utils/get-percent-class';
    import type {
        StaticDataProfession,
        StaticDataProfessionAbility,
        StaticDataProfessionCategory,
        StaticDataSubProfession,
    } from '@/shared/stores/static/types';
    import type { CharacterSubProfession, UserCount } from '@/types';

    import { getCharactersContext } from '../context';
    import type { CharacterProfessionsParams } from './types';

    import ProfessionSpecializationIcon from '@/shared/components/icons/ProfessionSpecializationIcon.svelte';
    import ProgressBar from '@/components/common/ProgressBar.svelte';
    import Table from './CharacterProfessionsProfessionTable.svelte';

    type Props = {
        params: CharacterProfessionsParams;
        staticProfession: StaticDataProfession;
    };
    let { params, staticProfession }: Props = $props();

    const { character } = getCharactersContext()();

    let expansion = $derived(expansionSlugMap[params.expansion]);
    let charProfession = $derived(character.professions[staticProfession.id]);

    let {
        charSubProfession,
        filteredCategories,
        hasFirstCraft,
        knownRecipes,
        rootCategory,
        stats,
        subProfession,
    } = $derived.by(() => {
        const ret: {
            charSubProfession?: CharacterSubProfession;
            filteredCategories?: Record<number, StaticDataProfessionAbility[]>;
            hasFirstCraft?: boolean;
            knownRecipes?: Set<number>;
            rootCategory?: StaticDataProfessionCategory;
            stats?: UserCount;
            subProfession?: StaticDataSubProfession;
        } = {};

        if (expansion && charProfession) {
            ret.subProfession = staticProfession.expansionSubProfession[expansion.id];
            ret.charSubProfession = charProfession?.subProfessions?.[ret.subProfession.id];

            ret.knownRecipes = charProfession?.knownRecipes;
            ret.filteredCategories = charProfession?.filteredCategories || {};
            ret.stats = charProfession?.subProfessionStats?.[ret.subProfession.id];

            ret.rootCategory = staticProfession.expansionCategory?.[expansion.id];
            if (ret.rootCategory) {
                while (ret.rootCategory.children.length === 1) {
                    ret.rootCategory = ret.rootCategory.children[0];
                }
            }

            ret.hasFirstCraft = ret.rootCategory.children.some((child) =>
                child.abilities.some((ability) => !!ability.firstCraftQuestId)
            );
        }

        return ret;
    });

    const getProgressClass = (current: number, max: number) => {
        if (current === 0) {
            return 'border-fail';
        } else {
            return `${getPercentClass((current / max) * 100)}-border`;
        }
    };
</script>

<style lang="scss">
    .professions-wrapper {
        display: flex;
        flex-direction: column;
        gap: 0.75rem;
        width: 100%;
    }
    .professions-container {
        column-count: 2;
        gap: 1rem;
        grid-template-columns: 1fr 1fr;

        :global(button:first-child a) {
            margin-right: 0.2rem;
        }
    }
</style>

{#snippet professionTitle()}
    <ProfessionSpecializationIcon {character} professionId={staticProfession.id} />
    {getNameForFaction(subProfession.name, character.faction)}
{/snippet}

{#if expansion}
    <div class="professions-wrapper">
        <div class="professions-container">
            <ProgressBar
                cls={getProgressClass(
                    charSubProfession?.skillCurrent || 0,
                    charSubProfession?.skillMax || 1
                )}
                have={charSubProfession?.skillCurrent || 0}
                total={charSubProfession?.skillMax || -1}
                title={professionTitle}
            />

            {#if stats?.total > 0}
                <ProgressBar
                    cls={getProgressClass(stats.have, stats.total)}
                    have={stats.have}
                    total={stats.total}
                    title="Known recipes"
                />
            {/if}
        </div>

        {#if rootCategory}
            <div class="professions-container">
                {#if rootCategory.abilities.length > 0}
                    <Table
                        category={rootCategory}
                        {character}
                        {charSubProfession}
                        {filteredCategories}
                        {hasFirstCraft}
                        {knownRecipes}
                    />
                {/if}

                {#each rootCategory.children as child (child)}
                    <Table
                        category={child}
                        {character}
                        {charSubProfession}
                        {filteredCategories}
                        {hasFirstCraft}
                        {knownRecipes}
                    />
                {/each}
            </div>
        {/if}
    </div>
{/if}
