<script lang="ts">
    import Router from 'svelte-spa-router';

    import Items from './items/CharactersItems.svelte';
    import Paperdoll from './paperdoll/CharactersPaperdoll.svelte';
    import Professions from './professions/CharacterProfessions.svelte';
    import Shadowlands from './shadowlands/CharactersShadowlands.svelte';
    import Specializations from './specializations/CharactersSpecializations.svelte';

    let { prefix }: { prefix: string } = $props();

    const routes = {
        '/items': Items,
        '/paperdoll': Paperdoll,
        '/professions/:profession?/:expansion?/:extra?': Professions,
        '/shadowlands/:covenant?': Shadowlands,
        '/specializations': Specializations,
    };
</script>

<Router {prefix} {routes} />
