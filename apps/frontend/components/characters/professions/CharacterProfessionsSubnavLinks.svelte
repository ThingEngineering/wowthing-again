<script lang="ts">
    import active from 'svelte-spa-router/active';

    import type { ProfessionData } from '@/utils/get-character-professions';
    import type { StaticDataProfession } from '@/shared/stores/static/types';
    import { getCharactersContext } from '../context';

    let { professions }: { professions: ProfessionData[] } = $props();

    const { baseUrl, character } = getCharactersContext()();

    const getName = function (profession: StaticDataProfession): string {
        const names = profession.name.split('|');
        return names[character.faction] || names[0];
    };
</script>

<style lang="scss">
    a {
        padding: 0.25rem 1rem;

        &:not(.active) {
            background: var(--color-highlight-background);
        }
    }
</style>

{#each professions as [staticProfession, characterProfession]}
    {const url = $derived(`${baseUrl}/professions/${staticProfession.slug}`)}
    {#if characterProfession != null}
        <a href={`#${url}`} use:active={`${url}/*`}>
            {getName(staticProfession)}
            <!-- <code>{characterProfession.currentSkill} / {characterProfession.maxSkill}</code> -->
        </a>
    {/if}
{/each}
