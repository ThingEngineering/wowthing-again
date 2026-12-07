<script lang="ts">
    import groupBy from 'lodash/groupBy';

    import { userState } from '@/user-home/state/user';
    import type { SidebarItem } from '@/shared/components/sub-sidebar/types';
    import type { Guild } from '@/types';

    import Sidebar from '@/shared/components/sub-sidebar/SubSidebar.svelte';

    type GuildBankSidebarItem = SidebarItem & { count: number };

    let sidebarItems = $derived.by(() => {
        const guildData: { characterCount: number; guild: Guild; maxTab: number }[] = [];

        const charactersByGuildId = groupBy(
            userState.general.visibleCharacters.filter((char) => !!char.guild),
            (char) => char.guildId
        );
        for (const guild of Object.values(userState.general.guildById)) {
            const characterCount = charactersByGuildId[guild.id]?.length || 0;
            if (characterCount > 0) {
                guildData.push({
                    characterCount,
                    guild,
                    maxTab: Math.max(0, ...guild.items.map((item) => item.tabId)),
                });
            }
        }

        guildData.sort((a, b) => {
            if (a.maxTab > 0 && b.maxTab === 0) {
                return -1;
            } else if (a.maxTab === 0 && b.maxTab > 0) {
                return 1;
            }

            if (a.guild.realm.name !== b.guild.realm.name) {
                return a.guild.realm.name.localeCompare(b.guild.realm.name);
            }

            return a.guild.name.localeCompare(b.guild.name);
        });

        const ret: GuildBankSidebarItem[] = [];
        for (const { characterCount, guild, maxTab } of guildData) {
            const name = `${maxTab === 0 ? ':starEmpty:' : ':starFull:'} ${guild.realm.name} &ndash; ${guild.name}`;
            ret.push({
                id: guild.id,
                name,
                slug: `${guild.realm.slug}--${guild.slug}`,
                forceWildcard: true,
                count: characterCount,
            });
        }

        return ret;
    });
</script>

<Sidebar
    baseUrl="/items/guild-banks"
    items={sidebarItems}
    width="22rem"
    decorationFunc={(item) => item.count.toString()}
/>
