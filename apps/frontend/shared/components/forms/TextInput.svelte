<script lang="ts" generics="TComponent extends Component<any, any, any>">
    import type { Component } from 'svelte';

    import { iconLibrary } from '@/shared/icons';
    import { componentTooltip } from '@/shared/utils/tooltips';
    import type { ComponentTooltipProps } from '@/shared/utils/tooltips/types';
    import type { ChildrenProp } from '@/types/props';

    import IconifyWrapper from '@/shared/components/images/IconifyWrapper.svelte';

    type Props = ChildrenProp & {
        name: string;
        value: string;
        clearButton?: boolean;
        inputWidth?: string;
        label?: string;
        maxlength?: number;
        placeholder?: string;
        tooltipComponent?: ComponentTooltipProps<TComponent>;
    };
    let {
        name,
        value = $bindable(),
        clearButton,
        inputWidth,
        label,
        maxlength,
        placeholder,
        tooltipComponent,
        children,
    }: Props = $props();
</script>

<style lang="scss">
    fieldset {
        display: flex;
        gap: 0.2rem;
        align-items: center;
    }
    input {
        border-radius: var(--border-radius);
        width: 100%;
    }
    label {
        display: block;
    }
    .clear-text {
        cursor: pointer;
    }
    .disabled {
        cursor: default;
        opacity: 0.5;
    }
</style>

<fieldset>
    {#if label}
        <label for="input-{name}">{label}</label>
    {/if}

    <input
        id="input-{name}"
        class="border"
        {name}
        {placeholder}
        {maxlength}
        bind:value
        use:componentTooltip={tooltipComponent}
        style:width={inputWidth}
    />

    {#if clearButton}
        <button class={['clear-text', { disabled: !value }]} onclick={() => (value = '')}>
            <IconifyWrapper icon={iconLibrary.mdiClose} tooltip="Clear text" />
        </button>
    {/if}

    {@render children?.()}
</fieldset>
