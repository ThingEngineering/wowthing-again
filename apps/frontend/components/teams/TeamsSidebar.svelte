<script lang="ts">
    import { userTeamStore } from '@/stores';
    import type { SidebarItem } from '@/shared/components/sub-sidebar/types';

    import Sidebar from '@/shared/components/sub-sidebar/SubSidebar.svelte';

    let categories = $derived.by(() => {
        const ret: SidebarItem[] = Object.values($userTeamStore.teams);

        if (ret.length > 0) {
            ret.push(null);
        }

        ret.push({
            name: 'Create Team',
            slug: 'create-team',
        });

        return ret;
    });
</script>

<Sidebar baseUrl="/teams" items={categories} width="16rem" />
