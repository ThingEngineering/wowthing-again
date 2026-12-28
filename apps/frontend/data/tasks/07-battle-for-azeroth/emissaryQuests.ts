import { Holiday } from '@/enums/holiday';
import type { Task } from '@/types/tasks';
import { emissaryChoreData } from '../utils';

export const bfaEmissaryQuests: Task = {
    key: 'bfaEmissaryQuests',
    name: '[BfA] Emissaries',
    shortName: 'BfA',
    showExpiry: true,
    showRowStars: true,
    showSeparate: true,
    sortByExpiry: true,
    chores: [
        {
            key: 'champions',
            name: 'Champions of Azeroth',
            icon: '{factionIcon:BfaChampionsOfAzeroth}',
            ...emissaryChoreData(Holiday.BfaEmissaryChampionsAzeroth),
        },
        {
            key: 'tortollans',
            name: 'Tortollans',
            icon: '{factionIcon:BfaTortollans}',
            ...emissaryChoreData(Holiday.BfaEmissaryTortollans),
        },
        {
            key: 'proudmooreZandalari',
            name: 'Proudmoore/Zandalari',
            icon: '{factionIcon:BfaProudmooreAdmiralty} {factionIcon:BfaZandalariEmpire}',
            ...emissaryChoreData(Holiday.BfaEmissaryProudmooreZandalari),
        },
        {
            key: 'embersVoldunai',
            name: 'Embers/Voldunai',
            icon: '{factionIcon:BfaOrderOfEmbers} {factionIcon:BfaVoldunai}',
            ...emissaryChoreData(Holiday.BfaEmissaryEmbersVoldunai),
        },
        {
            key: 'stormsTalanjis',
            name: "Storm's/Talanji's",
            icon: '{factionIcon:BfaStormsWake} {factionIcon:BfaTalanjisExpedition}',
            ...emissaryChoreData(Holiday.BfaEmissaryStormsTalanjis),
        },
        {
            key: 'legionHonorbound',
            name: 'Legion/Honorbound',
            icon: '{factionIcon:Bfa7thLegion} {factionIcon:BfaTheHonorbound}',
            ...emissaryChoreData(Holiday.BfaEmissaryLegionHonorbound),
        },
        {
            key: 'wavebladeUnshackled',
            name: 'Waveblade/Unshackled',
            icon: '{factionIcon:BfaWavebladeAnkoan} {factionIcon:BfaTheUnshackled}',
            ...emissaryChoreData(Holiday.BfaEmissaryWavebladeUnshackled),
        },
    ],
};
