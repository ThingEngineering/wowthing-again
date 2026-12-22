<script lang="ts">
    import groupBy from 'lodash/groupBy';
    import sortBy from 'lodash/sortBy';
    import uniqBy from 'lodash/uniqBy';
    import xor from 'lodash/xor';

    import { classOrder } from '@/data/character-class';
    import { Constants } from '@/data/constants';
    import { isSecondaryProfession, professionOrder } from '@/data/professions';
    import { Gender, genderValues } from '@/enums/gender';
    import { Region } from '@/enums/region';
    import { browserState } from '@/shared/state/browser.svelte';
    import { settingsState } from '@/shared/state/settings.svelte';
    import { wowthingData } from '@/shared/stores/data';
    import { userState } from '@/user-home/state/user';
    import { cartesianProduct } from '@/utils/cartesian-product';
    import type { Character } from '@/types';
    import { axisOrder } from './data';

    import Options from './Options.svelte';
    import ParsedText from '@/shared/components/parsed-text/ParsedText.svelte';
    import Row from './Row.svelte';

    let characters = $derived(
        (browserState.current.matrix.showIgnoredHidden
            ? userState.general.characters
            : userState.general.visibleCharacters
        ).filter(
            (char) =>
                char.level >= browserState.current.matrix.minLevel &&
                (char.level < Constants.characterMaxLevel ||
                    browserState.current.matrix.showMaxLevels)
        )
    );

    let realms = $derived.by(() => {
        const connectedRealmIds = uniqBy(
            browserState.current.matrix.showAllRealms
                ? Array.from(wowthingData.static.connectedRealmById.keys())
                : characters.map((char) => char.realm?.connectedRealmId).filter((id) => !!id),
            (id) => id
        );

        const ret: [region: string, name: string, connectedRealmId: number][] = [];
        for (const connectedRealmId of connectedRealmIds) {
            const connectedRealm = wowthingData.static.connectedRealmById.get(connectedRealmId);
            if (connectedRealm) {
                ret.push([
                    Region[connectedRealm.region],
                    connectedRealm.displayText,
                    connectedRealmId,
                ]);
            }
        }

        ret.sort();
        return ret;
    });

    let sortedX = $derived(
        sortBy(browserState.current.matrix.xAxis, (key) => axisOrder.indexOf(key))
    );
    let sortedY = $derived(
        sortBy(browserState.current.matrix.yAxis, (key) => axisOrder.indexOf(key))
    );
    let allAxis = $derived(
        sortBy(
            [...browserState.current.matrix.xAxis, ...browserState.current.matrix.yAxis],
            (key) => axisOrder.indexOf(key)
        )
    );

    let matrix: Record<string, Character[]> = $derived(
        Object.fromEntries(
            sortBy(
                Object.entries(
                    groupBy(characters, (char) => {
                        const parts: (number | string)[] = [];

                        parts.push(
                            allAxis.indexOf('realm') >= 0 ? char.realm.connectedRealmId : null
                        );

                        parts.push(
                            allAxis.indexOf('account') >= 0
                                ? settingsState.value.accounts?.[char.accountId]?.tag ||
                                      char.accountId
                                : null
                        );

                        parts.push(allAxis.indexOf('faction') >= 0 ? char.faction : null);
                        parts.push(allAxis.indexOf('gender') >= 0 ? char.gender : null);
                        parts.push(
                            allAxis.indexOf('race') >= 0
                                ? wowthingData.static.characterRaceById.get(char.raceId).slug
                                : null
                        );
                        parts.push(allAxis.indexOf('class') >= 0 ? char.classId : null);

                        const professionIds = Object.keys(char.professions || {})
                            .map((id) => parseInt(id))
                            .filter((professionId) => !isSecondaryProfession[professionId]);

                        parts.push(
                            allAxis.indexOf('profession') >= 0 ? professionIds[0] || null : null
                        );
                        parts.push(
                            allAxis.indexOf('profession') >= 0 ? professionIds[1] || null : null
                        );

                        return parts;
                    })
                ).map(([key, characters]) => [key, sortBy(characters, (char) => -char.level)]),
                ([key]) => key
            )
        )
    );

    let { xCounts, xEntries, xKeys, yCounts, yEntries, yKeys } = $derived.by(() => {
        const ret: {
            xCounts: Record<string, number>;
            xEntries: string[][];
            xKeys: string[];
            yCounts: Record<string, number>;
            yEntries: string[][];
            yKeys: string[];
        } = {
            xCounts: {},
            xEntries: [],
            xKeys: [],
            yCounts: {},
            yEntries: [],
            yKeys: [],
        };

        // unique ID|display text?
        const combos: string[][] = [];

        for (let i = 0; i < 2; i++) {
            const axis = i === 0 ? sortedX : sortedY;

            if (axis.indexOf('realm') >= 0) {
                combos.push(
                    realms.map(
                        ([region, displayText, connectedRealmId]) =>
                            `${connectedRealmId}|[${region}] ${displayText}`
                    )
                );
            } else {
                combos.push(['']);
            }

            if (axis.indexOf('account') >= 0) {
                combos.push(
                    sortBy(
                        Object.values(userState.general.accountById)
                            .filter(
                                (account) => settingsState.value.accounts?.[account.id]?.enabled
                            )
                            .map((account) => {
                                const tag =
                                    settingsState.value.accounts?.[account.id].tag || account.id;
                                return `${tag}|${tag}`;
                            }),
                        (key) => key.split('|')[0]
                    )
                );
            } else {
                combos.push(['']);
            }

            if (axis.indexOf('faction') >= 0) {
                combos.push(
                    [':alliance:', ':horde:'].map((faction, index) => `${index}|${faction}`)
                );
            } else {
                combos.push(['']);
            }

            if (axis.indexOf('gender') >= 0) {
                combos.push(genderValues.map((gender) => `${gender}|${Gender[parseInt(gender)]}`));
            } else {
                combos.push(['']);
            }

            if (axis.indexOf('race') >= 0) {
                const races = uniqBy(
                    Array.from(wowthingData.static.characterRaceById.values()),
                    (race) => race.slug
                );
                combos.push(races.map((race) => `${race.slug}|:race-${race.id}:`));
            } else {
                combos.push(['']);
            }

            if (axis.indexOf('class') >= 0) {
                combos.push(classOrder.map((classId) => `${classId}|:class-${classId}:`));
            } else {
                combos.push(['']);
            }

            if (axis.indexOf('profession') >= 0) {
                combos.push(
                    professionOrder.map(
                        (professionId) => `${professionId}|:profession-${professionId}:`
                    )
                );
            } else {
                combos.push(['']);
            }
        }

        const products = cartesianProduct(...combos);

        for (const product of products) {
            const xParts = product.slice(0, product.length / 2);
            const yParts = product.slice(product.length / 2, product.length);

            // console.log(xParts, yParts)

            if (xParts.length > 0) {
                const xSplit = xParts.map((s) => s.split('|'));

                const xKey = xSplit.map((parts) => parts[0]).join(',');
                if (!ret.xKeys.includes(xKey)) {
                    ret.xKeys.push(xKey);
                }

                const xEntry = xSplit.map((parts) => parts[1] || '').filter((x) => x !== '');
                if (!ret.xEntries.some((entry) => xor(entry, xEntry).length === 0)) {
                    ret.xEntries.push(xEntry);
                }
            }
            if (yParts.length > 0) {
                const ySplit = yParts.map((s) => s.split('|'));

                const yKey = ySplit.map((parts) => parts[0]).join(',');
                if (!ret.yKeys.includes(yKey)) {
                    ret.yKeys.push(yKey);
                }

                const yEntry = ySplit.map((parts) => parts[1] || '').filter((y) => y !== '');
                if (!ret.yEntries.some((entry) => xor(entry, yEntry).length === 0)) {
                    ret.yEntries.push(yEntry);
                }
            }
        }

        // console.log('x', xKeys, xEntries)
        // console.log('y', yKeys, yEntries)

        if (ret.xEntries.length === 1 && !ret.xEntries[0].some((x) => x !== '')) {
            ret.xEntries[0] = ['All'];
            //xKeys.push('')
        }

        if (ret.yEntries.length === 1 && !ret.yEntries[0].some((y) => y !== '')) {
            ret.yEntries[0] = ['All'];
        }

        // Counts
        for (const yKey of ret.yKeys) {
            for (const xKey of ret.xKeys) {
                const keyCharacters = getCharacters(xKey, yKey);
                ret.xCounts[xKey] = (ret.xCounts[xKey] || 0) + keyCharacters.length;
                ret.yCounts[yKey] = (ret.yCounts[yKey] || 0) + keyCharacters.length;
            }
        }

        return ret;
    });

    // const mergeKeys = (xKey: string, yKey: string): string => {
    //     const xParts = xKey.split(',')
    //     const yParts = yKey.split(',')
    //     for (let index = 0; index < xParts.length; index++) {
    //         if (yParts[index]) {
    //             xParts[index] = yParts[index]
    //         }
    //     }
    //     return xParts.join(',')
    // }

    const regexCache: Record<string, RegExp> = {};
    const getCharacters = (xKey: string, yKey: string): Character[] => {
        // merge the keys into a single string
        const xParts = xKey.split(',');
        const yParts = yKey.split(',');
        for (let index = 0; index < xParts.length; index++) {
            if (yParts[index]) {
                xParts[index] = yParts[index];
            }
        }

        // professions, oof
        if (xParts[xParts.length - 1]) {
            const re1 = [...xParts, '\\d*'].join(',');
            const re2 = [...xParts.slice(0, -1), '\\d*', xParts[xParts.length - 1]].join(',');

            const match1 = (regexCache[re1] ||= new RegExp(re1));
            const match2 = (regexCache[re2] ||= new RegExp(re2));

            const characters: Character[] = [];
            for (const key in matrix) {
                if (key.match(match1) || key.match(match2)) {
                    characters.push(...matrix[key]);
                }
            }
            return characters;
        } else {
            xParts.push('');
            return matrix[xParts.join(',')] || [];
        }
    };
