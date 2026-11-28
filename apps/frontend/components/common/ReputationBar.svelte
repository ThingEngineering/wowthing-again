<script lang="ts">
    import { wowthingData } from '@/shared/stores/data';
    import findReputationTier from '@/utils/find-reputation-tier';
    import type { StaticDataReputationTier } from '@/shared/stores/static/types';
    import type { CharacterProps } from '@/types/props';

    import ProgressBar from '@/components/common/ProgressBar.svelte';

    type Props = CharacterProps & {
        reputationId: number;
        small?: boolean;
    };
    let { character, reputationId, small }: Props = $props();

    let tier = $derived.by(() => {
        const have = character.reputations?.[reputationId] ?? 0;
        const reputation = wowthingData.static.reputationById.get(reputationId);
        const tiers: StaticDataReputationTier =
            wowthingData.static.reputationTierById.get(reputation.tierId) ||
            wowthingData.static.reputationTierById.get(0);
        return findReputationTier(tiers, have);
    });
</script>

<ProgressBar
    title={small ? '' : tier.name}
    have={tier.value}
    shortText={small}
    total={tier.maxValue}
    cls={`reputation${tier.tier}`}
/>
