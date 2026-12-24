<script lang="ts">
    import type { Component } from 'svelte';

    import { browserState } from '@/shared/state/browser.svelte';
    import { settingsState } from '@/shared/state/settings.svelte';
    import { sharedState } from '@/shared/state/shared.svelte';
    import { removedHomeChoices } from '@/user-home/components/settings/data';
    import type { CharacterProps } from '@/types/props';
    import { setHomeContext } from './context';
    import { delegatedTooltips } from './utils/delegated-tooltips';

    import CharacterTable from '@/components/character-table/CharacterTable.svelte';
    import GroupHead from './table/HomeTableGroupHead.svelte';
    import RowAnima from './table/row/HomeTableRowAnima.svelte';
    import RowBagSpace from '../character-table/row/BagSpace.svelte';
    import RowBestItemLevel from '@/components/character-table/row/BestItemLevel.svelte';
    import RowCovenant from './table/row/HomeTableRowCovenant.svelte';
    import RowCurrencies from './table/row/HomeTableRowCurrencies.svelte';
    import RowCurrentLocation from './table/row/HomeTableRowCurrentLocation.svelte';
    import RowGear from './table/row/HomeTableRowGear.svelte';
    import RowGold from './table/row/HomeTableRowGold.svelte';
    import RowGoldWorldQuests from './table/row/HomeTableRowGoldWorldQuests.svelte';
    import RowGuild from './table/row/HomeTableRowGuild.svelte';
    import RowHearthLocation from './table/row/HomeTableRowHearthLocation.svelte';
    import RowItemLevel from '@/components/character-table/row/ItemLevel.svelte';
    import RowItems from './table/row/HomeTableRowItems.svelte';
    import RowKeystone from '@/components/character-table/row/Keystone.svelte';
    import RowLastSeenAddon from '@/components/character-table/row/LastSeenAddon.svelte';
    import RowLockouts from './table/row/HomeTableRowLockouts.svelte';
    import RowMovementSpeed from '../character-table/row/MovementSpeed.svelte';
    import RowMythicPlusScore from '@/components/character-table/row/RaiderIo.svelte';
    import RowPlayedTime from './table/row/HomeTableRowPlayedTime.svelte';
    import RowProfessionConcentrationDragonflight from './table/row/wrappers/ProfessionConcentrationDragonflight.svelte';
    import RowProfessionConcentrationMidnight from './table/row/wrappers/ProfessionConcentrationMidnight.svelte';
    import RowProfessionConcentrationTheWarWithin from './table/row/wrappers/ProfessionConcentrationTheWarWithin.svelte';
    import RowProfessionCooldowns from './table/row/HomeTableRowProfessionCooldowns.svelte';
    import RowProfessionEquipment from './table/row/HomeTableRowProfessionEquipment.svelte';
    import RowProfessionMoxie from './table/row/HomeTableRowProfessionMoxie.svelte';
    import RowProfessionWorkOrders from './table/row/HomeTableRowProfessionWorkOrders.svelte';
    import RowProfessionsPrimary from './table/row/HomeTableRowProfessionsPrimary.svelte';
    import RowProfessionsSecondary from './table/row/HomeTableRowProfessionsSecondary.svelte';
    import RowProfessionsV2 from './table/row/HomeTableRowProfessionsV2.svelte';
    import RowProgress from './table/row/HomeTableRowProgress.svelte';
    import RowRestedExperience from './table/row/HomeTableRowRestedExperience.svelte';
    import RowSettings from './table/row/HomeTableRowSettings.svelte';
    import RowStatuses from './table/row/HomeTableRowStatuses.svelte';
    import RowTasks from './table/row/HomeTableRowTasks.svelte';
    import RowVaultDungeon from '@/components/character-table/row/VaultDungeon.svelte';
    import RowVaultRaid from '@/components/character-table/row/VaultRaid.svelte';
    import RowVaultWorld from '@/components/character-table/row/VaultWorld.svelte';
    import ViewSwitcher from './view-switcher/ViewSwitcher.svelte';

    let { characterLimit = 0 } = $props();

    let isPublic = $derived(sharedState.public);
    let activeView = $derived(
        settingsState.value.views.find(
            (view) => view.id === browserState.current.home.activeView
        ) || settingsState.value.views[0]
    );

    setHomeContext(() => ({ activeView }));

    const fieldComponent: Record<string, Component<CharacterProps, unknown, ''>> = {
        anima: RowAnima,
        bagSpace: RowBagSpace,
        bestItemLevel: RowBestItemLevel,
        covenant: RowCovenant,
        currencies: RowCurrencies,
        currentLocation: RowCurrentLocation,
        gear: RowGear,
        gold: RowGold,
        goldWorldQuests: RowGoldWorldQuests,
        guild: RowGuild,
        hearthLocation: RowHearthLocation,
        itemLevel: RowItemLevel,
        items: RowItems,
        keystone: RowKeystone,
        lastSeenAddon: RowLastSeenAddon,
        lockouts: RowLockouts,
        mythicPlusScore: RowMythicPlusScore,
        playedTime: RowPlayedTime,
        professionConcentration: RowProfessionConcentrationMidnight,
        professionConcentrationTWW: RowProfessionConcentrationTheWarWithin,
        professionConcentrationDF: RowProfessionConcentrationDragonflight,
        professionCooldowns: RowProfessionCooldowns,
        professionEquipment: RowProfessionEquipment,
        professionMoxie: RowProfessionMoxie,
        professionWorkOrders: RowProfessionWorkOrders,
        professions: RowProfessionsPrimary,
        professionsSecondary: RowProfessionsSecondary,
        professionsV2: RowProfessionsV2,
        progress: RowProgress,
        restedExperience: RowRestedExperience,
        statsSpeed: RowMovementSpeed,
        statusIcons: RowStatuses,
        tasks: RowTasks,
        vaultMythicPlus: RowVaultDungeon,
        vaultRaid: RowVaultRaid,
        vaultWorld: RowVaultWorld,
    };
</script>

<style lang="scss">
    .wrapper-column {
        gap: 0;
    }
</style>

<div class="wrapper-column" use:delegatedTooltips>
    <ViewSwitcher />

    <CharacterTable isHome={true} {characterLimit}>
        {#snippet groupHead(groupByContext, groupIndex, group)}
            <GroupHead {group} {groupIndex} {groupByContext} />
        {/snippet}

        {#snippet rowExtra(character)}
            {#each activeView.homeFields as field (field)}
                {const FieldComponent = $derived(fieldComponent[field])}
                {#if FieldComponent}
                    <FieldComponent {character} />
                {:else if !removedHomeChoices.has(field)}
                    <td>&nbsp;</td>
                {/if}
            {/each}

            {#if !isPublic}
                <RowSettings {character} />
            {/if}
        {/snippet}
    </CharacterTable>
</div>
