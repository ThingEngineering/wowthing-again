<script lang="ts">
    import {
        currentUpgrade1,
        currentUpgrade2,
        currentUpgrade3,
        currentUpgrade4,
    } from './convertible/data';
    import { Constants } from '@/data/constants';
    import { iconStrings } from '@/data/icons';
    import { InventoryType } from '@/enums/inventory-type';
    import { iconLibrary, uiIcons } from '@/shared/icons';
    import { wowthingData } from '@/shared/stores/data';
    import { getItemUrl } from '@/utils/get-item-url';
    import { getBonusIdCraftingStat } from '@/utils/items/get-bonus-id-crafting-stat';
    import type { Character, CharacterGear } from '@/types';
    import type { ItemDataItem } from '@/types/data/item';
    import type { Icon } from '@/types/icons';
    import type { CharacterProps } from '@/types/props';
    import type { ConvertibleCategoryUpgrade } from './convertible/types';

    import CraftedQualityIcon from '@/shared/components/icons/CraftedQualityIcon.svelte';
    import IconifyWrapper from '@/shared/components/images/IconifyWrapper.svelte';
    import WowthingImage from '@/shared/components/images/WowthingImage.svelte';
    import WowheadLink from '@/shared/components/links/WowheadLink.svelte';

    type Props = Partial<CharacterProps> & {
        gear: Partial<CharacterGear>;
        character?: Character;
        forceCrafted?: boolean;
        tierPieces?: number[];
        showItemLevel?: boolean;
        useHighlighting?: boolean;
        useItemCount?: boolean;
        failStateFunc?: (item: ItemDataItem) => boolean;
    };

    let {
        gear,
        character,
        forceCrafted,
        showItemLevel = true,
        tierPieces,
        useHighlighting,
        useItemCount,
        failStateFunc,
    }: Props = $props();

    function getIconName(): [string, number] {
        let tiers: ConvertibleCategoryUpgrade[][];
        for (const bonusId of gear.equipped.bonusIds) {
            if (!wowthingData.items.itemBonusCurrentSeason.has(bonusId)) {
                continue;
            }

            const upgrade = wowthingData.items.itemBonusToUpgrade[bonusId];
            if (upgrade?.[0] > 0 && upgrade[1] < upgrade[2]) {
                if (upgrade[0] === Constants.upgradeTiers.explorer) {
                    tiers = [null, null];
                } else if (upgrade[0] === Constants.upgradeTiers.adventurer) {
                    tiers = [null, currentUpgrade1];
                } else if (upgrade[0] === Constants.upgradeTiers.veteran) {
                    tiers = [currentUpgrade1, currentUpgrade2];
                } else if (upgrade[0] === Constants.upgradeTiers.champion) {
                    tiers = [currentUpgrade2, currentUpgrade3];
                } else if (upgrade[0] === Constants.upgradeTiers.hero) {
                    tiers = [currentUpgrade3, currentUpgrade4];
                } else if (upgrade[0] === Constants.upgradeTiers.myth) {
                    tiers = [currentUpgrade4, null];
                } else {
                    console.log('Unknown upgrade data', upgrade);
                }

                if (upgrade[1] < 4 && tiers[0]) {
                    return getCurrencyData(tiers[0][0]);
                } else if (upgrade[1] >= 4 && tiers[1] && (tiers.length === 2 || upgrade[1] < 8)) {
                    return getCurrencyData(tiers[1][0]);
                } else if (upgrade[1] >= 8 && tiers[2]) {
                    return getCurrencyData(tiers[2][0]);
                }

                return ['currency/3008', 0];
            }
        }

        return [null, 0];
    }

    function getCurrencyData(tier: ConvertibleCategoryUpgrade): [string, number] {
        return [
            `currency/${tier.upgradeId}`,
            Math.floor((character.currencies?.[tier.upgradeId]?.quantity || 0) / tier.upgradeCost),
        ];
    }

    const getUpgradeData = () => {
        for (const bonusId of gear.equipped.bonusIds) {
            if (wowthingData.items.itemBonusCurrentSeason.has(bonusId)) {
                const upgrades = wowthingData.items.itemBonusToUpgrade[bonusId];
                if (upgrades) {
                    return upgrades;
                }
            }
        }
    };

    const statEnchants: Record<number, Icon> = {
        7975: uiIcons.circleP, // Perception
        7977: uiIcons.circleR, // Resourcefulness
        8003: uiIcons.circleF, // Finesse
        8005: uiIcons.circleM, // Multicrafting
        8033: uiIcons.circleD, // Deftness
        8035: uiIcons.circleI, // Ingenuity
    };

    const statModifiers: Record<number, Icon> = {
        76: uiIcons.circleR, // Resourcefulness
        77: uiIcons.circleF, // Finesse
        78: uiIcons.circleD, // Deftness
        79: uiIcons.circleP, // Perception
        80: uiIcons.circleS, // Speed
        81: uiIcons.circleM, // Multicrafting
        82: uiIcons.circleI, // Ingenuity
    };
