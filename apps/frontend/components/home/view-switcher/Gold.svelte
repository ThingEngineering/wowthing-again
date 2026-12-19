<script lang="ts">
    import { browserState } from '@/shared/state/browser.svelte';
    import { userState } from '@/user-home/state/user';

    let warbankGold = $derived(userState.general.warbankGold || 0);
    let totalGold = $derived(
        warbankGold +
            userState.general.characters.map((char) => char.gold || 0).reduce((a, b) => a + b, 0)
    );
</script>

<style lang="scss">
    button {
        --border-color: #7f7;

        cursor: pointer;
    }
</style>

<div class="flex-wrapper">
    <button
        data-tooltip="Click to toggle between Warbank and Total gold"
        onclick={() =>
            (browserState.current.home.showTotalGold = !browserState.current.home.showTotalGold)}
    >
        {#if browserState.current.home.showTotalGold}
            Total: {totalGold.toLocaleString()} g
        {:else}
            Warbank: {warbankGold.toLocaleString()} g
        {/if}
    </button>
</div>
