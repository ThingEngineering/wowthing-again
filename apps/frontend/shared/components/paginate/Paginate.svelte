<script lang="ts" generics="TData">
    import { router } from 'svelte-spa-router';
    import type { Snippet } from 'svelte';

    import PaginateBar from './PaginateBar.svelte';

    type Props = {
        renderPaginated: Snippet<[TData[]]>;
        items: TData[];
        page: number;
        perPage: number;
        barEnd?: Snippet;
    };
    let { renderPaginated, items, page: initialPage, perPage, barEnd }: Props = $props();

    // Update this to Svelte 5 at your own peril
    // export let items: TData[];
    // export let page: number;
    // export let perPage: number;
    // export let pageItems: TData[] = [];

    // let end: number;
    // let pages: number;
    // let start: number;
    // let url: string;
    // $: {
    //     pages = Math.ceil(items.length / perPage);
    //     page = Math.max(1, Math.min(pages, page));
    //     start = (page - 1) * perPage;
    //     end = start + perPage;

    //     url = '#' + router.location.replace(/\/?\d+$/, '');

    //     pageItems = items.slice(start, end);
    // }

    let pages = $derived(Math.ceil(items.length / perPage));
    let page = $derived(Math.max(1, Math.min(pages, initialPage)));
    let start = $derived((page - 1) * perPage);
    let end = $derived(start + perPage);

    let url = $derived('#' + router.location.replace(/\/?\d+$/, ''));

    let pageItems = $derived(items.slice(start, end));
</script>

{#if items.length > 0}
    <PaginateBar total={items.length} {page} {pages} {perPage} {url} {barEnd} />
{/if}

{@render renderPaginated(pageItems)}

{#if items.length > 0}
    <PaginateBar total={items.length} {page} {pages} {perPage} {url} />
{/if}
