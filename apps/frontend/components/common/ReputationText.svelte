<script lang="ts">
    import { wowthingData } from '@/shared/stores/data';
    import findReputationTier from '@/utils/find-reputation-tier';
    import { toNiceNumber } from '@/utils/formatting';
    import type { StaticDataReputationTier } from '@/shared/stores/static/types';
    import type { CharacterProps } from '@/types/props';

    type Props = CharacterProps & {
        reputationId: number;
    };
    let { character, reputationId }: Props = $props();

    let tier = $derived.by(() => {
        const have = character.reputations?.[reputationId] ?? 0;
        const reputation = wowthingData.static.reputationById.get(reputationId);
        const tiers: StaticDataReputationTier =
            wowthingData.static.reputationTierById.get(reputation.tierId) ||
            wowthingData.static.reputationTierById.get(0);
        return findReputationTier(tiers, have);
    });
</script>

<style type="scss">
    span {
        display: block;
        font-size: 0.95rem;
        text-align: center;
        word-spacing: -0.1ch;
    }
</style>

<span class={`reputation${tier.tier}`}
    >{toNiceNumber(tier.value)} / {toNiceNumber(tier.maxValue)}</span
>
