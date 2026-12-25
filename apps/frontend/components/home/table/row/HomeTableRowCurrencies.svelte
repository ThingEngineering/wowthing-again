<script lang="ts">
    import { currencyGood } from '@/data/currencies';
    import { settingsState } from '@/shared/state/settings.svelte';
    import { wowthingData } from '@/shared/stores/data';
    import { timeStore } from '@/shared/stores/time';
    import { getCurrencyData } from '@/utils/characters/get-currency-data';
    import type { CharacterProps } from '@/types/props';

    let { character }: CharacterProps = $props();
</script>

<style lang="scss">
    td {
        --max-width: 4rem;
        --width: 2rem;

        border-left: 1px solid var(--border-color);
        text-align: right;
    }
    .got-none {
        color: #999;
    }
</style>

{#each settingsState.activeView.homeCurrencies as currencyId (currencyId)}
    {const currency =
        $derived(currencyId < 1000000 ? wowthingData.static.currencyById.get(currencyId) : undefined)}
    {const itemId = $derived(currencyId > 1000000 ? currencyId - 1000000 : 0)}
    {const { amount, amountRaw, percent, tooltip, weekAmount, weekMax } = $derived(getCurrencyData(
        $timeStore,
        character,
        currency,
        itemId
    ))}
    {#if amount}
        {const checkAmount = $derived(weekMax ? weekAmount : amountRaw)}
        {const good = $derived(currencyGood[currencyId] || weekMax || 0)}
        <td
            class={[
                'max-width',
                {
                    'status-success': good && checkAmount >= good,
                    'status-shrug': percent >= 50 && percent < 100,
                    'status-fail': percent >= 100,
                    'got-none': amount === '0' && percent === 0,
                },
            ]}
            data-tooltip={tooltip}
        >
            {amount}
        </td>
    {:else}
        <td>&nbsp;</td>
    {/if}
{/each}
