<script lang="ts">
    import { ascensionFightOrder, ascensionFights, ascensionItems } from '@/data/covenant';
    import { uiIcons } from '@/shared/icons';
    import { userState } from '@/user-home/state/user';
    import type { CharacterShadowlandsCovenantFeature } from '@/types';
    import type { CharacterProps } from '@/types/props';

    import IconifyWrapper from '@/shared/components/images/IconifyWrapper.svelte';
    import WowheadLink from '@/shared/components/links/WowheadLink.svelte';
    import WowthingImage from '@/shared/components/images/WowthingImage.svelte';

    type Props = CharacterProps & { feature: CharacterShadowlandsCovenantFeature };

    let { character, feature }: Props = $props();

    let quests = $derived(userState.quests.characterById.get(character.id).hasQuestById);
</script>

<style lang="scss">
    .collection {
        border-width: 0;
        margin: 0 -0.25rem;
    }
    .collection-section {
        margin-bottom: -0.25rem;
        padding-bottom: 0;
        padding-left: 0.25rem;
    }
    .collection-objects {
        --image-border-width: 2px;

        div + div {
            margin-left: 0.2rem;
        }
    }
    .fight-table {
        margin-top: 1rem;

        td {
            padding-bottom: 0.3rem;
            padding-top: 0.3rem;

            :global(.unavailable) {
                color: #555;
            }
        }
    }
    .name {
        --width: 9rem;
    }
    .progress {
        padding-left: 2px;
        padding-right: 2px;
    }
</style>

<div class="collection thing-container">
    <div class="collection-section">
        <div class="collection-objects">
            {#each ascensionItems as [itemId, questId]}
                {const characterHas = $derived(quests.has(questId))}
                <div class={['quality3', { missing: !characterHas }]}>
                    <WowheadLink type="item" id={itemId}>
                        <WowthingImage name="item/{itemId}" size={48} border={2} />
                    </WowheadLink>
                </div>
            {/each}
        </div>
    </div>
</div>

<table class="fight-table table table-striped">
    <thead>
        <tr>
            <th></th>
            <th class="border-left" data-tooltip={ascensionFightOrder[0]}>C</th>
            <th data-tooltip={ascensionFightOrder[1]}>L</th>
            <th data-tooltip={ascensionFightOrder[2]}>W</th>
            <th class="border-left" data-tooltip={ascensionFightOrder[3]}>P</th>
            <th data-tooltip={ascensionFightOrder[4]}>K</th>
            <th data-tooltip={ascensionFightOrder[5]}>M</th>
            <th data-tooltip={ascensionFightOrder[6]}>H</th>
        </tr>
    </thead>
    <tbody>
        {#each ascensionFights as fight}
            <tr>
                <td class="name text-overflow" data-tooltip={fight.name}>
                    {fight.name}
                </td>
                {#each fight.fightQuestIds as questId, questIndex}
                    {const characterHas = $derived(quests?.has(questId))}
                    <td
                        class={[
                            'progress',
                            {
                                'border-left': questIndex === 0 || questIndex === 3,
                                'status-success': characterHas,
                                'status-fail': !characterHas,
                            },
                        ]}
                        data-tooltip={`${fight.name} - ${ascensionFightOrder[questIndex]}`}
                    >
                        {#if characterHas}
                            <IconifyWrapper icon={uiIcons.starFull} />
                        {:else if feature?.rank < fight.unlockRanks[questIndex]}
                            <IconifyWrapper icon={uiIcons.lock} cls="unavailable" />
                        {:else if (questIndex > 0 && !quests?.has(fight.fightQuestIds[Math.min(2, questIndex - 1)])) || !quests?.has(fight.unlockQuestId)}
                            <IconifyWrapper icon={uiIcons.lock} />
                        {:else}
                            <IconifyWrapper icon={uiIcons.starEmpty} cls="status-shrug" />
                        {/if}
                    </td>
                {/each}
            </tr>
        {/each}
    </tbody>
</table>
