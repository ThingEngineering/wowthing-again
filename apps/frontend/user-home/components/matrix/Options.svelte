<script lang="ts">
    import { Constants } from '@/data/constants';
    import { browserState } from '@/shared/state/browser.svelte';
    import { axisOptions } from './data';

    import CheckboxInput from '@/shared/components/forms/CheckboxInput.svelte';
    import GroupedCheckbox from '@/shared/components/forms/GroupedCheckboxInput.svelte';
    import NumberInput from '@/shared/components/forms/NumberInput.svelte';
    import RadioGroup from '@/shared/components/forms/RadioGroup.svelte';
</script>

<style lang="scss">
    .options-wrapper {
        display: flex;
        gap: 0.5rem 1rem;
        flex-wrap: wrap;
        margin-bottom: 1rem;
    }
    .options-container {
        margin-bottom: 0;
        padding: 0.2rem 0.3rem;

        :global(input) {
            margin-top: 0;
            padding-bottom: 0;
            padding-top: 0;
        }
    }
</style>

<div class="options-wrapper">
    <div class="options-container background-box">
        <span>X axis:</span>

        {#each axisOptions as [value, label] (value)}
            <GroupedCheckbox
                name="x_{value}"
                disabled={browserState.current.matrix.yAxis.indexOf(value) >= 0 ||
                    (browserState.current.matrix.xAxis.indexOf(value) === -1 &&
                        browserState.current.matrix.xAxis.length >= 2)}
                {value}
                bind:bindGroup={browserState.current.matrix.xAxis}
            >
                {label}
            </GroupedCheckbox>
        {/each}
    </div>

    <div class="options-container background-box">
        <span>Y axis:</span>

        {#each axisOptions as [value, label] (value)}
            <GroupedCheckbox
                name="y_{value}"
                disabled={browserState.current.matrix.xAxis.indexOf(value) >= 0 ||
                    (browserState.current.matrix.yAxis.indexOf(value) === -1 &&
                        browserState.current.matrix.yAxis.length >= 3)}
                {value}
                bind:bindGroup={browserState.current.matrix.yAxis}
            >
                {label}
            </GroupedCheckbox>
        {/each}
    </div>

    <div class="options-container background-box">
        <span>Level &gt;=</span>

        <NumberInput
            name="min_level"
            minValue={0}
            maxValue={Constants.characterMaxLevel}
            bind:value={browserState.current.matrix.minLevel}
        />
    </div>

    <div class="options-container background-box">
        Show as:&nbsp;
        <RadioGroup
            name="show_character_as"
            bind:value={browserState.current.matrix.showCharacterAs}
            options={[
                ['level', 'Level'],
                ['name', 'Name'],
            ]}
        />
    </div>

    <div class="options-container background-box">
        <CheckboxInput
            name="show_empty_rows"
            bind:value={browserState.current.matrix.showEmptyRows}
        >
            Show empty rows
        </CheckboxInput>
    </div>

    <div class="options-container background-box">
        <CheckboxInput
            name="show_all_realms"
            bind:value={browserState.current.matrix.showAllRealms}
        >
            Show all realms
        </CheckboxInput>
    </div>

    <div class="options-container background-box">
        <CheckboxInput
            name="show_max_levels"
            bind:value={browserState.current.matrix.showMaxLevels}
        >
            Show max levels
        </CheckboxInput>
    </div>

    <div class="options-container background-box">
        <CheckboxInput
            name="show_ignored_hidden"
            bind:value={browserState.current.matrix.showIgnoredHidden}
        >
            Show ignored/hidden
        </CheckboxInput>
    </div>
</div>
