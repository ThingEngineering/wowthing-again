import type { DurationLike } from 'luxon';

import { Holiday } from '@/enums/holiday';
import { getNumberKeyedEntries } from '@/utils/get-number-keyed-entries';

export const holidayMinimumLevel: Record<number, number> = {
    // Timewalking: TBC
    559: 30,
    622: 30,
    623: 30,
    624: 30,
    // Timewalking: WotLK
    562: 30,
    616: 30,
    617: 30,
    618: 30,
    // Timewalking: Cata
    587: 35,
    628: 35,
    629: 35,
    630: 35,
    // Timewalking: MoP
    643: 35,
    652: 35,
    654: 35,
    656: 35,
    // Timewalking: WoD
    1056: 40,
    1063: 40,
    1065: 40,
    1068: 40,
    // Timewalking: Legion
    1263: 45,
    1265: 45,
    1267: 45,
    1269: 45,
    1271: 45,
    1273: 45,
    1275: 45,
    1277: 45,
};

// Holiday enum => [[StaticDataHoliday.nameIds], [StaticDataHoliday.descriptionIds]?]
const timewalkingNameIds = [237, 239];
export const holidayIds: Record<
    number,
    [holidayNameIds: number[], holidayDescriptionIds?: number[]]
> = {
    [Holiday.Anniversary]: [[], [188]],
    [Holiday.Brewfest]: [[7]],
    [Holiday.ChildrensWeek]: [[13]],
    [Holiday.DarkmoonFaire]: [[1]],
    [Holiday.DarkspearDash]: [[458]],
    [Holiday.DayOfTheDead]: [[81]],
    [Holiday.FreeTshirtDay]: [[393]],
    [Holiday.GreatGnomereganRun]: [[266]],
    [Holiday.HallowsEnd]: [[16]],
    [Holiday.LoveIsInTheAir]: [[9]],
    [Holiday.LunarFestival]: [[18]],
    [Holiday.MidsummerFireFestival]: [[11]],
    [Holiday.Noblegarden]: [[15]],
    [Holiday.PilgrimsBounty]: [[101]],
    [Holiday.PiratesDay]: [[21]],
    [Holiday.TrialOfStyle]: [[258]],
    [Holiday.TurbulentTimeways]: [[430]],
    [Holiday.WinterVeil]: [[14]],

    [Holiday.BonusArenaSkirmish]: [[238]],
    [Holiday.BonusBattleground]: [[236]],
    [Holiday.BonusDelve]: [[442]],
    [Holiday.BonusDungeon]: [[459]], // changes each expansion
    [Holiday.BonusPetBattle]: [[234]],
    [Holiday.BonusWorldQuest]: [[244]],

    [Holiday.TimewalkingClassic]: [timewalkingNameIds, [465]],
    [Holiday.TimewalkingTbc]: [timewalkingNameIds, [222]],
    [Holiday.TimewalkingWotlk]: [timewalkingNameIds, [220]],
    [Holiday.TimewalkingCata]: [timewalkingNameIds, [224]],
    [Holiday.TimewalkingMop]: [timewalkingNameIds, [237]],
    [Holiday.TimewalkingWod]: [timewalkingNameIds, [382]],
    [Holiday.TimewalkingLegion]: [timewalkingNameIds, [417]],
    [Holiday.TimewalkingBfa]: [timewalkingNameIds, [483]],
    [Holiday.TimewalkingSl]: [timewalkingNameIds, [492]],
    [Holiday.TimewalkingDf]: [timewalkingNameIds, [493]],

    [Holiday.BrawlArathiBlizzard]: [[262]],
    [Holiday.BrawlClassicAshran]: [[398]],
    [Holiday.BrawlCompStomp]: [[395]],
    [Holiday.BrawlCookingImpossible]: [[391]],
    [Holiday.BrawlDeepSix]: [[267]],
    [Holiday.BrawlDeepwindDunk]: [[263]],
    [Holiday.BrawlGravityLapse]: [[255]],
    [Holiday.BrawlPackedHouse]: [[265]],
    [Holiday.BrawlShadoPanShowdown]: [[268]],
    [Holiday.BrawlSouthshoreVsTarrenMill]: [[256]],
    [Holiday.BrawlTempleOfHotmogu]: [[400]],
    [Holiday.BrawlWarsongScramble]: [[257]],

    [Holiday.CupEasternKingdoms]: [[427]], // Classic
    [Holiday.CupKalimdor]: [[424]], // Classic
    [Holiday.CupOutland]: [[428]], // TBC
    [Holiday.CupNorthrend]: [[431]], // WotLK
    [Holiday.CupPandaria]: [[432]], // MoP
    [Holiday.CupBrokenIsles]: [[433]], // Legion
};

