<script lang="ts">
    import { uiIcons } from '@/shared/icons';
    import { componentTooltip } from '@/shared/utils/tooltips';
    import { userQuestStore } from '@/stores';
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

    let progresses = $derived.by(() => {
        const ret: {
            cls: string;
            completed: boolean;
            difficulty: string;
            progressQuest: UserQuestDataCharacterProgress;
        }[] = [];

        for (const difficulty of ['mythic', 'heroic', 'normal']) {
            const questKey = group.data[difficulty][0].name;
            let progressQuest: UserQuestDataCharacterProgress;

            progressQuest = $userQuestStore.characters[character.id]?.progressQuests?.[questKey];

            if (progressQuest?.status !== 2 && !perCharacter.includes(group.iconText)) {
                for (const character of Object.values($userQuestStore.characters)) {
                    const maybeQuest = character.progressQuests?.[questKey];
                    if (maybeQuest?.status === 2) {
                        progressQuest = maybeQuest;
                        break;
                    }
                }
            }

            let cls: string;
            if (ret.length > 0 && ret[ret.length - 1].completed) {
                cls = 'status-success';
            } else if (progressQuest === undefined) {
                cls = 'status-fail';
            } else if (progressQuest.status === 2) {
                cls = 'status-success';
            } else {
                cls = 'status-shrug';
            }

            ret.push({
                cls,
                completed: cls === 'status-success',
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
