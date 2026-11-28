<script lang="ts">
    import { setContext, type Snippet } from 'svelte';
    import IntersectionObserver from 'svelte-intersection-observer';

    import { settingsState } from '@/shared/state/settings.svelte';
    import type { Character } from '@/types';
    import type { CharacterProps } from '@/types/props';

    import CharacterLevel from './row/CharacterLevel.svelte';
    import CharacterName from './row/CharacterName.svelte';
    import CharacterTag from '@/user-home/components/character/CharacterTag.svelte';
    import ClassIcon from '@/shared/components/icons/ClassIcon.svelte';
    import RaceIcon from '@/shared/components/icons/RaceIcon.svelte';
    import SpecializationIcon from '@/shared/components/icons/SpecializationIcon.svelte';
    import TableIcon from '@/components/common/TableIcon.svelte';

    type Props = CharacterProps & {
        last: boolean;
        rowExtra?: Snippet<[Character]>;
    };

    let { character, last, rowExtra }: Props = $props();

    setContext('character', character);

    let element: HTMLElement = $state(null);
    let intersected = $state(false);

    let accountEnabled = $derived(
        !character?.accountId || settingsState.value.accounts?.[character?.accountId]?.enabled
    );
    let commonFields = $derived(settingsState.activeView.commonFields);
</script>

<style lang="scss">
    .tag {
        background: var(--color-highlight-background);
        border-right: 1px solid var(--border-color);
    }
    .realm {
        --width: 8rem;

        white-space: nowrap;
    }
    .warband-bank {
        padding-bottom: 1px;
        padding-top: 1px;
    }
</style>

<IntersectionObserver once {element} bind:intersecting={intersected}>
    <tr
        bind:this={element}
        class="faction{character?.faction}"
        class:faded={!accountEnabled}
        class:last-of-group={last}
        data-id={character?.id}
    >
        {#if intersected}
            {#if character}
                {#each commonFields as field (field)}
                    {#if field === 'accountTag'}
                        <CharacterTag {character} />
                    {:else if field === 'characterIconClass'}
                        <TableIcon padLeft="0.1rem" padRight="0px">
                            <ClassIcon {character} />
                        </TableIcon>
                    {:else if field === 'characterIconRace'}
                        <TableIcon padLeft="0.1rem" padRight="0px">
                            <RaceIcon {character} />
                        </TableIcon>
                    {:else if field === 'characterIconSpec'}
                        <TableIcon padLeft="0.1rem" padRight="0px">
                            <SpecializationIcon {character} />
                        </TableIcon>
                    {:else if field === 'characterLevel'}
                        <CharacterLevel {character} />
                    {:else if field === 'characterName'}
                        <CharacterName {character} />
                    {:else if field === 'realmName'}
                        <td class="realm text-overflow"
                            >{character.realm?.name || 'Unknown Realm'}</td
                        >
                    {/if}
                {/each}
            {:else}
                <td class="warband-bank" colspan={commonFields.length}> Warband Bank </td>
            {/if}

            {@render rowExtra?.(character)}
        {:else}
            <td>&nbsp;</td>
        {/if}
    </tr>
</IntersectionObserver>
