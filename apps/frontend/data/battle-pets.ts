export const petBreedMap: Record<number, string> = {
    0: '???',
    3: 'B/B',
    4: 'P/P',
    5: 'S/S',
    6: 'H/H',
    7: 'H/P',
    8: 'P/S',
    9: 'H/S',
    10: 'P/B',
    11: 'S/B',
    12: 'H/B',
    13: 'B/B',
    14: 'P/P',
    15: 'S/S',
    16: 'H/H',
    17: 'H/P',
    18: 'P/S',
    19: 'H/S',
    20: 'P/B',
    21: 'S/B',
    22: 'H/B',
};

export const achievementIdToDailyQuestIds: Record<number, number[]> = {
    // Eastern Kingdoms
    61040: [
        31693, // Julia Stevens
        31780, // Old MacDonald
        31781, // Lindsay
        31850, // Eric Davidson
        31852, // Steven Lisbane
        31851, // Bill Buckler
        31910, // David Kosse
        31911, // Deiza Plaguehorn
        31912, // Kortas Darkhammer
        31914, // Durin Darkhammer
        31913, // Everessa
        31916, // Lydia Accoste
    ],
    // Kalimdor
    61051: [
        31818, // Zunta
        31819, // Dagra the Fierce
        31854, // Analynn
        31862, // Zonya the Sadist
        31872, // Merda Stronghoof
        31871, // Traitor Gluk
        31908, // Elena Flutterfly
        31904, // Cassandra Kaboom
        31905, // Grazzle the Great
        31907, // Zoltan
        31906, // Kela Grimtotem
        31909, // Stone Cold Trixxy
    ],
    // Outland
    62460: [
        31922, // Nicki Tinytech
        31924, // Narrok
        31926, // Bloodknight Antari
        31925, // Morulu The Elder
        31923, // Ras'an
    ],
    // Northrend
    60956: [
        31931, // Beegle Blastfuse
        31933, // Okrut Dragonwaste
        31935, // Major Payne
        31932, // Nearly Headless Jacob
        31934, // Gutretch
    ],
    // Cataclysm
    62461: [
        31972, // Brok
        31973, // Bordin Steadyfist
        31974, // Goz Banefury
        31971, // Obalis
    ],
};

export const criteriaIdToWorldQuestId: Record<number, number> = {
    // Legion
    32465: 42442, // Amalia
    32466: 41895, // Aulier
    32470: 41687, // Odrogg
    32472: 41990, // Varenne
    32474: 41860, // Xorvasc
    32476: 40299, // Bodhi Sunwayver
    32477: 40280, // Bredda Tenderhide
    32478: 40279, // Durian Strongfruit
    32480: 40282, // Grixis Tinypop
    32483: 42159, // Nightwatcher Merayl
    32484: 40278, // Robert Craig
    32485: 40298, // Sir Galveston
    32489: 40277, // Tiffany Nelson
    32490: 41944, // Trapper Jarrun
    32492: 40337, // Master Tamer Flummox
};