</script>

<style lang="scss">
    .gear {
        height: 48px;
        padding: 2px;
        position: relative;
        text-align: center;
        width: 48px;

        --image-border-width: 2px;
        --image-margin-top: 0;

        :global(.quality3 .item-level) {
            filter: brightness(120%);
        }
        :global(.quality4 .item-level) {
            filter: brightness(120%);
        }
    }
    .item-level {
        background-color: var(--color-highlight-background);
        border: 1px solid var(--border-color);
        border-radius: var(--border-radius-small);
        bottom: 1px;
        //color: #ffffff;
        font-size: 0.9rem;
        line-height: 1;
        padding: 0 2px 1px 2px;
        pointer-events: none;
        position: absolute;
        left: 50%;
        transform: translateX(-50%);
        white-space: nowrap;

        &.left {
            color: var(--color-body-text);
            font-size: 0.85rem;
            left: 3px;
            transform: none;
        }
        &.right {
            left: auto;
            right: 3px;
            transform: none;
        }
    }
    .no-problem {
        > * {
            opacity: var(--opacity-faded);
        }
    }
    .problems {
        --image-border-color: #ffff00;

        display: flex;
        height: 24px;
        justify-content: flex-end;
        opacity: 1;
        pointer-events: none;
        position: absolute;
        right: 0;
        top: -2px;
        z-index: 1;
    }
    .icon {
        --image-border-width: 0;

        background: var(--color-thing-background);
        border: 2px solid var(--image-border-color);
        border-radius: var(--border-radius);
        color: var(--color-success);
        display: flex;
        height: 24px;
        width: 24px;

        &.faded {
            --image-border-color: #bbb;
        }
    }
    .crafted-modifier,
    .crafted-enchant {
        --scale: 1.2;

        border-radius: 50%;
        pointer-events: none;
        position: absolute;
        height: 23px;
        left: 0px;
        width: 23px;
    }
    .crafted-modifier {
        top: -1px;
    }
    .crafted-enchant {
        bottom: 2px;
    }
    .crafted-quality {
        pointer-events: none;
        position: absolute;
        right: -2px;
        top: -2px;
    }
    .upgrade-level {
        font-size: 90%;
        word-spacing: -0.2ch;
    }
</style>