export type FancyHoliday = {
    everything?: string;
    holiday: Holiday;
    shortName: string;
};
export const fancyHolidays: FancyHoliday[] = [
    {
        holiday: Holiday.Brewfest,
        shortName: '🍻',
        everything: 'brewfest',
    },
    {
        holiday: Holiday.ChildrensWeek,
        shortName: '👶',
        everything: 'childrens-week',
    },
    {
        holiday: Holiday.DarkmoonFaire,
        shortName: '🎡',
        everything: 'darkmoon-faire',
    },
    {
        holiday: Holiday.DarkspearDash,
        shortName: '🧌',
        everything: 'darkspear-dash',
    },
    {
        holiday: Holiday.DayOfTheDead,
        shortName: '💀',
        everything: 'day-of-the-dead',
    },
    {
        holiday: Holiday.FreeTshirtDay,
        shortName: '👕',
        everything: 'free-tshirt-day',
    },
    {
        holiday: Holiday.GreatGnomereganRun,
        shortName: '🧙‍♂️',
        everything: 'great-gnomeregan-run',
    },
    {
        holiday: Holiday.HallowsEnd,
        shortName: '🎃',
        everything: 'hallows-end',
    },
    {
        holiday: Holiday.LoveIsInTheAir,
        shortName: '💘',
        everything: 'love-is-in-the-air',
    },
    {
        holiday: Holiday.LunarFestival,
        shortName: '🌛',
        everything: 'lunar-festival',
    },
    {
        holiday: Holiday.MidsummerFireFestival,
        shortName: '🌞',
        everything: 'midsummer-fire-festival',
    },
    {
        holiday: Holiday.Noblegarden,
        shortName: '🐰',
        everything: 'noblegarden',
    },
    {
        holiday: Holiday.PilgrimsBounty,
        shortName: '🦃',
        everything: 'pilgrims-bounty',
    },
    {
        holiday: Holiday.PiratesDay,
        shortName: '🏴‍☠️',
        everything: 'pirates-day',
    },
    {
        holiday: Holiday.TrialOfStyle,
        shortName: 'Trial of Style',
        everything: 'trial-of-style',
    },
    {
        holiday: Holiday.TurbulentTimeways,
        shortName: 'Turb',
        everything: 'turbulent-timeways',
    },
    {
        holiday: Holiday.WinterVeil,
        shortName: '🎅',
        everything: 'winter-veil',
    },

    // Timewalking
    {
        holiday: Holiday.TimewalkingClassic,
        shortName: '⏳Classic',
        everything: 'timewalking-classic',
    },
    {
        holiday: Holiday.TimewalkingTbc,
        shortName: '⏳TBC',
        everything: 'timewalking-tbc',
    },
    {
        holiday: Holiday.TimewalkingWotlk,
        shortName: '⏳WotLK',
        everything: 'timewalking-wotlk',
    },
    {
        holiday: Holiday.TimewalkingCata,
        shortName: '⏳Cata',
        everything: 'timewalking-cata',
    },
    {
        holiday: Holiday.TimewalkingMop,
        shortName: '⏳MoP',
        everything: 'timewalking-mop',
    },
    {
        holiday: Holiday.TimewalkingWod,
        shortName: '⏳WoD',
        everything: 'timewalking-wod',
    },
    {
        holiday: Holiday.TimewalkingLegion,
        shortName: '⏳Legion',
        everything: 'timewalking-legion',
    },
    {
        holiday: Holiday.TimewalkingBfa,
        shortName: '⏳BfA',
        everything: 'timewalking-bfa',
    },
    {
        holiday: Holiday.TimewalkingSl,
        shortName: '⏳SL',
        everything: 'timewalking-sl',
    },
    {
        holiday: Holiday.TimewalkingDf,
        shortName: '⏳DF',
        everything: 'timewalking-df',
    },

    // Flying Cups
    {
        holiday: Holiday.CupEasternKingdoms, // Classic
        shortName: 'Eastern Kingdoms 🛩️',
        everything: 'cup-eastern-kingdoms',
    },
    {
        holiday: Holiday.CupKalimdor, // Classic
        shortName: 'Kalimdor 🛩️',
        everything: 'cup-kalimdor',
    },
    {
        holiday: Holiday.CupOutland, // TBC
        shortName: 'Outland 🛩️',
        everything: 'cup-outland',
    },
    {
        holiday: Holiday.CupNorthrend, // WotLK
        shortName: 'Northrend 🛩️',
        everything: 'cup-northrend',
    },
    {
        holiday: Holiday.CupPandaria, // MoP
        shortName: 'Pandaria 🛩️',
        everything: 'cup-pandaria',
    },
    {
        holiday: Holiday.CupBrokenIsles, // Legion
        shortName: 'Broken Isles 🛩️',
        everything: 'cup-broken-isles',
    },

    //
    {
        holiday: Holiday.Anniversary,
        shortName: 'Anni',
        everything: 'anniversary',
    },

    // SL Maw Assaults
    {
        holiday: Holiday.SlAssaultKyrian,
        shortName: ':covenant-kyrian: Maw',
        everything: 'maw-assault-kyrian',
    },
    {
        holiday: Holiday.SlAssaultNecrolord,
        shortName: ':covenant-necrolord: Maw',
        everything: 'maw-assault-necrolord',
    },
    {
        holiday: Holiday.SlAssaultNightFae,
        shortName: ':covenant-night-fae: Maw',
        everything: 'maw-assault-night-fae',
    },
    {
        holiday: Holiday.SlAssaultVenthyr,
        shortName: ':covenant-venthyr: Maw',
        everything: 'maw-assault-venthyr',
    },
];

