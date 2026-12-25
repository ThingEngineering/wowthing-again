<script lang="ts">
    import { replace } from 'svelte-spa-router';
    import active from 'svelte-spa-router/active';

    import { Constants } from '@/data/constants';
    import { covenantMap, covenantOrder, covenantSlugMap } from '@/data/covenant';
    import { garrisonTrees } from '@/data/garrison';
    import getPercentClass from '@/utils/get-percent-class';
    import { leftPad } from '@/utils/formatting';

    import { getCharactersContext } from '../context';
    import type { CharacterShadowlandsParams } from './types';

    import Covenant from './CharactersShadowlandsCovenant.svelte';
    import GarrisonTree from '../garrison-tree/CharactersGarrisonTree.svelte';
    import WowthingImage from '@/shared/components/images/WowthingImage.svelte';

    let { params }: { params: CharacterShadowlandsParams } = $props();

    const { baseUrl, character } = getCharactersContext()();

    $effect(() => {
        if (
            covenantSlugMap[params.covenant] === undefined &&
            params.covenant !== 'cypher-research'
        ) {
            replace(
                `${baseUrl}/shadowlands/${covenantMap[character.shadowlands?.covenantId || covenantOrder[0]].slug}`
            );
        }
    });
</script>

<style lang="scss">
    .subnav {
        margin: 1rem 0 1rem 0;
        width: 100%;
    }
    .end {
        border-bottom: 1px solid var(--border-color);
        border-top: 1px solid var(--border-color);
        flex-grow: 1;
    }
</style>

<nav class="subnav">
    {#each covenantOrder as covenantId (covenantId)}
        {const renown = $derived(character.shadowlands?.covenants?.[covenantId]?.renown ?? 0)}
        <a href="#{baseUrl}/shadowlands/{covenantMap[covenantId].slug}" use:active>
            <WowthingImage name={covenantMap[covenantId].icon} size={20} border={0} />
            {covenantMap[covenantId].name}
            <pre class={getPercentClass((renown / Constants.maxRenown) * 100)}>{@html leftPad(
                    renown,
                    2
                )}</pre>
        </a>
    {/each}

    <a class="pad-left" href="#{baseUrl}/shadowlands/cypher-research" use:active>
        <WowthingImage name="currency/1979" size={20} border={0} />
        Cypher Research
    </a>

    <div class="end"></div>
</nav>

{#if params.covenant}
    {#if params.covenant === 'cypher-research'}
        <GarrisonTree tree={garrisonTrees.cypherResearch} />
    {:else}
        <Covenant covenantId={covenantSlugMap[params.covenant].id} />
    {/if}
{/if}
