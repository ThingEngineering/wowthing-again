<script lang="ts">
    import { Constants } from '@/data/constants';
    import { seasonMap } from '@/data/mythic-plus';
    import { Region } from '@/enums/region';
    import { componentTooltip } from '@/shared/utils/tooltips';
    import { userStore } from '@/stores';
    import getRaiderIoColor from '@/utils/get-raider-io-color';
    import type { MythicPlusSeason } from '@/types';
    import type { CharacterProps } from '@/types/props';

    import Tooltip from '@/components/tooltips/mythic-plus-score/TooltipMythicPlusScore.svelte';

    type Props = {
        season?: MythicPlusSeason;
        seasonId?: number;
    };

    let { character, season, seasonId }: CharacterProps & Props = $props();

    let region = $derived(Region[character.realm.region].toLowerCase());
    let actualSeason = $derived(season || seasonMap[seasonId ?? Constants.mythicPlusSeason]);

    let scores = $derived(actualSeason ? character.raiderIo?.[actualSeason.id] : null);
    let tiers = $derived(actualSeason ? $userStore.raiderIoScoreTiers?.[actualSeason.id] : null);
    let overallScore = $derived(
        actualSeason
            ? character.mythicPlusSeasonScores?.[actualSeason.id] || scores?.['all'] || 0
            : 0
    );
</script>

<style lang="scss">
    td {
        --width: var(--width-raider-io);

        border-left: 1px solid var(--border-color);
        text-align: right;
    }
</style>

{#if overallScore > 0}
    <td
        style:--color-link={getRaiderIoColor(tiers, overallScore)}
        use:componentTooltip={{
            component: Tooltip,
            props: {
                seasonId: actualSeason.id,
                character,
                scores,
                tiers,
            },
        }}
    >
        <a
            href="https://raider.io/characters/{region}/{character.realm.slug}/{character.name}"
            rel="noopener noreferrer"
            target="_blank"
        >
            {overallScore.toFixed(1)}
        </a>
    </td>
{:else}
    <td>&nbsp;</td>
{/if}
