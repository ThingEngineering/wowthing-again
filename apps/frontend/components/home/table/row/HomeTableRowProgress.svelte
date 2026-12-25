<script lang="ts">
    import { uiIcons } from '@/shared/icons/ui';
    import { settingsState } from '@/shared/state/settings.svelte';
    import { componentTooltip } from '@/shared/utils/tooltips';
    import { activeViewProgress } from '@/user-home/state/activeViewProgress.svelte';
    import getProgress from '@/utils/get-progress';
    import type { CharacterProps } from '@/types/props';

    import IconifyWrapper from '@/shared/components/images/IconifyWrapper.svelte';
    import TooltipProgress from '@/components/tooltips/progress/TooltipProgress.svelte';

    let { character }: CharacterProps = $props();
</script>

<style lang="scss">
    td {
        --width: 2rem;

        word-spacing: -0.2ch;
    }
</style>

{#key settingsState.activeView.id}
    {#each activeViewProgress.value as [progressKey, category, group] (progressKey)}
        {const data = $derived(getProgress(character, category, group, false))}
        {#if data.datas}
            <td
                class={[
                    'b-l c',
                    {
                        'status-success': data.have > 0 && data.have === data.total,
                        'status-shrug': data.have > 0 && data.have < data.total,
                        'status-fail': data.have === 0,
                    },
                ]}
                use:componentTooltip={{
                    component: TooltipProgress,
                    propsFunc: () => ({
                        datas: data.datas,
                        descriptionText: data.descriptionText,
                        iconOverride: data.icon,
                        nameOverride: data.nameOverride,
                        showCurrencies: [] as number[],
                        statuses: data.statuses,
                        character,
                        group,
                    }),
                }}
            >
                {#if data.have > 0 && data.have === data.total}
                    <IconifyWrapper icon={uiIcons.starFull} />
                {:else if data.inProgress}
                    {data.have}+{data.inProgress} / {data.total}
                {:else}
                    {data.have} / {data.total}
                {/if}
            </td>
        {:else}
            <td class="b-l c">---</td>
        {/if}
    {/each}
{/key}
