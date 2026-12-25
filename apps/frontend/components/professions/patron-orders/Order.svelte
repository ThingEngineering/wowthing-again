<script lang="ts">
    import { DateTime } from 'luxon';

    import { wowthingData } from '@/shared/stores/data';
    import { timeStore } from '@/shared/stores/time';
    import { toNiceDuration, toNiceNumber } from '@/utils/formatting';
    import type { StaticDataProfessionAbility } from '@/shared/stores/static/types';
    import type { CharacterPatronOrder } from '@/types/character';
    import type { CharacterProps } from '@/types/props';

    import type { CommodityData } from './auction-store';

    import CraftedQualityIcon from '@/shared/components/icons/CraftedQualityIcon.svelte';
    import WowthingImage from '@/shared/components/images/WowthingImage.svelte';
    import WowheadLink from '@/shared/components/links/WowheadLink.svelte';
    import { timeState } from '@/shared/state/time.svelte';

    type Props = CharacterProps & {
        commodities?: CommodityData;
        patronOrder?: CharacterPatronOrder;
    };
    let { character, commodities, patronOrder }: Props = $props();

    let abilityInfo = $derived(
        wowthingData.static.professionAbilityByAbilityId.get(patronOrder.skillLineAbilityId)
    );
    let ability = $derived(abilityInfo.ability);
    let notLearned = $derived(
        !character.professions?.[abilityInfo.professionId]?.knownRecipes?.has(
            patronOrder.skillLineAbilityId
        )
    );
    let providedReagents: Record<number, number> = $derived(
        Object.fromEntries(patronOrder.reagents.map((reagent) => [reagent.itemId, reagent.count]))
    );
    let timeRemaining = $derived(
        DateTime.fromSeconds(patronOrder.expirationTime, { zone: 'utc' })
            .diff(timeState.time)
            .toMillis()
    );

    let craftingPrice = $derived.by(() => {
        let ret = 0;

        for (const reagent of ability.categoryReagents) {
            const itemIds =
                wowthingData.static.reagentCategoriesById.get(reagent.categoryIds[0]) || [];
            if (itemIds.some((itemId) => providedReagents[itemId] !== undefined)) {
                continue;
            }

            const minPrice = Math.min(
                ...itemIds.map(
                    (itemId) => commodities.regions?.[character.realm.region]?.[itemId] || 999999999
                )
            );
            ret += reagent.count * minPrice;
        }

        for (const [count, itemId] of ability.itemReagents) {
            if (providedReagents[itemId] !== undefined) {
                continue;
            }

            ret += count * (commodities.regions?.[character.realm.region]?.[itemId] || 999999999);
        }

        return ret;
    });
</script>

<style lang="scss">
    .flex-wrapper {
        --image-margin-top: -4px;

        align-items: center;
        justify-content: start;

        &:not(:last-child) {
            border-bottom: 1px solid var(--border-color);
        }
    }
    .remaining {
        padding: 0 0.3rem;
        text-align: right;
        width: 5rem;
    }
    .quality {
        text-align: center;
        width: 2.4rem;
    }
    .item {
        --image-margin-top: -4px;

        padding: 0 0.3rem;
        width: 20rem;
    }
    .gold {
        text-align: right;
        padding: 0 0.3rem;
        width: 4rem;
    }
    .cost {
        text-align: right;
        padding: 0 0.3rem;
        width: 4.4rem;
    }
    .rewards {
        --color-link: $text-color;

        display: flex;
        gap: 0.2rem;
        padding: 0 0.3rem 0 0;
    }
    .reward {
        --image-margin-top: -4px;

        text-align: right;
        width: 3.1rem;
    }
    .reagents {
        display: flex;
        gap: 0.2rem;
        padding: 0 0.3rem;
        min-width: 22.8rem;
    }
    .reagent {
        --image-margin-top: -4px;

        text-align: right;
        width: 3.5rem;
    }
</style>

