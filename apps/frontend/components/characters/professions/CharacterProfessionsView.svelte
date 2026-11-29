<script lang="ts">
    import { tick } from 'svelte';
    import { replace } from 'svelte-spa-router';

    import { wowthingData } from '@/shared/stores/data';

    import { getCharactersContext } from '../context';
    import type { CharacterProfessionsParams } from './types';

    import Collectibles from './CharacterProfessionsCollectibles.svelte';
    import Equipment from '@/components/professions/Equipment.svelte';
    import Profession from './CharacterProfessionsProfession.svelte';
    import Sidebar from './CharacterProfessionsSidebar.svelte';
    import Traits from './CharacterProfessionsTraits.svelte';

    let { params }: { params: CharacterProfessionsParams } = $props();

    const { character } = getCharactersContext()();

    let staticProfession = $derived(wowthingData.static.professionBySlug.get(params.profession));
    let charProfession = $derived(character.professions[staticProfession?.id]);

    $effect.pre(() => {
        if (!staticProfession || !charProfession) {
            // Profession doesn't exist or character doesn't have it, redirect to the first one
            setTimeout(async () => {
                await tick();
                const link = document
                    .getElementById('character-professions-subnav')
                    .querySelector('a:first-child');
                if (link) {
                    replace(link.getAttribute('href').replace('#', ''));
                }
            }, 1);
        }
    });
</script>

<style lang="scss">
    .professions {
        align-items: flex-start;
        display: flex;
        padding-bottom: 1rem;
        padding-right: 1rem;
    }
    .sidebar-after {
        display: flex;
        flex-direction: column;
        gap: 1rem;
        margin: 1rem 0;
    }
</style>

<div class="professions">
    <div class="professions-sidebar">
        <Sidebar {params} {staticProfession}>
            {#snippet after()}
                {#if staticProfession}
                    <div class="sidebar-after">
                        <Equipment profession={staticProfession} {character} />

                        {#if params.expansion}
                            <Collectibles
                                expansionSlug={params.expansion}
                                {staticProfession}
                                {character}
                            />
                        {/if}
                    </div>
                {/if}
            {/snippet}
        </Sidebar>
    </div>

    {#if staticProfession}
        {#if params.extra === 'traits'}
            <Traits {params} {staticProfession} />
        {:else if params.expansion}
            <Profession {params} {staticProfession} />
        {/if}
    {/if}
</div>
