<script lang="ts">
    import type { Snippet } from 'svelte';

    import { iconStrings } from '@/data/icons';

    import IconifyWrapper from '@/shared/components/images/IconifyWrapper.svelte';

    type Props = {
        page: number;
        pages: number;
        perPage: number;
        total: number;
        url: string;
        barEnd?: Snippet;
    };
    let { page, pages, perPage, total, url, barEnd }: Props = $props();
</script>

<style lang="scss">
    .paginate {
        align-items: center;
        display: flex;
        font-size: 1.1rem;

        &:not(:last-child) {
            margin-bottom: 0.5rem;
        }
        &:last-child {
            margin-top: 0.5rem;
        }

        :global(svg) {
            margin-top: -4px;
        }

        a,
        span {
            display: inline-block;
            text-align: center;
            width: 2.5rem;

            border-left: 1px solid var(--border-color);
            border-right: 1px solid var(--border-color);
        }
    }
    .showing {
        margin-left: 1rem;
    }
</style>

<div class="paginate border">
    {#if page > 1}
        <a href="{url}/1" data-tooltip="First page">
            <IconifyWrapper icon={iconStrings['page-first']} />
        </a>
    {:else}
        <span>
            <IconifyWrapper icon={iconStrings['page-first']} />
        </span>
    {/if}

    {#if page - 2 > 0}
        <a href="{url}/{page - 2}" data-tooltip={`Page ${page - 2}`}>{page - 2}</a>
    {:else}
        <span>&nbsp;</span>
    {/if}

    {#if page - 1 > 0}
        <a href="{url}/{page - 1}" data-tooltip={`Page ${page - 1}`}>{page - 1}</a>
    {:else}
        <span>&nbsp;</span>
    {/if}

    <span class="border-success">{page}</span>

    {#if page + 1 <= pages}
        <a href="{url}/{page + 1}" data-tooltip={`Page ${page + 1}`}>{page + 1}</a>
    {:else}
        <span>&nbsp;</span>
    {/if}

    {#if page + 2 <= pages}
        <a href="{url}/{page + 2}" data-tooltip={`Page ${page + 2}`}>{page + 2}</a>
    {:else}
        <span>&nbsp;</span>
    {/if}

    {#if page < pages}
        <a href="{url}/{pages}" data-tooltip="Last page">
            <IconifyWrapper icon={iconStrings['page-last']} />
        </a>
    {:else}
        <span>
            <IconifyWrapper icon={iconStrings['page-last']} />
        </span>
    {/if}

    <div class="showing">
        Showing {(page - 1) * perPage + 1}-{Math.min(total, page * perPage)} of {total}
    </div>

    {@render barEnd?.()}
</div>
