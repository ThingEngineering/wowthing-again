<script lang="ts">
    import { classOrder } from '@/data/character-class';
    import { AppearanceModifier } from '@/enums/appearance-modifier';
    import { InventoryType } from '@/enums/inventory-type';
    import { PlayableClass } from '@/enums/playable-class';
    import { iconLibrary, uiIcons } from '@/shared/icons';
    import { wowthingData } from '@/shared/stores/data';
    import { componentTooltip } from '@/shared/utils/tooltips';
    import { getGenderedName } from '@/utils/get-gendered-name';
    import getPercentClass from '@/utils/get-percent-class';
    import type { LazyConvertibleModifier } from '@/user-home/state/lazy/convertible.svelte';

    import { convertibleTypes } from './data';
    import type { ConvertibleCategory } from './types';

    import IconifyWrapper from '@/shared/components/images/IconifyWrapper.svelte';
    import Tooltip from './DifficultyTooltip.svelte';

    type Props = {
        classData: Record<number, Record<number, LazyConvertibleModifier>>;
        modifier: number;
        season: ConvertibleCategory;
    };
    let { classData, modifier, season }: Props = $props();
</script>

<style lang="scss">
    th {
        font-weight: 600;
    }
    th.name {
        text-align: left;
    }
    .name {
        --width: 10rem;
    }
    .counts {
        --width: 3rem;

        border-left: 1px solid var(--border-color);
        text-align: center;
    }
    .item-slot {
        --image-margin-top: -5px;
        --padding-left: 0;
        --padding-right: 0;
        --width: 6rem;

        border-left: 1px solid var(--border-color);
        padding-bottom: 0.2rem;
        padding-top: 0.2rem;
        text-align: center;
    }
</style>

{#if classData}
    <div class="wrapper">
        <table class="table table-striped">
            <thead>
                <tr>
                    <th class="name">
                        {#if modifier === AppearanceModifier.LookingForRaid}
                            Looking For Raid
                        {:else}
                            {AppearanceModifier[modifier]}
                        {/if}
                    </th>
                    <th class="counts">Now</th>
                    <th class="counts">Max</th>
                    {#each convertibleTypes as inventoryType}
                        <th class="item-slot">
                            {InventoryType[inventoryType]}
                        </th>
                    {/each}
                </tr>
            </thead>
            <tbody>
                {#each classOrder.filter( (classId) => (season.slug.startsWith('sl-') ? classId !== PlayableClass.Evoker : true) ) as classId (classId)}
                    {const characterClass = $derived(
                        wowthingData.static.characterClassById.get(classId)
                    )}
                    {const slotsHave = $derived(
                        Object.values(classData[classId] || {}).filter((mod) => mod.userHas).length
                    )}
                    {const slotsCouldHave = $derived(
                        Object.values(classData[classId] || {}).filter(
                            (mod) => mod.userHas || mod.anyIsConvertible || mod.anyIsUpgradeable
                        ).length
                    )}
                    {const slotsTotal = $derived(Object.values(classData[classId] || {}).length)}
                    <tr>
                        <td class="name class-{classId}">
                            {getGenderedName(characterClass.name, 0)}
                        </td>
                        <td class="counts {getPercentClass((slotsHave / slotsTotal) * 100)}">
                            {slotsHave}
                            /
                            {slotsTotal}
                        </td>
                        <td class="counts {getPercentClass((slotsCouldHave / slotsTotal) * 100)}">
                            {slotsCouldHave}
                            /
                            {slotsTotal}
                        </td>

                        {#each convertibleTypes as inventoryType}
                            {const data = $derived(classData[classId]?.[inventoryType])}
                            <td
                                class="item-slot"
                                use:componentTooltip={{
                                    component: Tooltip,
                                    props: {
                                        characterClass,
                                        inventoryType,
                                        modifier: data,
                                    },
                                }}
                            >
                                {#if data?.userHas}
                                    <IconifyWrapper cls="status-success" icon={uiIcons.yes} />
                                {:else if data?.anyIsConvertible || data?.anyIsPurchaseable || data?.anyIsUpgradeable}
                                    {#if data.anyIsPurchaseable}
                                        <IconifyWrapper
                                            cls={data.anyCanAfford ? 'status-shrug' : 'status-fail'}
                                            icon={iconLibrary.mdiCurrencyUsd}
                                            scale="0.85"
                                        />
                                    {/if}

                                    {#if data.anyIsUpgradeable}
                                        <IconifyWrapper
                                            cls={data.anyCanUpgrade
                                                ? 'status-shrug'
                                                : 'status-fail'}
                                            icon={uiIcons.plus}
                                        />
                                    {/if}

                                    {#if data.anyIsConvertible}
                                        <IconifyWrapper
                                            cls={data.anyCanConvert
                                                ? 'status-shrug'
                                                : 'status-fail'}
                                            icon={iconLibrary.gameShurikenAperture}
                                            scale="0.85"
                                        />
                                    {/if}
                                {:else}
                                    <span class="status-fail">---</span>
                                {/if}
                            </td>
                        {/each}
                    </tr>
                {/each}
            </tbody>
        </table>
    </div>
{:else}
    <p>NO DATA</p>
{/if}
