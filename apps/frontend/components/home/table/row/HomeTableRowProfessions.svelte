<script lang="ts">
    import { Constants } from '@/data/constants';
    import { imageStrings } from '@/data/icons';
    import { professionIdToSlug } from '@/data/professions';
    import { Region } from '@/enums/region';
    import { wowthingData } from '@/shared/stores/data';
    import { getProfessionSortKey } from '@/utils/professions';
    import { componentTooltip } from '@/shared/utils/tooltips';
    import { settingsState } from '@/shared/state/settings.svelte';
    import type { StaticDataProfession } from '@/shared/stores/static/types';
    import type { CharacterSubProfession } from '@/types';
    import type { CharacterProps } from '@/types/props';

    import Tooltip from '@/components/tooltips/professions/TooltipProfessions.svelte';
    import WowthingImage from '@/shared/components/images/WowthingImage.svelte';

    type Props = CharacterProps & {
        professionType?: number;
    };
    let { character, professionType = 0 }: Props = $props();

    let professions = $derived.by(() => {
        const ret: [
            profession: StaticDataProfession,
            subProfession: CharacterSubProfession,
            current: boolean,
        ][] = [];
        for (const [professionId, profession] of wowthingData.static.professionById.entries()) {
            if (professionId === 794 && !settingsState.value.layout.includeArchaeology) {
                continue;
            }

            if (profession?.type === professionType) {
                if (profession.subProfessions.length > 0) {
                    let best: [CharacterSubProfession, number];
                    for (const expansion of settingsState.expansions) {
                        const subProfession = profession.expansionSubProfession[expansion.id];
                        if (subProfession) {
                            const characterSubProfession =
                                character.professions[profession.id]?.subProfessions?.[
                                    subProfession.id
                                ];
                            if (characterSubProfession && expansion.id >= (best?.[1] || 0)) {
                                best = [characterSubProfession, expansion.id];
                            }
                        }
                    }

                    if (best) {
                        ret.push([profession, best[0], best[1] === Constants.expansion]);
                    } else if (professionType === 1) {
                        ret.push([profession, null, true]);
                    }
                } else {
                    const characterProfession =
                        character.professions?.[profession.id]?.subProfessions?.[profession.id];
                    ret.push([profession, characterProfession || null, true]);
                }
            }
        }
        ret.sort((a, b) => getProfessionSortKey(a[0]).localeCompare(getProfessionSortKey(b[0])));
        return ret;
    });
</script>

<style lang="scss">
    td {
        --width: calc(var(--width-profession) * 2);

        border-left: 1px solid var(--border-color);

        &.triple {
            --width: calc(var(--width-profession) * 3);
        }
    }
    .flex-wrapper {
        width: 100%;
    }
    a {
        align-items: center;
        color: var(--color-body-text);
        display: flex;
        justify-content: space-between;

        span {
            display: block;
            text-align: right;
            width: 2.1rem;
        }

        &:hover {
            text-decoration: underline;
        }
    }
</style>

<td class={{ triple: professions.length === 3 }}>
    {#if professions.length > 0}
        <div class="flex-wrapper">
            {#each professions as [profession, charProfession, current]}
                {const currentSkill = $derived(charProfession?.skillCurrent || 0)}
                <div
                    class="profession"
                    data-id={profession.id}
                    use:componentTooltip={{
                        component: Tooltip,
                        props: {
                            character,
                            profession,
                        },
                    }}
                >
                    <a
                        href="#/characters/{Region[character.realm.region].toLowerCase()}-{character
                            .realm.slug}/{character.name}/professions/{profession.slug}"
                    >
                        <WowthingImage
                            name={imageStrings[professionIdToSlug[profession.id]]}
                            size={20}
                            border={1}
                        />
                        <span
                            class={{
                                'status-fail': !current || currentSkill === 0,
                                'status-success':
                                    current &&
                                    currentSkill > 0 &&
                                    currentSkill >= charProfession.skillMax,
                            }}
                        >
                            {currentSkill || '---'}
                        </span>
                    </a>
                </div>
            {/each}
        </div>
    {:else}
        &nbsp;
    {/if}
</td>
