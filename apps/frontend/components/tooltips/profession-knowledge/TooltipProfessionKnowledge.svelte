<script lang="ts">
    import { wowthingData } from '@/shared/stores/data';
    import type { Profession } from '@/enums/profession';
    import type { TaskProfessionQuest } from '@/types/data';
    import type { CharacterProps } from '@/types/props';

    import ParsedText from '@/shared/components/parsed-text/ParsedText.svelte';
    import ProfessionIcon from '@/shared/components/icons/ProfessionIcon.svelte';
    import YesNoIcon from '@/shared/components/icons/YesNoIcon.svelte';

    type Props = CharacterProps & {
        reputationId: number;
        zoneData: {
            // have: number;
            // total: number;
            items: {
                have: boolean;
                profession: Profession;
                itemId?: number;
                quest?: TaskProfessionQuest;
                source?: string;
            }[];
        };
        zoneName: string;
    };
    let { character, reputationId, zoneData, zoneName }: Props = $props();

    let characterRenown = $derived(
        reputationId ? Math.floor((character.reputations?.[reputationId] ?? 0) / 2500) : 0
    );

    let totalCosts = $derived.by(() => {
        // eslint-disable-next-line svelte/prefer-svelte-reactivity
        const ret = new Set<number>();
        for (const item of zoneData.items) {
            for (const cost of item.quest?.costs || []) {
                ret.add(cost.currencyId || cost.itemId + 1000000);
            }
        }
        return ret;
    });
</script>

<style lang="scss">
    .profession {
        --image-border-width: 1px;

        padding-left: 0;
        padding-right: 0;
        text-align: center;
        width: 1.4rem;
    }
    .have {
        padding-left: 0.2rem;
        padding-right: 0.2rem;
        text-align: center;
        width: 1.8rem;
    }
    .name {
        max-width: 15rem;
        text-align: left;
        width: 15rem;
    }
    .costs {
        --image-border-width: 1px;

        width: 4rem;
    }
</style>

<div class="wowthing-tooltip">
    <h4>{character.name}</h4>
    <h5>{zoneName}</h5>
    <table class="table-striped">
        <tbody>
            {#each zoneData.items as { have, itemId, profession, quest, source }}
                {const actualItemId = $derived(itemId || quest?.itemId || 0)}
                {const actualSource = $derived(source || quest?.source)}
                <tr>
                    <td class={['have', { 'status-success': have, 'status-fail': !have }]}>
                        <YesNoIcon state={have} />
                    </td>
                    <td class="profession">
                        <ProfessionIcon id={profession} />
                    </td>

                    {#if actualItemId > 0}
                        {const item = $derived(wowthingData.items.items.get(actualItemId))}
                        <td class="name quality{item.quality} text-overflow">
                            {item.name}
                        </td>
                    {:else}
                        <td class="name quality5">Profession Master</td>
                    {/if}

                    {#if quest?.costs?.length > 0}
                        <td class={['costs', { faded: have }]}>
                            {#each quest.costs as { amount, currencyId, itemId }}
                                {const text = $derived(
                                    `{priceShort:${amount}|${itemId ? itemId + 1000000 : currencyId}}`
                                )}
                                <ParsedText {text} />
                            {/each}
                        </td>
                    {/if}

                    {#if actualSource && actualSource !== 'undefined'}
                        {const renown = $derived(parseInt(actualSource.split(' ')[1]))}
                        {#if renown}
                            <td
                                class={[
                                    'source',
                                    {
                                        'status-fail': renown > characterRenown,
                                        'status-success': renown <= characterRenown,
                                    },
                                ]}
                            >
                                R {renown}
                            </td>
                        {/if}
                    {/if}
                </tr>
            {/each}
        </tbody>
    </table>

    {#if reputationId || totalCosts.size > 0}
        <div class="bottom">
            {#if reputationId}
                <span>
                    {wowthingData.static.reputationById.get(reputationId).name}
                    {characterRenown}
                </span>
            {/if}

            {#if totalCosts.size > 0}
                {#each totalCosts as costId}
                    {const amount = $derived(
                        costId > 1000000
                            ? character.getItemCount(costId - 1000000)
                            : character.currencies?.[costId]?.quantity || 0
                    )}
                    <ParsedText text={`{priceShort:${amount}|${costId}}`} />
                {/each}
            {/if}
        </div>
    {/if}
</div>
