import cloneDeep from 'lodash/cloneDeep';

import { Constants } from '@/data/constants';
import { currentTier, previousTier } from '@/data/gear';
import { ItemBonusType } from '@/enums/item-bonus-type';
import { StatType } from '@/enums/stat-type';
import { ItemDataItem, DataItemBonus, DataItemSet } from '@/types/data/item';
import { DataCurve, DataItemOffsetCurve, DataItemScalingConfig } from '@/types/data/item/curve';
import { getNumberKeyedEntries } from '@/utils/get-number-keyed-entries';
import { DataItems, type RawItems } from './types';

export function processItemsData(rawData: RawItems): DataItems {
    console.time('processItemsData');

    const data = new DataItems();

    data.appearanceMap = cloneDeep(rawData.appearanceMap);
    data.bonusIdToModifiedCrafting = cloneDeep(rawData.bonusIdToModifiedCrafting);
    data.completesQuest = cloneDeep(rawData.completesQuest);
    data.itemConversionEntries = cloneDeep(rawData.itemConversionEntries);
    data.itemRequiredSkills = cloneDeep(rawData.itemRequiredSkills || {});
    data.itemSquishEras = cloneDeep(rawData.itemSquishEras || {});
    data.limitCategories = cloneDeep(rawData.limitCategories);
    data.specOverrides = cloneDeep(rawData.specOverrides);
    data.teachesDecor = cloneDeep(rawData.teachesDecor);
    data.teachesSpell = cloneDeep(rawData.teachesSpell);
    data.teachesIllusion = cloneDeep(rawData.teachesIllusion);
    data.teachesTransmog = cloneDeep(rawData.teachesTransmog);

    console.time('rawItems');
    let itemId = 0;
    for (const itemArray of rawData.rawItems) {
        itemId += itemArray[0];
        const [classId, subclassId, inventoryType] =
            rawData.classIdSubclassIdInventoryTypes[itemArray[4]];
        const obj = new ItemDataItem(
            itemId,
            rawData.names[itemArray[1]],
            rawData.classMasks[itemArray[2]],
            rawData.raceMasks[itemArray[3]],
            classId,
            subclassId,
            inventoryType,
            ...itemArray
        );
        // data.items.get(obj.id) = obj;

        data.items.set(obj.id, obj);

        if (itemArray[13]?.length > 0) {
            for (let i = 0; i < itemArray[13].length; i += 2) {
                const appItems = (data.appearanceToItems[itemArray[13][i]] ||= []);
                appItems.push([itemId, itemArray[13][i + 1]]);
            }
        }

        if (obj.openable && obj.expansion === Constants.expansion) {
            data.openableItemIds.add(obj.id);
        }
    }
    console.timeEnd('rawItems');

    for (const [craftingQuality, itemIds] of getNumberKeyedEntries(rawData.craftingQualities)) {
        for (const itemId of itemIds) {
            data.items.get(itemId).craftingQuality = craftingQuality;
        }
    }

    for (const [anima, itemIds] of getNumberKeyedEntries(rawData.givesAnima)) {
        for (const itemId of itemIds) {
            data.givesAnima[itemId] = anima;
        }
    }

    for (const [limitCategory, itemIds] of getNumberKeyedEntries(rawData.limitCategoryItems)) {
        for (const itemId of itemIds) {
            data.items.get(itemId).limitCategory = limitCategory;
        }
    }

    data.oppositeFactionAppearance = {};
    for (let i = 0; i < rawData.oppositeFactionIds.length; i += 2) {
        const itemId1 = rawData.oppositeFactionIds[i];
        const itemId2 = rawData.oppositeFactionIds[i + 1];
        const item1 = data.items.get(itemId1);
        const item2 = data.items.get(itemId2);
        if (item1 && item2) {
            item1.oppositeFactionId = itemId2;
            item2.oppositeFactionId = itemId1;

            if (item1.appearances && item2.appearances) {
                for (const [key, appearance] of Object.entries(item1.appearances)) {
                    const otherAppearance = item2.appearances[parseInt(key)];
                    if (otherAppearance) {
                        for (const [a, b] of [
                            [appearance, otherAppearance],
                            [otherAppearance, appearance],
                        ]) {
                            const ofa = (data.oppositeFactionAppearance[a.appearanceId] ||= []);
                            if (ofa.indexOf(b.appearanceId) === -1) {
                                ofa.push(b.appearanceId);
                            }
                        }
                    }
                }
            }
        }
    }

    for (const curveArray of rawData.rawCurves) {
        const obj = new DataCurve(...curveArray);
        data.curveById.set(obj.id, obj);
    }

    for (const itemOffsetCurveArray of rawData.rawItemOffsetCurves) {
        const obj = new DataItemOffsetCurve(...itemOffsetCurveArray);
        data.itemOffsetCurveById.set(obj.id, obj);
    }

    for (const itemScalingConfigArray of rawData.rawItemScalingConfigs) {
        const obj = new DataItemScalingConfig(...itemScalingConfigArray);
        data.itemScalingConfigById.set(obj.id, obj);
    }

    for (const itemBonusArray of rawData.rawItemBonuses) {
        const obj = new DataItemBonus(...itemBonusArray);
        data.itemBonuses[obj.id] = obj;

        for (const bonus of obj.bonuses) {
            if (bonus[0] === ItemBonusType.AddSockets && bonus[2] === 7) {
                data.itemBonusSocket.add(obj.id);
            } else if (bonus[0] === ItemBonusType.IncreaseBonusStat) {
                if (bonus[1] === StatType.AvoidanceRating) {
                    data.itemBonusAvoidance.add(obj.id);
                } else if (bonus[1] === StatType.LifestealRating) {
                    data.itemBonusLeech.add(obj.id);
                } else if (bonus[1] === StatType.SpeedRating) {
                    data.itemBonusSpeed.add(obj.id);
                }
            } else if (
                bonus[0] === ItemBonusType.ItemBonusListGroupId &&
                Constants.seasonItemBonusListGroups.has(bonus[1])
            ) {
                data.itemBonusCurrentSeason.add(obj.id);
            } else if (bonus[0] === ItemBonusType.ItemConversionId) {
                data.itemConversionBonus[obj.id] = bonus[1];
            }
        }
    }

    for (const bonusGroups of Object.values(rawData.itemBonusListGroups)) {
        for (const [sharedStringId, itemBonuses] of Object.entries(bonusGroups)) {
            if (itemBonuses.length > 1) {
                for (let i = 0; i < itemBonuses.length; i++) {
                    const itemBonus = itemBonuses[i];
                    if (data.itemBonusToUpgrade[itemBonus]) {
                        console.log('ruh roh', itemBonus);
                    }
                    data.itemBonusToUpgrade[itemBonus] = [
                        parseInt(sharedStringId),
                        i + 1,
                        itemBonuses.length,
                    ];
                }
            }
        }
    }

    for (const itemSetArray of rawData.rawItemSets) {
        const obj = new DataItemSet(...itemSetArray);
        data.itemSets[obj.id] = obj;
    }

    for (const [itemIdString, transmogSetId] of Object.entries(rawData.teachesTransmog)) {
        (data.transmogSetToItems[transmogSetId] ||= []).push(parseInt(itemIdString));
    }

    data.currentTier = {};
    for (const itemSetId of currentTier) {
        const itemSet = data.itemSets[itemSetId];

        for (const itemId of itemSet.itemIds) {
            const item = data.items.get(itemId);
            data.currentTier[item.id] = item.inventoryType;
        }
    }

    data.previousTier = {};
    for (const itemSetId of previousTier) {
        const itemSet = data.itemSets[itemSetId];
        for (const itemId of itemSet.itemIds) {
            const item = data.items.get(itemId);
            data.previousTier[item.id] = item.inventoryType;
        }
    }

    console.timeEnd('processItemsData');

    return data;
}