</script>

<style lang="scss">
    .wrapper {
        align-items: flex-start;
        display: flex;
        flex-direction: column;
        //width: 100%;
    }
    table {
        --image-border-width: 1px;

        :global(td) {
            border-left: 1px solid var(--border-color);
            padding: 0.3rem 0.6rem 0.4rem 0.6rem;
            text-align: center;

            :global(span) {
                display: block;
                margin-top: 0.1rem;
            }
            :global(img) {
                transform: scale(1.25);
            }
        }
    }
    .empty {
        background: var(--body-background);
        border-right-width: 0 !important;
        border-top-width: 0 !important;
    }
    .counts {
        color: #44ffff;
    }
</style>

<div class="wrapper">
    <Options />

    <table class="table table-striped">
        <thead>
            <tr>
                <td></td>
                {#each xEntries as lines}
                    <td class="x-axis">
                        {#each lines as line}
                            <ParsedText text={line} />
                        {/each}
                    </td>
                {/each}
                <td class="empty"></td>
            </tr>
        </thead>
        <tbody>
            {#each yKeys as yKey, yIndex (yKey)}
                {#if browserState.current.matrix.showEmptyRows || yCounts[yKey] > 0}
                    <Row
                        count={yCounts[yKey]}
                        {getCharacters}
                        {xKeys}
                        yEntries={yEntries[yIndex]}
                        {yKey}
                    />
                {/if}
            {/each}
            <tr>
                <td></td>
                {#each xKeys as xKey (xKey)}
                    <td class="counts">{xCounts[xKey]}</td>
                {/each}
                <td>
                    {Object.values(xCounts).reduce((a, b) => a + b, 0)}
                </td>
            </tr>
        </tbody>
    </table>
</div>
