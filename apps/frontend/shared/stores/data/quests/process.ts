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
    }

    console.log(ret);

    console.timeEnd('processQuestsData');
    return ret;
}
