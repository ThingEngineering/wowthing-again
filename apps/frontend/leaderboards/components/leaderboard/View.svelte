<script lang="ts">
    import sortBy from 'lodash/sortBy';
    import { replace } from 'svelte-spa-router';

    import type { LeaderboardEntry } from './types';

    import Paginate from '@/shared/components/paginate/Paginate.svelte';

    type Props = {
        page: number;
        slug: string;
    };
    let { page, slug }: Props = $props();

    let data = $derived(
        JSON.parse(
            document.getElementById('app').getAttribute('data-leaderboard')
        ) as LeaderboardEntry[]
    );

    const currentUser = document.getElementById('user-name')?.innerText || null;

    let [sortedData, title] = $derived.by(() => {
        const retSortedData: [number, string, boolean, number][] = [];
        let retTitle: string;

        let tempData: [string, boolean, number][];
        if (slug === 'appearance-ids') {
            tempData = data.map((entry) => [entry.username, entry.linkTo, entry.appearanceIdCount]);
            retTitle = 'Appearance IDs';
        } else if (slug === 'appearance-sources') {
            tempData = data.map((entry) => [
                entry.username,
                entry.linkTo,
                entry.appearanceSourceCount,
            ]);
            retTitle = 'Appearance Sources';
        } else if (slug === 'completed-quests') {
            tempData = data.map((entry) => [
                entry.username,
                entry.linkTo,
                entry.completedQuestCount,
            ]);
            retTitle = 'Completed Quests';
        } else if (slug === 'illusions') {
            tempData = data.map((entry) => [entry.username, entry.linkTo, entry.illusionCount]);
            retTitle = 'Illusions';
        } else if (slug === 'mounts') {
            tempData = data.map((entry) => [entry.username, entry.linkTo, entry.mountCount]);
            retTitle = 'Mounts';
        } else if (slug === 'toys') {
            tempData = data.map((entry) => [entry.username, entry.linkTo, entry.toyCount]);
            retTitle = 'Toys';
        }

        tempData = sortBy(
            tempData.filter(([, , value]) => value > 0),
            ([, , value]) => 1_000_000 - value
        );

        let actualPage = 1;
        let lastValue = 0;
        let rank = 0;
        let rankSkip = 1;
        for (let tempIndex = 0; tempIndex < tempData.length; tempIndex++) {
            const [username, linkTo, value] = tempData[tempIndex];
            if (value === lastValue) {
                rankSkip++;
            } else {
                lastValue = value;
                rank += rankSkip;
                rankSkip = 1;
            }

            if (username !== null && username === currentUser) {
                actualPage = Math.floor(tempIndex / 100) + 1;
            }

            retSortedData.push([rank, username, linkTo, value]);
        }

        if (page === 0) {
            replace(`/${slug}/${actualPage}`);
        }

        return [retSortedData, retTitle];
    });
</script>

<style lang="scss">
    .wrapper {
        width: 100%;
    }
    .title {
        padding-left: 1rem;
    }
    .leaderboard {
        display: flex;
        flex-wrap: wrap;
        gap: 0.5rem;
        padding-top: 0.5rem;
    }
    .leaderboard-entry {
        align-items: center;
        background: var(--color-thing-background);
        border-radius: var(--border-radius);
        display: flex;
        padding: 0.3rem;
        width: 10rem;

        &.border-success {
            background: transparent;
        }
    }
    .rank {
        border-right: 1px solid var(--border-color);
        flex-shrink: 0;
        font-size: 150%;
        padding-right: 0.3rem;
        text-align: center;
        width: 4rem;
    }
    .info {
        flex-grow: 1;
        min-width: 0;
        padding-left: 0.3rem;

        > div {
            text-align: center;
        }
    }
</style>

<div class="wrapper">
    <Paginate items={sortedData} perPage={100} {page}>
        {#snippet renderPaginated(paginated)}
            <div class="leaderboard">
                {#each paginated as [rank, username, linkTo, score] (rank)}
                    <div
                        class={[
                            'leaderboard-entry border',
                            { 'border-success': username !== null && username === currentUser },
                        ]}
                    >
                        <div class="rank">
                            {rank.toLocaleString()}
                        </div>
                        <div class="info">
                            <div class="name text-overflow" data-tooltip={username}>
                                {#if linkTo}
                                    <a href="/user/{username}#/" target="_blank">{username}</a>
                                {:else}
                                    {username || '[Anonygoose]'}
                                {/if}
                            </div>
                            <div class="score">{score.toLocaleString()}</div>
                        </div>
                    </div>
                {:else}
                    <div class="leaderboard-entry border">Nobody is here 😢</div>
                {/each}
            </div>
        {/snippet}

        {#snippet barEnd()}
            <div class="title">
                {title}
            </div>
        {/snippet}
    </Paginate>
</div>
