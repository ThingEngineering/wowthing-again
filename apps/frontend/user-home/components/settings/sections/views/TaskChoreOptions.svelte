<script lang="ts">
    import type { SettingsView } from '@/shared/stores/settings/types';
    import type { Chore, Task } from '@/types/tasks';

    import TextInput from '@/shared/components/forms/TextInput.svelte';

    type Props = {
        chore: Chore;
        task: Task;
        view: SettingsView;
    };
    let { chore, task, view = $bindable() }: Props = $props();

    let choreKey = $derived(`${task.key}|${chore.key}`);

    let taskFilter = $state<string>(view.choreFilters?.[choreKey]);

    $effect(() => {
        (view.choreFilters ||= {})[choreKey] = taskFilter;
    });
</script>

<style lang="scss">
    h3 {
        display: flex;
    }
    .filter-tasks {
        > div {
            align-items: center;
            display: flex;
            gap: 0.25rem;
            justify-content: space-between;
            width: 100%;

            :global(> fieldset:first-child) {
                flex: 9;
                height: 100%;
                margin: 0.1rem 0;
                padding: 1px 0;
            }
            :global(> fieldset:last-child) {
                flex: 4;
                margin: 0.1rem 0;
            }
            :global(> fieldset:last-child input) {
                padding-bottom: 0;
                padding-top: 0;
            }
        }
    }
</style>

<div class="settings-block">
    <h3>
        {task.name} > {chore.name}
        <TextInput
            name="task_{task.key}_filter"
            placeholder="Character filter..."
            bind:value={taskFilter}
        />
    </h3>
</div>
