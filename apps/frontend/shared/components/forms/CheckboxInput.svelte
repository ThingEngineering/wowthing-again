<script lang="ts">
    import { iconLibrary } from '@/shared/icons';
    import type { ChildrenProp } from '@/types/props';

    import IconifyWrapper from '@/shared/components/images/IconifyWrapper.svelte';

    type Props = ChildrenProp & {
        name: string;
        value?: boolean;
        disabled?: boolean;
        textClass?: string;
        onChange?: (newValue: boolean) => void;
    };
    let {
        disabled,
        name,
        textClass,
        value = $bindable(false),
        children,
        onChange,
    }: Props = $props();
</script>

<style lang="scss">
    label {
        & :global(svg) {
            margin-top: -4px;
        }
    }
</style>

<fieldset class={['fancy-checkbox', { disabled }]} data-state={value}>
    <label for="input-{name}" class="text-overflow">
        <input
            id="input-{name}"
            {name}
            type="checkbox"
            bind:checked={value}
            onchange={(event) => onChange?.((event.target as HTMLInputElement).checked)}
            {disabled}
        />
        <IconifyWrapper
            icon={value ? iconLibrary.mdiCheckboxOutline : iconLibrary.mdiCheckboxBlankOutline}
        />
        <span class="text {textClass || ''}">
            {@render children?.()}
        </span>
    </label>
</fieldset>