export const callingQuestToHoliday: Record<number, Holiday> = {
    60458: Holiday.SlCallingAnimaSalvage,
    60415: Holiday.SlCallingRareResources,
    60454: Holiday.SlCallingStormTheMaw,
    60391: Holiday.SlCallingAidingArdenweald,
    60392: Holiday.SlCallingAidingBastion,
    60395: Holiday.SlCallingAidingMaldraxxus,
    60400: Holiday.SlCallingAidingRevendreth,
    60424: Holiday.SlCallingCallArdenweald,
    60426: Holiday.SlCallingCallBastion,
    60430: Holiday.SlCallingCallMaldraxxus,
    60434: Holiday.SlCallingCallRevendreth,
    60439: Holiday.SlCallingChallengesArdenweald,
    60442: Holiday.SlCallingChallengesBastion,
    60447: Holiday.SlCallingChallengesMaldraxxus,
    60450: Holiday.SlCallingChallengesRevendreth,
    60403: Holiday.SlCallingTrainingArdenweald,
    60405: Holiday.SlCallingTrainingBastion,
    60407: Holiday.SlCallingTrainingMaldraxxus,
    60412: Holiday.SlCallingTrainingRevendreth,
};
export const holidayToCallingQuest = Object.fromEntries(
    getNumberKeyedEntries(callingQuestToHoliday).map(([questId, holiday]) => [holiday, questId])
);

export const worldQuestToHoliday: Record<number, [holiday: Holiday, minusTime: DurationLike]> = {
    63543: [Holiday.SlAssaultNecrolord, { days: 3, hours: 12 }],
    63822: [Holiday.SlAssaultVenthyr, { days: 3, hours: 12 }],
    63823: [Holiday.SlAssaultNightFae, { days: 3, hours: 12 }],
    63824: [Holiday.SlAssaultKyrian, { days: 3, hours: 12 }],
};
