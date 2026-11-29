<script lang="ts">
    import type { Snippet } from 'svelte';

    import { expansionSlugMap } from '@/data/expansion';
    import { settingsState } from '@/shared/state/settings.svelte';
    import type { SidebarItem } from '@/shared/components/sub-sidebar/types';
    import type { StaticDataProfession } from '@/shared/stores/static/types';

    import { getCharactersContext } from '../context';
    import type { CharacterProfessionsParams } from './types';

    import Sidebar from '@/shared/components/sub-sidebar/SubSidebar.svelte';

    type Props = {
        params: CharacterProfessionsParams;
        staticProfession: StaticDataProfession;
        after?: Snippet;
    };
    let { params, staticProfession, after }: Props = $props();

    const { baseUrl, character } = getCharactersContext()();

    let sidebarItems: SidebarItem[] = $derived(
        settingsState.expansions.map((expansion) => {
            const subProfession = staticProfession?.expansionSubProfession?.[expansion.id];
            return {
                name: expansion.name,
                slug: expansion.slug,
                children:
                    subProfession?.traitTrees?.length > 0
                        ? [{ name: 'Traits', slug: 'traits' }]
                        : [],
            };
        })
    );

    const percentFunc = function (entry: SidebarItem, parentEntries?: SidebarItem[]): number {
        const characterProfession = character.professions[staticProfession.id];
        if (!characterProfession) {
            return 0;
        }

        let staticSubProfession =
            staticProfession.expansionSubProfession[
                expansionSlugMap[(parentEntries?.[0] || entry).slug].id
            ];

        const stats =
            parentEntries.length > 0
                ? characterProfession.subProfessionTraitStats[staticSubProfession?.id]
                : characterProfession.subProfessionStats[staticSubProfession?.id];
        return stats ? (stats.have / stats.total) * 100 : 0;
    };
</script>

{#key `character-professions-sidebar--${params.profession}`}
    <Sidebar
        baseUrl={`${baseUrl}/professions/${params.profession}`}
        id="character-professions-sidebar"
        items={sidebarItems}
        width="14rem"
        alwaysExpand={true}
        {after}
        {percentFunc}
    />
{/key}
