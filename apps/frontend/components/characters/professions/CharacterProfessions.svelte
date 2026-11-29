<script lang="ts">
    import { getCharacterProfessions } from '@/utils/get-character-professions';
    import getSavedRoute from '@/utils/get-saved-route';

    import SubnavLinks from './CharacterProfessionsSubnavLinks.svelte';
    import Options from './CharacterProfessionsOptions.svelte';
    import View from './CharacterProfessionsView.svelte';
    import { getCharactersContext } from '../context';
    import type { CharacterProfessionsParams } from './types';

    let { params }: { params: CharacterProfessionsParams } = $props();

    const { baseUrl, character } = getCharactersContext()();

    let primaryProfessions = $derived(getCharacterProfessions(character, 0));
    let secondaryProfessions = $derived(
        getCharacterProfessions(character, 1).filter((prof) =>
            ['cooking', 'fishing'].includes(prof[0].slug)
        )
    );

    $effect(() => {
        getSavedRoute(
            `${baseUrl.slice(1)}/professions`,
            params.profession,
            null,
            null,
            'character-professions-subnav'
        );

        if (params.profession) {
            getSavedRoute(
                `${baseUrl.slice(1)}/professions/${params.profession}`,
                params.expansion,
                null,
                null,
                'character-professions-sidebar',
                true
            );
        }
    });
</script>

<style lang="scss">
    .subnav {
        background: transparent;
        margin-bottom: 1rem;
        margin-top: 1rem;
        width: calc(100%);
    }
    .profession-links {
        display: flex;

        + .profession-links {
            margin-left: 1rem;
        }
    }
</style>

<nav class="subnav" id="character-professions-subnav">
    {#if primaryProfessions.length > 0}
        <div class="profession-links">
            <SubnavLinks professions={primaryProfessions} />
        </div>
    {/if}

    {#if secondaryProfessions.length > 0}
        <div class="profession-links">
            <SubnavLinks professions={secondaryProfessions} />
        </div>
    {/if}

    <Options />
</nav>

{#if params.profession && (primaryProfessions.length > 0 || secondaryProfessions.length > 0)}
    <View {params} />
{/if}
