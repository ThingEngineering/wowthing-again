<script lang="ts">
    import cloneDeep from 'lodash/cloneDeep';
    import { onMount } from 'svelte';

    import { settingsState } from '@/shared/state/settings.svelte';

    import CheckboxInput from '@/shared/components/forms/CheckboxInput.svelte';
    import Currencies from './Currencies.svelte';
    import Grouping from './Grouping.svelte';
    import Items from './Items.svelte';
    import Lockouts from './Lockouts.svelte';
    import Progress from './Progress.svelte';
    import Sorting from './Sorting.svelte';
    import TableSettings from './TableSettings.svelte';
    import Tasks from './Tasks.svelte';
    import TextInput from '@/shared/components/forms/TextInput.svelte';
    import TooltipCharacterFilter from '@/components/tooltips/character-filter/TooltipCharacterFilter.svelte';

    let { params }: { params: { viewId: string } } = $props();

    let copied = $state(false);

    let view = $derived.by(() =>
        (settingsState.value.views || []).find((view) => view.id === params.viewId)
    );

    const onHomeFieldsUpdated = (e: Event) => {
        view.homeFields = (e as CustomEvent<string[]>).detail;
    };

    const copyView = () => {
        const copy = cloneDeep(view);

        copy.id = '';
        copy.choreFilters = {};

        // Reset disabledChores for any non-active tasks
        const tasks = Object.keys(copy.homeTasks).map((key) => key.split('|')[0]);
        const taskKeys = Object.keys(copy.disabledChores);
        for (const taskKey of taskKeys) {
            if (!tasks.includes(taskKey)) {
                delete copy.disabledChores[taskKey];
            }
        }

        const json = JSON.stringify(copy);
        navigator.clipboard.writeText(json);

        copied = true;
        setTimeout(() => (copied = false), 5000);
    };

    onMount(() => {
        document.addEventListener('homeFieldsUpdated', onHomeFieldsUpdated);
        return () => {
            document.removeEventListener('homeFieldsUpdated', onHomeFieldsUpdated);
        };
    });
</script>

<style lang="scss">
    .view-edit {
        width: 100%;

        :global(label) {
            flex-basis: 10rem;
        }
        :global(input) {
            background: var(--color-highlight-background);
        }
    }
    button {
        background: #0f2f0f;
        border: 1px solid var(--border-color);
        border-radius: var(--border-radius);
        cursor: pointer;
        display: block;
        font-size: 1.2rem;
        margin: 1rem auto 0;
    }
</style>

{#if view}
    {#key `view--${view.id}`}
        <h2 class="text-overflow">Views &gt; {view.name}</h2>
        <div class="settings-block">
            <div class="view-edit" data-id={view.id}>
                <TextInput maxlength={32} name="view_name" label="Name" bind:value={view.name} />
            </div>
            <div class="view-edit" data-id={view.id}>
                <TextInput
                    name="view_characterFilter"
                    label="Character Filter"
                    tooltipComponent={{
                        component: TooltipCharacterFilter,
                        props: {},
                    }}
                    bind:value={view.characterFilter}
                />
            </div>
            <div class="export">
                <button disabled={copied} onclick={copyView}>
                    {#if copied}
                        Copied to clipboard!
                    {:else}
                        Copy view to clipboard
                    {/if}
                </button>
            </div>
        </div>

        <div class="settings-block">
            <CheckboxInput
                name="show_individual_chore_config"
                bind:value={view.showIndividualChoreConfig}
            >
                Show character filter for individual chores
            </CheckboxInput>

            <CheckboxInput
                name="show_completed_untracked_chores"
                bind:value={view.showCompletedUntrackedChores}
            >
                Show completed untracked chores
            </CheckboxInput>

            <CheckboxInput
                name="limit_task_header_tooltip_to_group"
                bind:value={view.limitTaskHeaderTooltipToGroup}
            >
                Limit Task header tooltip to character group
            </CheckboxInput>
        </div>

        <div class="settings-block settings-block-big">
            <Grouping bind:view />
            <Sorting bind:view />
        </div>

        <TableSettings bind:view />

        <Currencies active={view.homeFields.includes('currencies')} bind:view />
        <Items active={view.homeFields.includes('items')} bind:view />
        <Lockouts active={view.homeFields.includes('lockouts')} bind:view />
        <Progress active={view.homeFields.includes('progress')} bind:view />
        <Tasks active={view.homeFields.includes('tasks')} bind:view />
    {/key}
{/if}
