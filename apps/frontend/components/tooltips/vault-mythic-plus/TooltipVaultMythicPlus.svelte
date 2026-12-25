<script lang="ts">
    import sortBy from 'lodash/sortBy';

    import { dungeonVaultItemLevel } from '@/data/vault';
    import { timeStore } from '@/shared/stores/time';
    import { userStore } from '@/stores';
    import { getVaultQualityByItemLevel } from '@/utils/mythic-plus';
    import { getDungeonLevel } from '@/utils/mythic-plus/get-dungeon-level';
    import type { CharacterMythicPlusAddonRun } from '@/types';
    import type { CharacterProps } from '@/types/props';

    import Rewards from '../vault-world/Rewards.svelte';
    import Run from './TooltipVaultMythicPlusRun.svelte';

    let { character }: CharacterProps = $props();

    let progress = $derived(character.weekly?.vault?.dungeonProgress);

    let runs = $derived.by(() => {
        const currentPeriod = userStore.getCurrentPeriodForCharacter($timeStore, character);
        return sortBy(
            character.mythicPlusWeeks?.[currentPeriod.endTime.toUnixInteger()] || [],
            (run: CharacterMythicPlusAddonRun) => -run.level
        );
    });

    let improve = $derived.by(() => {
        const firstLevel = getDungeonLevel(progress[0]);
        const betterOptions = dungeonVaultItemLevel.filter(([level]) => level > firstLevel);

        let ret: [string, number][] = [];
        for (let i = betterOptions.length - 1; i >= 0; i--) {
            const [keyLevel] = betterOptions[i];
            let keyRange = keyLevel.toString();
            if (betterOptions[i - 1] && betterOptions[i - 1][0] - keyLevel > 1) {
                if (keyLevel === 1) {
                    keyRange = '0';
                } else {
                    keyRange = `${keyLevel} - ${betterOptions[i - 1][0] - 1}`;
                }
            } else if (keyRange === '1') {
                keyRange = '0';
            } else if (keyRange === '0') {
                keyRange = 'H';
            }

            ret.push([keyRange, betterOptions[i][1]]);
            if (ret.length === 3) {
                break;
            }
        }
        return ret;
    });
</script>

<style lang="scss">
    .view {
        gap: 1rem;
    }
    .level-range {
        word-spacing: -0.3ch;
    }
</style>

<div class="wowthing-tooltip">
    <h4>{character.name} - Dungeon Vault</h4>
    <div class="view">
        <table class={['table-striped', { 'border-right': improve.length > 0 }]}>
            <tbody>
                {#each { length: progress[2].threshold }, i}
                    <Run index={i} run={runs[i]} {progress} />
                {/each}
            </tbody>
        </table>

        {#if improve.length > 0}
            {const useImprove = $derived(improve.slice(0, 3))}
            <table
                class={[
                    'table-striped border-left',
                    { 'border-bottom': runs.length > 1 || useImprove.length < 3 },
                ]}
            >
                <tbody>
                    {#each useImprove as [levelRange, itemLevel] (itemLevel)}
                        <tr>
                            <td class="level-range">
                                {levelRange}
                            </td>
                            <td class="quality{getVaultQualityByItemLevel(itemLevel)}">
                                {itemLevel}
                            </td>
                        </tr>
                    {/each}
                </tbody>
            </table>
        {/if}
    </div>

    {#if character.weekly?.vault.generatedRewards}
        <Rewards {character} />
    {:else if character.weekly?.vault.availableRewards}
        <div class="bottom">Visit your vault!</div>
    {/if}
</div>
