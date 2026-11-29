<script lang="ts">
    import type { StaticDataProfessionAbility } from '@/shared/stores/static/types';

    type Props = {
        ability: StaticDataProfessionAbility;
        currentSkill: number;
    };
    let { ability, currentSkill }: Props = $props();

    let useLow = $derived(
        ability.trivialLow &&
            ability.trivialLow < ability.trivialHigh &&
            ability.trivialLow > currentSkill
    );
    let mid = $derived(Math.floor((ability.trivialLow + ability.trivialHigh) / 2));
</script>

<style lang="scss">
    .flex-wrapper {
        justify-content: flex-end;
        padding-left: 0;
        text-align: right;

        span {
            white-space: nowrap;
            width: 2.2rem;
        }
    }
    .trivial-high {
        color: #bbb;
    }
</style>

<div class="flex-wrapper">
    {#if useLow}
        <span class="status-shrug">{ability.trivialLow}</span>

        {#if mid > currentSkill}
            <span class="status-success">{mid}</span>
        {/if}
    {/if}

    {#if ability.trivialHigh > 1}
        <span class="trivial-high">{ability.trivialHigh}</span>
    {/if}
</div>
