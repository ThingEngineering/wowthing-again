<script lang="ts">
    import groupBy from 'lodash/groupBy';
    import sortBy from 'lodash/sortBy';
    import { router } from 'svelte-spa-router';
    import type { Snippet } from 'svelte';

    import { setCharacterTableContext } from './context';
    import { browserState } from '@/shared/state/browser.svelte';
    import { settingsState } from '@/shared/state/settings.svelte';
    import { newNavState } from '@/stores/local-storage';
    import { userState } from '@/user-home/state/user';
    import { useCharacterFilter } from '@/utils/characters';
    import {
        getCharacterGroupContext,
        type GroupByContext,
    } from '@/utils/get-character-group-func';
    import { getCharacterSortFunc } from '@/utils/get-character-sort-func';
    import { homeSort } from '@/utils/home';
    import type { Character } from '@/types';

    import CharacterRow from './CharacterTableRow.svelte';

    type Props = {
        characterLimit: number;
        isHome: boolean;
        showEmpty: boolean;
        showWarbank: boolean;
        skipGrouping: boolean;
        skipIgnored: boolean;
        emptyRow?: Snippet;
        foot?: Snippet;
        groupHead?: Snippet<[GroupByContext, number, Character[]]>;
        head?: Snippet;
        preTable?: Snippet;
        rowExtra?: Snippet<[Character]>;
        warbankExtra?: Snippet<[Character]>;
        filterFunc: (char: Character) => boolean;
        sortFunc: (char: Character) => string;
    };

    let {
        characterLimit = 0,
        isHome = false,
        showEmpty = true,
        showWarbank = false,
        skipGrouping = false,
        skipIgnored = false,
        emptyRow,
        foot,
        groupHead,
        head,
        preTable,
        rowExtra,
        warbankExtra,
        filterFunc = () => true,
        sortFunc: sortFuncProp,
    }: Partial<Props> = $props();

    let sortFunc = $derived(
        sortFuncProp || getCharacterSortFunc(undefined, settingsState.activeView.sortBy)
    );

    let groupByContext = $derived.by(() =>
        getCharacterGroupContext(
            settingsState.value,
            settingsState.activeView.groupBy,
            settingsState.activeView.sortBy
        )
    );

    let [characters, groups] = $derived.by(() => {
        let characters = userState.general.characters.filter(
            (c) =>
                settingsState.value.characters.hiddenCharacters.indexOf(c.id) === -1 &&
                (skipIgnored ||
                    settingsState.value.characters.ignoredCharacters.indexOf(c.id) === -1) &&
                (settingsState.value.characters.hideDisabledAccounts === false ||
                    settingsState.value.accounts?.[c.accountId]?.enabled !== false)
        );

        characters = characters.filter((char) =>
            useCharacterFilter(
                settingsState.value,
                filterFunc,
                char,
                $newNavState.characterFilter ||
                    (router.location === '/' ? settingsState.activeView.characterFilter : '')
            )
        );

        if (characterLimit > 0) {
            characters = characters.slice(0, characterLimit);
        }

        let grouped: Record<string, Character[]>;
        if (skipGrouping) {
            grouped = {
                all: characters,
            };
        } else {
            grouped = groupBy(characters, groupByContext.groupByFn);
        }

        const groupKeys = Object.keys(grouped);
        groupKeys.sort();

        let pairs: [string, Character[]][] = [];
        for (let keyIndex = 0; keyIndex < groupKeys.length; keyIndex++) {
            const key = groupKeys[keyIndex];
            const sortKey = `${settingsState.activeView.id}|${keyIndex}`;
            const sortedBy = browserState.current.home.groupSort[sortKey];
            const reversed = browserState.current.home.groupSortReverse[sortKey];

            const keySort =
                isHome &&
                sortedBy &&
                (sortedBy.includes(':') || settingsState.activeView.homeFields.includes(sortedBy))
                    ? getCharacterSortFunc((char) => homeSort(char, sortedBy, reversed))
                    : sortFunc;

            const sorted = sortBy(grouped[key], keySort);
            pairs.push([key, sorted]);
        }

        pairs.sort();

        let groups = pairs.map(([, group]) => group);
        if (groups.length === 1 && groups[0].length === 0) {
            groups = [];
        }

        return [characters, groups];
    });

    setCharacterTableContext(() => ({ characters }));

    const paddingMap: Record<string, number> = {
        small: 1,
        medium: 2,
        large: 3,
    };
</script>

<style lang="scss">
    .uhoh {
        --width: 50rem;

        padding-top: 0.5rem;
        white-space: normal;
    }
</style>

{#if characters.length > 0 || showEmpty}
    <div>
        {@render preTable?.()}

        <table
            class="table table-striped character-table"
            style="--padding: {paddingMap[settingsState.value.layout.padding] || 1};"
        >
            {@render head?.()}

            <tbody>
                {#if showWarbank}
                    <CharacterRow character={null} last={false} rowExtra={warbankExtra} />
                {/if}

                {#each groups as group, groupIndex}
                    {@render groupHead?.(groupByContext, groupIndex, group)}

                    {#each group as character, characterIndex (character.id)}
                        <CharacterRow
                            {character}
                            last={characterIndex === group.length - 1}
                            {rowExtra}
                        />
                    {/each}
                {:else}
                    {#if !showWarbank}
                        {#if emptyRow}
                            {@render emptyRow()}
                        {:else}
                            <tr>
                                <td class="uhoh bg-fail" colspan="999">
                                    {#if userState.general.characters.length > 0}
                                        It looks like you have characters but none match your
                                        current character filter, try clearing that (end of the
                                        navigation)!
                                    {:else}
                                        It looks like you have no valid characters. If this is a new
                                        account, check again in a minute or so. If you still have no
                                        characters, try:

                                        <ul>
                                            <li>
                                                Log out and back in on this site to trigger an
                                                account update.
                                            </li>
                                            <li>
                                                If that didn't work, reset WoWthing's permissions on
                                                Battle.net: go to your <a
                                                    href="https://account.battle.net/connections#connected-accounts"
                                                >
                                                    Battle.net Connections page
                                                </a>, find "WoWthing Live" and click
                                                <code>X REMOVE</code>. Then log out and back in on
                                                this site. DO NOT UNTICK THE BOX WHEN BATTLE.NET
                                                ASKS!
                                            </li>
                                            <li>
                                                If that still didn't work, drop by <a
                                                    href="https://discord.gg/4UkTT5y"
                                                >
                                                    the Discord
                                                </a> and ask for help.
                                            </li>
                                        </ul>
                                    {/if}
                                </td>
                            </tr>
                        {/if}
                    {/if}
                {/each}
            </tbody>

            {@render foot?.()}
        </table>
    </div>
{/if}
