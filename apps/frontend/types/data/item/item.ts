import { ItemFlags } from '@/enums/item-flags';
import type { BindType } from '@/enums/bind-type';
import type { InventoryType } from '@/enums/inventory-type';
import type { ItemQuality } from '@/enums/item-quality';
import type { PrimaryStat } from '@/enums/primary-stat';

export class ItemDataItem {
    public craftingQuality?: number;
    public limitCategory?: number;
    public oppositeFactionId?: number;

    constructor(
        public id: number,
        public name: string,
        public classMask: number,
        public raceMask: number,
        public classId: number,
        public subclassId: number,
        public inventoryType: InventoryType,
        idDiff: number,
        nameIndex: number,
        classMaskIndex: number,
        raceMaskIndex: number,
        classIdSubclassIdInventoryType: number,
        // public stackable: number,
        public quality: ItemQuality,
        public primaryStat: PrimaryStat,
        public flags: number,
        public expansion: number,
        public itemLevel: number,
        // public requiredLevel: number,
        public bindType: BindType,
        public unique: number,
        public socketTypes: number[],
        private appearanceArrays?: number[]
    ) {}

    get imageName(): string {
        return `item/${this.id}`;
    }

    private _appearances: Record<number, ItemDataItemAppearance>;
    get appearances(): Record<number, ItemDataItemAppearance> {
        if (this._appearances === undefined) {
            this._appearances = {};
            if (this.appearanceArrays?.length > 0) {
                for (let i = 0; i < this.appearanceArrays.length; i += 2) {
                    const appearance = new ItemDataItemAppearance(
                        this.appearanceArrays[i],
                        this.appearanceArrays[i + 1]
                    );
                    this._appearances[appearance.modifier] = appearance;
                }
                this.appearanceArrays = null;
            }
        }
        return this._appearances;
    }

    get boundToAccount(): boolean {
        return (this.flags & ItemFlags.BoundToAccount) > 0;
    }
    get cosmetic(): boolean {
        return (this.flags & ItemFlags.Cosmetic) > 0;
    }
    get allianceOnly(): boolean {
        return (this.flags & ItemFlags.AllianceOnly) > 0;
    }
    get hordeOnly(): boolean {
        return (this.flags & ItemFlags.HordeOnly) > 0;
    }
    get openable(): boolean {
        return (this.flags & ItemFlags.Openable) > 0;
    }
    get difficultyLookingForRaid(): boolean {
        return (this.flags & ItemFlags.LookingForRaidDifficulty) > 0;
    }
    get difficultyHeroic(): boolean {
        return (this.flags & ItemFlags.HeroicDifficulty) > 0;
    }
    get difficultyMythic(): boolean {
        return (this.flags & ItemFlags.MythicDifficulty) > 0;
    }
    get equippable(): boolean {
        return this.classId === 2 || this.classId === 4;
    }
    get key(): string {
        return this.id.toString();
    }
}
// Can't use the auto type as we use array indexes for name/classMask/raceMask
// export type ItemDataItemArray = ConstructorParameters<typeof ItemDataItem>
export type ItemDataItemArray = [
    id: number,
    name: number,
    classMask: number,
    raceMask: number,
    classIdSubclassIdInventoryType: number,
    // stackable: number,
    quality: ItemQuality,
    primaryStat: PrimaryStat,
    flags: number,
    expansion: number,
    itemLevel: number,
    // requiredLevel: number,
    bindType: BindType,
    unique: number,
    socketTypes: number[],
    appearances?: number[],
];

export class ItemDataItemAppearance {
    constructor(
        public appearanceId: number,
        public modifier: number
    ) {}
}
export type ItemDataItemAppearanceArray = ConstructorParameters<typeof ItemDataItemAppearance>;
