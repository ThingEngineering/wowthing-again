export type EverythingData = {
    name: string;
    tag: string;
    achievementsKey?: string[];
    vendorsKey?: string[];
};

export const everythingData: Record<string, EverythingData> = {
    brewfest: {
        name: 'Brewfest',
        tag: 'event:brewfest',
        achievementsKey: ['world-events', 'brewfest'],
        vendorsKey: ['world-events', 'brewfest'],
    },
    'childrens-week': {
        name: "Children's Week",
        tag: 'event:childrens-week',
        achievementsKey: ['world-events', 'childrens-week'],
        vendorsKey: ['world-events', 'childrens-week'],
    },
    'darkmoon-faire': {
        name: 'Darkmoon Faire',
        tag: 'event:darkmoon-faire',
        achievementsKey: ['world-events', 'darkmoon-faire'],
        vendorsKey: ['world-events', 'darkmoon-faire'],
    },
    'darkspear-dash': {
        name: 'Darkspear Dash',
        tag: 'event:darkspear-dash',
        vendorsKey: ['world-events', 'darkspear-dash'],
    },
    'day-of-the-dead': {
        name: 'Day of the Dead',
        tag: 'event:day-of-the-dead',
        achievementsKey: ['world-events', 'day-of-the-dead'],
        vendorsKey: ['world-events', 'day-of-the-dead'],
    },
    'free-tshirt-day': {
        name: 'Free T-Shirt Day',
        tag: 'event:free-tshirt-day',
        vendorsKey: ['world-events', 'free-t-shirt-day'],
    },
    'great-gnomeregan-run': {
        name: 'Great Gnomeregan Run',
        tag: 'event:great-gnomeregan-run',
    },
    'hallows-end': {
        name: "Hallow's End",
        tag: 'event:hallows-end',
        achievementsKey: ['world-events', 'hallows-end'],
        vendorsKey: ['world-events', 'hallows-end'],
    },
    'love-is-in-the-air': {
        name: 'Love is in the Air',
        tag: 'event:love-is-in-the-air',
        achievementsKey: ['world-events', 'love-is-in-the-air'],
        vendorsKey: ['world-events', 'love-is-in-the-air'],
    },
    'lunar-festival': {
        name: 'Lunar Festival',
        tag: 'event:lunar-festival',
        achievementsKey: ['world-events', 'lunar-festival'],
        vendorsKey: ['world-events', 'lunar-festival'],
    },
    'midsummer-fire-festival': {
        name: 'Midsummer Fire Festival',
        tag: 'event:midsummer-fire-festival',
        achievementsKey: ['world-events', 'midsummer'],
        vendorsKey: ['world-events', 'midsummer-fire-festival'],
    },
    noblegarden: {
        name: 'Noblegarden',
        tag: 'event:noblegarden',
        achievementsKey: ['world-events', 'noblegarden'],
        vendorsKey: ['world-events', 'noblegarden'],
    },
    'pilgrims-bounty': {
        name: "Pilgrim's Bounty",
        tag: 'event:pilgrims-bounty',
        achievementsKey: ['world-events', 'pilgrims-bounty'],
        vendorsKey: ['world-events', 'pilgrims-bounty'],
    },
    'pirates-day': {
        name: "Pirates' Day",
        tag: 'event:pirates-day',
        vendorsKey: ['world-events', 'pirates-day'],
    },
    'trial-of-style': {
        name: 'Trial of Style',
        tag: 'event:trial-of-style',
        vendorsKey: ['world-events', 'trial-of-style'],
    },
    'turbulent-timeways': {
        name: 'Turbulent Timeways',
        tag: 'event:turbulent-timeways',
        achievementsKey: ['turbulent-timeways-hidden'],
        vendorsKey: ['timewalking', 'turbulent-timeways'],
    },
    'winter-veil': {
        name: 'Winter Veil',
        tag: 'event:winter-veil',
        achievementsKey: ['world-events', 'winter-veil'],
        vendorsKey: ['world-events', 'winter-veil'],
    },

    // Timewalking
    'timewalking-classic': {
        name: 'Classic Timewalking',
        tag: 'event:timewalking-classic',
        vendorsKey: ['classic', 'timewalking'],
    },
    'timewalking-tbc': {
        name: 'TBC Timewalking',
        tag: 'event:timewalking-tbc',
        vendorsKey: ['burning-crusade', 'timewalking'],
    },
    'timewalking-wotlk': {
        name: 'WotLK Timewalking',
        tag: 'event:timewalking-wotlk',
        vendorsKey: ['wrath-of-the-lich-king', 'timewalking'],
    },
    'timewalking-cata': {
        name: 'Cata Timewalking',
        tag: 'event:timewalking-cata',
        vendorsKey: ['cataclysm', 'timewalking'],
    },
    'timewalking-mop': {
        name: 'MoP Timewalking',
        tag: 'event:timewalking-mop',
        vendorsKey: ['mists-of-pandaria', 'timewalking'],
    },
    'timewalking-wod': {
        name: 'WoD Timewalking',
        tag: 'event:timewalking-wod',
        vendorsKey: ['warlords-of-draenor', 'timewalking'],
    },
    'timewalking-legion': {
        name: 'Legion Timewalking',
        tag: 'event:timewalking-legion',
        vendorsKey: ['legion', 'timewalking'],
    },
    'timewalking-bfa': {
        name: 'BfA Timewalking',
        tag: 'event:timewalking-bfa',
        vendorsKey: ['battle-for-azeroth', 'timewalking'],
    },
    'timewalking-sl': {
        name: 'SL Timewalking',
        tag: 'event:timewalking-sl',
        vendorsKey: ['shadowlands', 'timewalking'],
    },
    'timewalking-df': {
        name: 'DF Timewalking',
        tag: 'event:timewalking-df',
        vendorsKey: ['dragonflight', 'timewalking'],
    },

    //
    'cup-northrend': {
        name: 'Northrend Cup',
        tag: 'event:skyriding-cup',
        achievementsKey: ['northrend-cup-hidden'],
        vendorsKey: ['world-events', 'skyriding-cups'],
    },
    'cup-outland': {
        name: 'Outland Cup',
        tag: 'event:skyriding-cup',
        achievementsKey: ['outland-cup-hidden'],
        vendorsKey: ['world-events', 'skyriding-cups'],
    },

    //
    anniversary: {
        name: 'Anniversary',
        tag: 'event:anniversary',
        achievementsKey: ['world-events', 'anniversary-celebration'],
        vendorsKey: ['world-events', 'anniversary'],
    },

    // SL Maw Assaults
    'maw-assault-kyrian': {
        name: 'Maw Assault: Kyrian',
        tag: 'event:maw-assault-kyrian',
        achievementsKey: ['maw-assault-kyrian-hidden'],
    },
    'maw-assault-necrolord': {
        name: 'Maw Assault: Necrolord',
        tag: 'event:maw-assault-necrolord',
        achievementsKey: ['maw-assault-necrolord-hidden'],
    },
    'maw-assault-night-fae': {
        name: 'Maw Assault: Night Fae',
        tag: 'event:maw-assault-night-fae',
        achievementsKey: ['maw-assault-night-fae-hidden'],
    },
    'maw-assault-venthyr': {
        name: 'Maw Assault: Venthyr',
        tag: 'event:maw-assault-venthyr',
        achievementsKey: ['maw-assault-venthyr-hidden'],
    },
};
