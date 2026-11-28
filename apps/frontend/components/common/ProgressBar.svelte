<script lang="ts">
    import type { Snippet } from 'svelte';

    import { iconStrings } from '@/data/icons';
    import { toNiceNumber } from '@/utils/formatting';

    import IconifyWrapper from '@/shared/components/images/IconifyWrapper.svelte';
    import type { ButtonEventProps } from '@/types/props';

    type Props = Partial<ButtonEventProps> & {
        cls?: string;
        have?: number;
        midText?: string;
        selected?: boolean;
        shortText?: boolean;
        textCls?: string;
        title?: string | Snippet;
        total?: number;
    };
    let {
        have = Math.floor(Math.random() * 100),
        total = 100,
        cls,
        title,
        midText,
        selected,
        shortText,
        textCls,
        onclick,
        onkeypress,
    }: Props = $props();
</script>

<style lang="scss">
    .progress-container {
        background: var(--color-body-background);
        border: var(--bar-border-width, 1px) solid var(--bar-border-color, var(--border-color));
        display: block;
        margin-top: var(--progress-margin-top, 0);
        overflow: hidden;
        padding: 2px;
        position: relative;
        width: 100%;
    }
    .progress-bar {
        height: var(--bar-height, 2rem);
        background:
            linear-gradient(
                    -45deg,
                    rgba(255, 255, 255, 0.05) 25%,
                    transparent 25%,
                    transparent 50%,
                    rgba(255, 255, 255, 0.05) 50%,
                    rgba(255, 255, 255, 0.05) 75%,
                    transparent 75%
                )
                left/30px 30px repeat,
            linear-gradient(
                to right,
                rgba(160, 0, 0, 0.7) 0%,
                rgba(160, 160, 0, 0.7) 50%,
                rgba(0, 160, 0, 0.7) 100%
            );
        width: 100%;
    }
    .progress-bar-hider {
        background: var(--color-body-background);
        height: 100%;
        position: absolute;
        right: 0;
        top: 0;
        width: calc(100% - var(--width, 0%));
    }
    .text-container {
        display: flex;
        justify-content: space-between;
        left: 0;
        padding: 0 0.6rem;
        position: absolute;
        top: 50%;
        transform: translateY(-50%);
        width: 100%;
    }
    span {
        --image-margin-top: -4px;

        margin: 0;
        white-space: nowrap;

        &.right {
            word-spacing: -0.2ch;
        }
        &.short {
            font-size: 0.95rem;
            text-align: center;
            width: 100%;
            word-spacing: -0.2ch;
        }
    }
</style>

<button class="progress-container {cls}" {onclick} {onkeypress}>
    <div class="progress-bar"></div>
    <div class="progress-bar-hider" style="--width: {(have / total) * 100}%"></div>
    <div class="text-container">
        <span class="drop-shadow {textCls || ''}">
            {#if title}
                {#if selected}
                    <IconifyWrapper icon={iconStrings['arrow-right']} />
                {/if}
                {#if typeof title === 'string'}
                    {title}
                {:else}
                    {@render title()}
                {/if}
            {/if}
        </span>

        <span class="drop-shadow">
            {#if midText}
                {midText}
            {/if}
        </span>

        <span class="drop-shadow" class:short={shortText} class:right={!shortText}>
            {#if total > 0}
                {#if shortText}
                    {toNiceNumber(have)} / {toNiceNumber(total)}
                {:else}
                    {have.toLocaleString()} / {total.toLocaleString()}
                {/if}
            {/if}
        </span>
    </div>
</button>
