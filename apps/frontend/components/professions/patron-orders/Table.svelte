<script lang="ts">
    import { imageStrings } from '@/data/icons';
    import { settingsState } from '@/shared/state/settings.svelte';
    import type { StaticDataProfession } from '@/shared/stores/static/types';
    import type { Character } from '@/types';
    import type { CommodityData } from './auction-store';

    import CharacterTable from '@/components/character-table/CharacterTable.svelte';
    import CharacterTableHead from '@/components/character-table/CharacterTableHead.svelte';
    import TableCell from './TableCell.svelte';
    import WowthingImage from '@/shared/components/images/WowthingImage.svelte';

    type Props = {
        commodities: CommodityData;
        profession?: StaticDataProfession;
        slug?: string;
    };
    let { commodities, profession, slug }: Props = $props();

    let filterFunc: (char: Character) => boolean = $derived.by(() =>
        profession
            ? (char: Character) =>
                  profession &&
                  !!char.professions?.[profession.id] &&
                  char.patronOrders?.[profession.id] !== undefined &&
                  (slug !== 'collectors' ||
                      settingsState.value.professions.collectingCharactersV2[
                          profession.id
                      ]?.includes(char.id))
            : () => false
    );
</script>

<style lang="scss">
    th {
        text-align: left;
    }
    .header {
        align-items: stretch;
        display: flex;
        height: 1.5rem;
    }
    .header-spacer {
        width: 27rem;
    }
    .rewards {
        text-align: center;
        width: 10.75rem;
    }
    .costs {
        flex-grow: 1;
        text-align: center;
    }
</style>

{#if profession}
    <CharacterTable {filterFunc} showEmpty={false}>
        {#snippet head()}
            <CharacterTableHead>
                {#snippet headText()}
                    <WowthingImage name={imageStrings[profession.slug]} size={20} border={1} />
                    {profession.name.split('|')[0]}
                {/snippet}

                <th>
                    <div class="header">
                        <div class="header-spacer border-right"></div>
                        <div class="rewards border-right">Rewards</div>
                        <div class="costs">Costs</div>
                    </div>
                </th>
            </CharacterTableHead>
        {/snippet}

        {#snippet rowExtra(character)}
            <TableCell {character} {commodities} {profession} />
        {/snippet}
    </CharacterTable>
{/if}