<td class={['gear', { 'no-problem': useHighlighting && !gear.highlight }]}>
    {#if gear.equipped !== undefined}
        {#if gear.equipped.itemId === Constants.items.petCage}
            {const pet = $derived(wowthingData.static.petById.get(gear.equipped.context))}
            <!-- this component does way too much-->
            <WowheadLink id={pet.creatureId} type="npc" extraClass="quality{gear.equipped.quality}">
                <WowthingImage name="spell/{pet.spellId}" size={40} border={2} />
                <span class="item-level">{gear.equipped.itemLevel}</span>
            </WowheadLink>
        {:else}
            {const item = $derived(wowthingData.items.items.get(gear.equipped.itemId))}
            {const failState = $derived(failStateFunc?.(item))}
            <a
                class={failState ? 'border-fail' : `quality${gear.equipped.quality}`}
                href={getItemUrl(gear.equipped, character, tierPieces)}
            >
                <WowthingImage name="item/{gear.equipped.itemId}" size={40} border={2} />

                {#if useItemCount}
                    {#if item?.equippable}
                        <span class="item-level right">{gear.equipped.itemLevel}</span>
                    {:else if (gear.equipped.count || 0) > 1}
                        <span class="item-level left">x{gear.equipped.count}</span>
                    {/if}
                {:else if showItemLevel}
                    <span class="item-level">{gear.equipped.itemLevel}</span>
                {/if}
            </a>

            {#if gear.highlight}
                <div class="problems">
                    {#if gear.missingEnchant}
                        <WowthingImage name={Constants.icons.enchant} size={20} border={2} />
                    {/if}

                    {#if gear.missingGem}
                        <WowthingImage name={Constants.icons.gem} size={20} border={2} />
                    {/if}

                    {#if gear.missingHeirloom}
                        <WowthingImage name={Constants.icons.heirloom} size={20} border={2} />
                    {/if}

                    {#if gear.missingUpgrade}
                        {const [iconName, crestCount] = $derived(getIconName())}
                        <div
                            class={[
                                'icon',
                                {
                                    'border-success': iconName && crestCount > 0,
                                    faded: iconName && crestCount === 0,
                                },
                            ]}
                            style:--image-margin-top={iconName ? '0' : '-2px'}
                        >
                            {#if iconName}
                                <WowthingImage border={0} name={iconName} size={20} />
                            {:else}
                                <IconifyWrapper icon={iconStrings['plus']} />
                            {/if}
                        </div>
                    {/if}
                </div>
            {:else if gear.equipped.craftedQuality > 0 || forceCrafted || item?.craftingQuality}
                {const statModifier = $derived(
                    getBonusIdCraftingStat(gear.equipped.bonusIds || [])
                )}
                {#if statModifiers[statModifier]}
                    <div class="crafted-modifier drop-shadow2">
                        <IconifyWrapper icon={statModifiers[statModifier]} />
                    </div>
                {/if}

                <div class="crafted-quality">
                    <CraftedQualityIcon
                        quality={Math.max(
                            1,
                            gear.equipped.craftedQuality || item?.craftingQuality || 0
                        )}
                    />
                </div>

                {#if item?.inventoryType === InventoryType.ProfessionTool}
                    {const statEnchantIcon = $derived(
                        statEnchants[gear.equipped.enchantmentIds[0]]
                    )}
                    {#if statEnchantIcon}
                        <div class="crafted-enchant drop-shadow2">
                            <IconifyWrapper icon={statEnchantIcon} />
                        </div>
                    {:else}
                        <div class="crafted-enchant status-warn drop-shadow">
                            <IconifyWrapper icon={iconLibrary.mdiLetterX} />
                        </div>
                    {/if}
                {/if}
            {:else}
                {const upgradeData = $derived(getUpgradeData())}
                {#if upgradeData?.[0] > 0}
                    {const upgradeString = $derived(
                        wowthingData.static.sharedStringById.get(upgradeData[0])
                    )}
                    {const percent = $derived((upgradeData[1] / upgradeData[2]) * 100)}
                    <span
                        class={[
                            'upgrade-level pill abs-center',
                            {
                                'status-fail': percent === 0,
                                'status-shrug': percent > 0 && percent < 100,
                                'status-success': percent === 100,
                            },
                        ]}
                    >
                        {upgradeString.charAt(0)}
                        {upgradeData[1]}/{upgradeData[2]}
                    </span>
                {/if}
            {/if}
        {/if}
    {/if}
</td>
