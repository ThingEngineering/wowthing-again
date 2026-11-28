<script lang="ts">
    import { imageStrings } from '@/data/icons';
    import { professionIdToSlug } from '@/data/professions';
    import { settingsState } from '@/shared/state/settings.svelte';
    import getPercentClass from '@/utils/get-percent-class';
    import type { StaticDataProfession } from '@/shared/stores/static/types';
    import type { CharacterProps } from '@/types/props';

    import Equipment from '@/components/professions/Equipment.svelte';
    import WowthingImage from '@/shared/components/images/WowthingImage.svelte';

    type Props = CharacterProps & {
        profession: StaticDataProfession;
        showLevels?: boolean;
    };
    let { character, profession, showLevels = true }: Props = $props();

    let [name, subProfessions] = $derived.by(() => {
        const names = profession.name.split('|');
        const retName = names[character.faction] || names[0];

        const retSubProfessions: [name: string, currentSkill: number, maxSkill: number][] = [];
        for (const expansion of settingsState.expansions) {
            const subProfession = profession.expansionSubProfession[expansion.id];
            if (!subProfession) {
                continue;
            }

            const subNames = subProfession.name.split('|');
            const characterSubProfession =
                character.professions?.[profession.id]?.subProfessions?.[subProfession.id];

            retSubProfessions.push([
                subNames[character.faction] || subNames[0],
                characterSubProfession?.skillCurrent ?? 0,
                characterSubProfession?.skillMax ?? 0,
            ]);
        }

        return [retName, retSubProfessions];
    });
</script>

<style lang="scss">
    h5 {
        --image-border-width: 2px;
    }
    .name {
        text-align: right;
    }
    .number {
        text-align: right;
    }
    .separator {
        padding: 0;
    }
    .status-fail {
        text-align: center;
    }
    .equipment {
        margin: 0.25rem 0;
        padding: 0 0.25rem;
    }
</style>

<div class="wowthing-tooltip">
    <h4>{character.name}</h4>
    <h5>
        <WowthingImage
            name={imageStrings[professionIdToSlug[profession.id]]}
            size={20}
            border={1}
        />
        {name}
    </h5>

    {#if showLevels}
        <table class="table-striped">
            <tbody>
                {#each subProfessions as [name, current, max]}
                    <tr>
                        <td class="name">{name}</td>
                        {#if max > 0}
                            <td class="number {getPercentClass((current / max) * 100)}"
                                >{current}</td
                            >
                            <td class="separator">/</td>
                            <td class="number {getPercentClass((current / max) * 100)}">{max}</td>
                        {:else}
                            <td class="status-fail" colspan="3">--------</td>
                        {/if}
                    </tr>
                {/each}
            </tbody>
        </table>
    {/if}

    <div class="equipment">
        <Equipment {character} {profession} />
    </div>
</div>
