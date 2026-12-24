<script lang="ts">
    import active from 'svelte-spa-router/active';

    import { navItems } from '@/data/nav';
    import { iconLibrary } from '@/shared/icons';
    import { settingsState } from '@/shared/state/settings.svelte';
    import { sharedState } from '@/shared/state/shared.svelte';
    import { userStore } from '@/stores';
    import getPercentClass from '@/utils/get-percent-class';

    import CharacterFilter from './CharacterFilter.svelte';
    import IconifyWrapper from '@/shared/components/images/IconifyWrapper.svelte';

    let filteredNavItems = $derived.by(() =>
        navItems.filter(
            (navItem) =>
                navItem === null || !navItem.showFunc || navItem.showFunc(settingsState.value)
        )
    );
</script>

<style lang="scss">
    .subnav {
        --image-margin-top: -0.2rem;

        align-items: center;
        background: transparent;
        border-width: 0;
        //display: flex;
        flex-wrap: wrap;
        //font-size: 1.1rem;
        margin: -1px 0 0 0;
        overflow: unset;
        padding: 0 1rem;
        position: sticky;
        top: 0;
        width: 100%;
        z-index: 100;
    }
    .subnav-big {
        --scale: 1.3;

        a {
            padding: 0.5rem 0.75rem;
        }
    }
    a {
        color: var(--color-link, #44ddff);
        padding: 0.25rem 0.7rem 0.3rem 0.5rem;
        position: relative;

        :global(svg:focus) {
            outline: none;
        }
        &:not(.active) {
            background: #202122;
        }
    }
    .spacer {
        //width: 1rem;
        margin-right: 1rem;

        + a:not(.active) {
            border-left: 1px solid var(--border-color);
        }
    }
    :global(.spacer + .active) {
        margin-left: 0 !important;
    }
    .wip:not(.active) {
        --color-link: #ffbb00;
    }
    .percent {
        border-color: #999;
        bottom: -10px;
        font-size: 85%;
        padding: 1px 2px 2px 2px;
        position: absolute;
    }
</style>

<nav class={['subnav', { 'subnav-big': settingsState.value.layout.newNavigationIcons }]}>
    {#each filteredNavItems as navItem, navIndex (navIndex)}
        {#if navItem !== null}
            {#if !navItem.privateOnly || (navItem.privateOnly && navItem.text === 'Currencies' && settingsState.value.privacy.publicCurrencies) || ($userStore.loaded && !sharedState.public)}
                {const percent = $derived(navItem.percentFunc?.())}
                {const wip = $derived(navItem.text.includes('WIP'))}
                <a
                    class={{
                        spacer:
                            navIndex < filteredNavItems.length &&
                            !filteredNavItems[navIndex + 1]?.path,
                        wip,
                    }}
                    href="#/{navItem.path}"
                    data-tooltip={navItem.text}
                    use:active={navItem.path.endsWith('/')
                        ? `/${navItem.path}*`
                        : `/${navItem.path}`}
                >
                    <IconifyWrapper icon={iconLibrary[navItem.icon]} dropShadow={true} />

                    {#if !settingsState.value.layout.newNavigationIcons}
                        {navItem.text}
                    {/if}

                    {#if percent}
                        <span class="percent pill abs-center {getPercentClass(percent)}">
                            {percent.toFixed(1)}%
                        </span>
                    {/if}
                </a>
            {/if}
        {/if}
    {/each}

    <CharacterFilter />
</nav>
