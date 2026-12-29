<script lang="ts">
    import { instanceQuestTypes } from '@/enums/quest-type';
    import { wowthingData } from '@/shared/stores/data';
    import { UserCount } from '@/types';
    import { userState } from '@/user-home/state/user';
    import type { DataQuest } from '@/shared/stores/data/quests/types';

    import CollectibleSectionTitle from '@/components/collectible/CollectibleSectionTitle.svelte';
    import Quest from './Quest.svelte';

    type Props = {
        questAreaId: number;
    };
    let { questAreaId }: Props = $props();

    type QuestData = {
        anyCompleted: boolean;
        quest: DataQuest;
    };
    let quests = $derived.by(() => {
        const ret: QuestData[] = [];

        for (const questId of wowthingData.quests.questIdsByAreaId.get(questAreaId) || []) {
            const quest = wowthingData.quests.questById.get(questId);
            if (!quest || !instanceQuestTypes.includes(quest.typeId)) {
                continue;
            }

            ret.push({
                anyCompleted: userState.quests.anyCharacterHasById.has(questId),
                quest,
            });
        }

        ret.sort((a, b) => {
            if (!a.anyCompleted && b.anyCompleted) {
                return -1;
            } else if (a.anyCompleted && !b.anyCompleted) {
                return 1;
            }

            const aFaction = a.quest.isAllianceOnly ? 1 : a.quest.isHordeOnly ? 2 : 0;
            const bFaction = b.quest.isAllianceOnly ? 1 : b.quest.isHordeOnly ? 2 : 0;
            if (aFaction != bFaction) {
                return aFaction - bFaction;
            }

            return a.quest.name.localeCompare(b.quest.name);
        });

        return ret;
    });

    let stats = $derived.by(() => {
        const ret = new UserCount();
        for (const { anyCompleted } of quests) {
            ret.total++;
            if (anyCompleted) {
                ret.have++;
            }
        }
        return ret;
    });
</script>

{#if quests.length > 0}
    <CollectibleSectionTitle title="Quests" count={stats} />

    <div class="collection-section">
        <div class="collection-group">
            <div class="collection-objects">
                {#each quests as { anyCompleted, quest } (quest.id)}
                    <Quest {anyCompleted} {quest} />
                {/each}
            </div>
        </div>
    </div>
{/if}
