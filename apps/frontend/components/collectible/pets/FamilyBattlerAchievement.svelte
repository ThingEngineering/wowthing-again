<script lang="ts">
    import { achievementIdToDailyQuestIds, criteriaIdToWorldQuestId } from '@/data/battle-pets';
    import { battlePetOrder, BattlePetType } from '@/enums/battle-pet-type';
    import { iconLibrary, uiIcons } from '@/shared/icons';
    import { timeState } from '@/shared/state/time.svelte';
    import { dynamicDataStore } from '@/user-home/stores/dynamicData.svelte';
    import { userState } from '@/user-home/state/user';
    import type { FamilyBattlerData } from './family-battler-data.svelte';

    import BattlePetTypeIcon from '@/shared/components/icons/BattlePetTypeIcon.svelte';
    import CollectibleCount from '../CollectibleCount.svelte';
    import IconifyWrapper from '@/shared/components/images/IconifyWrapper.svelte';
    import WowheadLink from '@/shared/components/links/WowheadLink.svelte';
    import YesNoIcon from '@/shared/components/icons/YesNoIcon.svelte';

    let { familyBattleData }: { familyBattleData: FamilyBattlerData } = $props();

    let allWorldQuests = $derived(
        dynamicDataStore
            .getCachedQuests(userState.general.allRegions[0])
            .filter((worldQuest) => worldQuest.expires > timeState.time)
            .map((worldQuest) => worldQuest.questId)
    );
    let dailyQuestIds = $derived(
        achievementIdToDailyQuestIds[familyBattleData.familyBattle.achievementId]
    );

    const isDailyQuestCompleted = (questId: number) =>
        userState.general.activeCharacters
            .filter((char) => char.dailyReset > timeState.time)
            .some((char) =>
                userState.quests.characterById.get(char.id)?.hasQuestById?.has(questId)
            );
</script>

<style lang="scss">
    .name {
        --image-margin-top: -4px;
        --width: 20rem;

        max-width: var(--width);
    }
    .icon {
        --image-margin-top: -2px;
        --width: 4rem;

        border-left: 1px solid var(--border-color);
        text-align: center;
    }
    .blank {
        background: var(--color-body-background);
    }
    th.blank {
        border-right-width: 0 !important;
        border-top-width: 0 !important;
    }
    td.blank {
        border-bottom-width: 0 !important;

        &:first-child {
            border-left-width: 0 !important;
        }
        &:last-child {
            border-right-width: 0 !important;
        }
    }
</style>

<table class="table table-striped">
    <thead>
        <tr>
            <th>
                <WowheadLink type="achievement" id={familyBattleData.familyBattle.achievementId}>
                    {familyBattleData.name}
                </WowheadLink>
            </th>
            {#each battlePetOrder as battlePetType (battlePetType)}
                <th class="icon">
                    <BattlePetTypeIcon size={40} {battlePetType} />
                </th>
            {/each}
            <th class="blank b-l"></th>
        </tr>
    </thead>
    <tbody>
        {#each familyBattleData.rows as row, rowIndex (row.name)}
            {const dailyQuestId = $derived(dailyQuestIds?.[rowIndex])}
            {const dailyQuestCompleted = $derived(
                !!dailyQuestId && isDailyQuestCompleted(dailyQuestId)
            )}
            {const worldQuestId = $derived(criteriaIdToWorldQuestId[row.criteriaId])}
            <tr
                class={{
                    faded:
                        dailyQuestCompleted ||
                        (!!worldQuestId && !allWorldQuests.includes(worldQuestId)),
                }}
                data-criteria-id={row.criteriaId}
            >
                <td class="name text-overflow">
                    {#if dailyQuestId}
                        <IconifyWrapper
                            cls="daily-quest"
                            icon={dailyQuestCompleted
                                ? uiIcons.yes
                                : iconLibrary.mdiExclamationThick}
                        />
                    {/if}
                    {row.name}
                </td>
                {#each row.userHas as userHas, columnIndex (columnIndex)}
                    <td
                        class="icon"
                        data-tooltip="{row.name} - {BattlePetType[battlePetOrder[columnIndex]]}"
                    >
                        <YesNoIcon state={userHas} useStatusColors={true} />
                    </td>
                {/each}
                <td class="icon">
                    <CollectibleCount counts={row.stats} />
                </td>
            </tr>
        {/each}
    </tbody>
    <tfoot>
        <tr>
            <td class="blank"></td>
            {#each familyBattleData.columns as column}
                <td class="icon">
                    <CollectibleCount counts={column} />
                </td>
            {/each}
            <td class="blank b-l"></td>
        </tr>
    </tfoot>
</table>
