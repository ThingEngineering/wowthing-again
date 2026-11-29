<script lang="ts">
    import { uiIcons } from '@/shared/icons';
    import { componentTooltip } from '@/shared/utils/tooltips';
    import { userState } from '@/user-home/state/user';
    import type { UserQuestDataCharacterProgress } from '@/types/data';
    import type { ManualDataProgressGroup } from '@/types/data/manual';
    import type { CharacterProps } from '@/types/props';

    import IconifyWrapper from '@/shared/components/images/IconifyWrapper.svelte';
    import Tooltip from '@/components/tooltips/progress-raid-skip/TooltipProgressRaidSkip.svelte';

    type Props = CharacterProps & {
        group: ManualDataProgressGroup;
    };
    let { character, group }: Props = $props();

    const perCharacter: string[] = ['CN', 'SoD', 'SFO', 'ADH', 'ASC', 'VoI'];

    let charQuests = $derived(userState.quests.characterById.get(character.id));

    let progresses = $derived.by(() => {
        const ret: {
            cls: string;
            completed: boolean;
            difficulty: string;
            progressQuest: UserQuestDataCharacterProgress;
        }[] = [];

        for (const difficulty of ['mythic', 'heroic', 'normal']) {
            const questId = group.data[difficulty][0].ids?.[0] || 0;
            let completed = charQuests?.hasQuestById?.has(questId);
            let progressQuest = charQuests?.progressQuestByKey?.get(`q${questId}`);

            if (!completed) {
                if (!perCharacter.includes(group.iconText)) {
                    completed = userState.quests.anyCharacterHasById.has(questId);
                } else {
                    completed = ret[ret.length - 1]?.completed === true;
                }
            }

            let cls: string;
            if (completed) {
                cls = 'status-success';
            } else if (progressQuest === undefined) {
                cls = 'status-fail';
            } else {
                cls = 'status-shrug';
            }

            ret.push({
                cls,
                completed,
                difficulty,
                progressQuest,
            });
        }

        ret.reverse();
        return ret;
    });
</script>

<style lang="scss">
    td {
        border-left: 1px solid var(--border-color);
        padding-bottom: 0;
        padding-top: 0;
    }
    .flex-wrapper {
        :global(svg) {
            margin-top: -2px;
        }

        div {
            text-align: center;
            width: 2.4rem;
            word-spacing: -0.2ch;
        }
    }
</style>

<td>
    <div
        class="flex-wrapper"
        use:componentTooltip={{
            component: Tooltip,
            props: {
                character,
                group,
                progresses,
            },
        }}
    >
        {#each progresses as progress}
            <div class={progress.cls}>
                {#if progress.completed}
                    <IconifyWrapper icon={uiIcons.yes} />
                {:else if progress.progressQuest === undefined}
                    <IconifyWrapper icon={uiIcons.no} />
                {:else}
                    {progress.progressQuest.objectives?.[0]?.have ?? 0}
                    /
                    {progress.progressQuest.objectives?.[0]?.need ?? 4}
                {/if}
            </div>
        {/each}
    </div>
</td>
