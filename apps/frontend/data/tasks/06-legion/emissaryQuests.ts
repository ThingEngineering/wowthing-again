import { Holiday } from '@/enums/holiday';
import type { Task } from '@/types/tasks';
import { emissaryChoreData } from '../utils';

export const legionEmissaryQuests: Task = {
    key: 'legionEmissaryQuests',
    name: '[Legion] Emissaries',
    shortName: 'Leg',
    showExpiry: true,
    showRowStars: true,
    showSeparate: true,
    sortByExpiry: true,
    chores: [
        {
            key: 'courtFarondis',
            name: 'Court of Farondis',
            icon: '{factionIcon:LegionCourtOfFarondis}',
            ...emissaryChoreData(Holiday.LegionEmissaryCourtFarondis),
        },
        {
            key: 'dreamweavers',
            name: 'Dreamweavers',
            icon: '{factionIcon:LegionDreamweavers}',
            ...emissaryChoreData(Holiday.LegionEmissaryDreamweavers),
        },
        {
            key: 'highmountain',
            name: 'Highmountain Tribes',
            icon: '{factionIcon:LegionHighmountainTribes}',
            ...emissaryChoreData(Holiday.LegionEmissaryHighmountainTribes),
        },
        {
            key: 'kirinTor',
            name: 'Kirin Tor',
            icon: '{factionIcon:WrathKirinTor}',
            ...emissaryChoreData(Holiday.LegionEmissaryKirinTor),
        },
        {
            key: 'nightfallen',
            name: 'Nightfallen',
            icon: '{factionIcon:LegionTheNightfallen}',
            ...emissaryChoreData(Holiday.LegionEmissaryNightfallen),
        },
        {
            key: 'valarjar',
            name: 'Valarjar',
            icon: '{factionIcon:LegionValarjar}',
            ...emissaryChoreData(Holiday.LegionEmissaryValarjar),
        },
        {
            key: 'wardens',
            name: 'Wardens',
            icon: '{factionIcon:LegionWardens}',
            ...emissaryChoreData(Holiday.LegionEmissaryWardens),
        },
        {
            key: 'armiesLegionfall',
            name: 'Armies of Legionfall',
            icon: '{factionIcon:LegionArmiesOfLegionfall}',
            ...emissaryChoreData(Holiday.LegionEmissaryArmiesLegionfall),
        },
        {
            key: 'argussianReach',
            name: 'Argussian Reach',
            icon: '{factionIcon:LegionArgussianReach}',
            ...emissaryChoreData(Holiday.LegionEmissaryArgussianReach),
        },
        {
            key: 'armyLight',
            name: 'Army of Light',
            icon: '{factionIcon:LegionArmyOfLight}',
            ...emissaryChoreData(Holiday.LegionEmissaryArmyLight),
        },
    ],
};
