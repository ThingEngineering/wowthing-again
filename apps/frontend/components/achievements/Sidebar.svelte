<script lang="ts">
    import { wowthingData } from '@/shared/stores/data';
    import { userState } from '@/user-home/state/user';
    import type { SidebarItem } from '@/shared/components/sub-sidebar/types';

    import ProgressBar from '@/components/common/ProgressBar.svelte';
    import Sidebar from '@/shared/components/sub-sidebar/SubSidebar.svelte';

    const categories: SidebarItem[] = [
        {
            id: 0,
            name: 'Summary',
            slug: 'summary',
            children: [],
        },
        null,
        ...wowthingData.achievements.categories.filter((cat) => !cat?.slug?.endsWith('-hidden')),
    ];

    const percentFunc = function (entry: SidebarItem): number {
        const cat = userState.achievements.categories[entry.id];
        return cat ? (cat.have / cat.total) * 100 : 0;
    };
</script>

<style lang="scss">
</style>

<Sidebar baseUrl="/achievements" items={categories} scrollable={true} width="17rem" {percentFunc}>
    {#snippet before()}
        <div>
            <ProgressBar
                title="Overall"
                have={userState.achievements.categories[0].havePoints}
                total={userState.achievements.categories[0].totalPoints}
            />
        </div>
    {/snippet}
</Sidebar>
