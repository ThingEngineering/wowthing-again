import cloneDeep from 'lodash/cloneDeep';

import { DataQuest, DataQuests, type RawQuests } from './types';

export function processQuestsData(rawData: RawQuests) {
    console.time('processQuestsData');
    const ret = new DataQuests();

    ret.areaNames = cloneDeep(rawData.areaNames);
    ret.categoryNames = cloneDeep(rawData.categoryNames);

    for (const questArray of rawData.rawQuests) {
        const obj = new DataQuest(...questArray);
        ret.questById.set(obj.id, obj);

        if (obj.areaId > 0) {
            if (!ret.questIdsByAreaId.has(obj.areaId)) {
                ret.questIdsByAreaId.set(obj.areaId, []);
            }
            ret.questIdsByAreaId.get(obj.areaId).push(obj.id);
        }

        if (obj.categoryId > 0) {
            if (!ret.questIdsByCategoryId.has(obj.categoryId)) {
                ret.questIdsByCategoryId.set(obj.categoryId, []);
            }
            ret.questIdsByCategoryId.get(obj.categoryId).push(obj.id);
        }
    }

    console.timeEnd('processQuestsData');
    return ret;
}
