import { LookupType } from '@/enums/lookup-type';
import { RewardType } from '@/enums/reward-type';
import type { Icon } from '@/types/icons';

import { rewardTypeIcons } from './reward-type';

export const lookupTypeIcons: Record<number, Icon> = {
    [LookupType.Currency]: rewardTypeIcons[RewardType.Currency],
    [LookupType.Decor]: rewardTypeIcons[RewardType.Decor],
    [LookupType.Illusion]: rewardTypeIcons[RewardType.Illusion],
    [LookupType.Mount]: rewardTypeIcons[RewardType.Mount],
    [LookupType.Pet]: rewardTypeIcons[RewardType.Pet],
    [LookupType.Toy]: rewardTypeIcons[RewardType.Toy],
};