{#if patronOrder}
    <div class={['flex-wrapper', { faded: notLearned }]}>
        <div class="remaining">
            <code class={{ 'status-warn': timeRemaining < 43200000 }}>
                {@html toNiceDuration(timeRemaining)}
            </code>
        </div>
        <div class="quality border-left">
            <CraftedQualityIcon quality={patronOrder.minQuality} />
        </div>
        <div
            class="item text-overflow quality{wowthingData.items.items.get(patronOrder.itemId)
                .quality}"
        >
            <WowheadLink type="spell" id={ability.spellId}>
                <WowthingImage name="item/{patronOrder.itemId}" size={20} border={1} />
                {wowthingData.items.items.get(patronOrder.itemId).name}
            </WowheadLink>
        </div>
        <div class={['gold border-left', { 'status-warn': notLearned }]} data-tooltip="Gold reward">
            {(patronOrder.tipAmount / 10000).toFixed(1)} g
        </div>
        <div class="rewards border-left">
            {#each patronOrder.rewards as reward (reward.itemId)}
                {const linkType = $derived(reward.itemId < 5000 ? 'currency' : 'item')}
                {const quality = $derived(
                    reward.itemId < 5000
                        ? 4
                        : wowthingData.items.items.get(reward.itemId)?.quality || 1
                )}
                <div class="reward">
                    <WowheadLink type={linkType} id={reward.itemId}>
                        {reward.count}
                        <WowthingImage
                            name="{linkType}/{reward.itemId}"
                            size={20}
                            border={1}
                            cls={`quality${quality}-border`}
                        />
                    </WowheadLink>
                </div>
            {/each}
            {#if patronOrder.rewards.length === 1}
                <div class="reward"></div>
            {/if}
        </div>
        <div
            class={[
                'cost border-left',
                {
                    'status-success': craftingPrice * 100 <= patronOrder.tipAmount,
                    'status-warn': craftingPrice * 100 > patronOrder.tipAmount,
                },
            ]}
            data-tooltip="APPROXIMATE cost to craft"
        >
            -{toNiceNumber(Math.floor(craftingPrice / 100))} g
        </div>
        <div class="reagents border-left">
            {#each ability.itemReagents as [count, itemId] (itemId)}
                {const provided = $derived(providedReagents[itemId] || 0)}
                <div
                    class={[
                        'reagent',
                        {
                            'status-success': provided >= count,
                            'border-success': provided >= count,
                            'status-warn': provided < count,
                            'border-warn': provided < count,
                        },
                    ]}
                >
                    <WowheadLink type="item" id={itemId}>
                        {count}
                        <WowthingImage name="item/{itemId}" size={20} border={1} />
                    </WowheadLink>
                </div>
            {/each}

            {#each ability.categoryReagents as abilityReagent}
                {const category = $derived(
                    wowthingData.static.reagentCategoriesById.get(abilityReagent.categoryIds[0])
                )}
                {#if category}
                    {const provided = $derived(
                        category.reduce((a, b) => a + (providedReagents[b] || 0), 0)
                    )}
                    <div
                        class={[
                            'reagent',
                            {
                                'status-success': provided >= abilityReagent.count,
                                'border-success': provided >= abilityReagent.count,
                                'status-warn': provided < abilityReagent.count,
                                'border-warn': provided < abilityReagent.count,
                            },
                        ]}
                    >
                        <WowheadLink type="item" id={category[0]}>
                            {abilityReagent.count}
                            <WowthingImage name="item/{category[0]}" size={20} border={1} />
                        </WowheadLink>
                    </div>
                {:else}
                    {JSON.stringify(abilityReagent)}
                {/if}
            {/each}
        </div>
    </div>
{:else}
    <div class="flex-wrapper">
        <div class="remaining">No active patron orders!</div>
        <div class="quality"></div>
        <div class="item"></div>
        <div class="gold"></div>
        <div class="rewards">
            <div class="reward"></div>
            <div class="reward"></div>
        </div>
        <div class="cost"></div>
        <div class="reagents"></div>
    </div>
{/if}
