<script lang="ts">
    import { Faction } from '@/enums/faction';
    import { browserState } from '@/shared/state/browser.svelte';
    import type { DataQuest } from '@/shared/stores/data/quests/types';

    import FactionIcon from '@/shared/components/icons/FactionIcon.svelte';
    import WowheadLink from '@/shared/components/links/WowheadLink.svelte';

    type Props = {
        anyCompleted: boolean;
        quest: DataQuest;
    };
    let { anyCompleted, quest }: Props = $props();
</script>

<style lang="scss">
    .quest {
        border: 1px solid;
        color: var(--color-body-text);
        padding: var(--padding-size);
        width: 10rem;
    }
    .name {
        text-align: center;
    }
</style>

{#if (browserState.current.journal.showCollected && anyCompleted) || (browserState.current.journal.showUncollected && !anyCompleted)}
    <WowheadLink type="quest" id={quest.id}>
        <div class={['quest', { 'border-success': anyCompleted, 'border-fail': !anyCompleted }]}>
            <div class="name text-overflow">{quest?.name}</div>
            <div class="details">
                {#if quest.isAllianceOnly}
                    <FactionIcon faction={Faction.Alliance} />
                {:else if quest.isHordeOnly}
                    <FactionIcon faction={Faction.Horde} />
                {/if}
                {quest.id}
            </div>
        </div>
    </WowheadLink>
{/if}
