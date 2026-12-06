<script lang="ts">
    import { dungeonMap } from '@/data/dungeon';
    import { getVaultItemLevel, getVaultQualityByItemLevel } from '@/utils/mythic-plus';
    import { getDungeonLevel } from '@/utils/mythic-plus/get-dungeon-level';
    import type { CharacterMythicPlusAddonRun, CharacterWeeklyProgress } from '@/types';

    type Props = {
        index: number;
        progress: CharacterWeeklyProgress[];
        run: CharacterMythicPlusAddonRun;
    };
    let { index, progress, run }: Props = $props();

    let prog = $derived(progress.find((thing) => index === thing.threshold - 1));

    let { cls, dungeonLevel, dungeonName, itemLevel, keyLevel } = $derived.by(() => {
        let retCls: string;
        let retDungeonLevel: number;
        let retDungeonName: string;
        let retItemLevel: number;
        let retKeyLevel: number;

        if (prog) {
            retDungeonLevel = getDungeonLevel(prog);
            if (retDungeonLevel >= 0) {
                retCls = 'vault-reward';
                retDungeonName = run ? dungeonMap[run.mapId].name : 'Unknown dungeon';
                retKeyLevel = prog.level;
            } else {
                retCls = 'vault-more';
                const more = prog.threshold - prog.progress;
                retDungeonName = `Do ${more} more dungeon${more !== 1 ? 's' : ''}`;
            }
        } else if (index < progress[2].progress) {
            retDungeonLevel = -2;
            retDungeonName = run ? dungeonMap[run.mapId].name : 'Unknown dungeon';
            retKeyLevel = run ? run.level : 0;
        }

        if (retKeyLevel >= 0) {
            retItemLevel = getVaultItemLevel(retKeyLevel)[0];
        }

        return {
            cls: retCls,
            dungeonLevel: retDungeonLevel,
            dungeonName: retDungeonName,
            itemLevel: retItemLevel,
            keyLevel: retKeyLevel,
        };
    });
</script>

<style lang="scss">
    tr {
        &.vault-more {
            color: #00ccff;
        }
        &.vault-reward {
            color: #1eff00;
        }
    }

    .key-level {
        min-width: 2.1rem;
        text-align: right;
        white-space: nowrap;
    }
    .dungeon-name {
        max-width: 10rem;
        min-width: 10rem;
        text-align: left;
        white-space: nowrap;
    }
    .item-level {
        max-width: 3rem;
        min-width: 3rem;
        white-space: nowrap;
    }
</style>

{#if dungeonName}
    <tr class={cls}>
        {#if keyLevel}
            <td class="key-level">
                {keyLevel}
            </td>
            <td class="dungeon-name text-overflow">{dungeonName}</td>
            <td class="item-level quality{getVaultQualityByItemLevel(itemLevel)}">{itemLevel}</td>
        {:else if dungeonName}
            <td class="key-level">
                {#if dungeonLevel === 0}
                    H
                {:else if dungeonLevel === 1}
                    M
                {:else}
                    &nbsp;
                {/if}
            </td>
            <td class="dungeon-name">{dungeonName}</td>
            {#if itemLevel}
                <td class="item-level quality{getVaultQualityByItemLevel(itemLevel)}">
                    {itemLevel}
                </td>
            {:else}
                <td class="item-level"></td>
            {/if}
        {/if}
    </tr>
{/if}
