<script lang="ts">
    import { imageStrings } from '@/data/icons';
    import { professionIdToSlug } from '@/data/professions';
    import { componentTooltip } from '@/shared/utils/tooltips';
    import { lazyStore } from '@/stores';
    import type { CharacterProps } from '@/types/props';

    import Tooltip from '@/components/tooltips/profession-cooldowns/TooltipProfessionCooldowns.svelte';
    import WowthingImage from '@/shared/components/images/WowthingImage.svelte';

    let { character }: CharacterProps = $props();

    let data = $derived($lazyStore.characters[character.id]?.professionWorkOrders);
</script>

<style lang="scss">
    td {
        --width: 5.5rem;

        border-left: 1px solid var(--border-color);
        text-align: right;
        word-spacing: -0.2ch;
    }
    .flex-wrapper {
        width: 100%;
    }
    .faded {
        opacity: 0.7;
    }
    .cooldown {
        align-items: center;
        display: flex;
        justify-content: space-between;

        span {
            display: block;
            text-align: right;
            width: 1rem;
        }
    }
</style>

{#if data?.total > 0}
    <td
        use:componentTooltip={{
            component: Tooltip,
            props: {
                character,
                cooldowns: data.cooldowns,
            },
        }}
    >
        <div class="flex-wrapper">
            {#each data?.cooldowns || [] as cooldown}
                <div
                    class={[
                        'cooldown',
                        {
                            faded: cooldown.have === 0,
                            'status-shrug': cooldown.have > 0 && cooldown.have < cooldown.max,
                            'status-fail': cooldown.have === cooldown.max,
                        },
                    ]}
                >
                    <WowthingImage
                        name={imageStrings[professionIdToSlug[cooldown.data.profession]]}
                        size={20}
                        border={1}
                    />
                    <span>{cooldown.have}</span>
                </div>
            {/each}
        </div>
    </td>
{:else}
    <td></td>
{/if}
