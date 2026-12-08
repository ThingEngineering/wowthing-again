import { DateTime } from 'luxon';

export class StaticDataHoliday {
    public startDates: DateTime[];

    constructor(
        public id: number,
        public nameId: number,
        public descriptionId: number,
        public name: string,
        public filterType: number,
        public flags: number,
        public looping: number,
        public priority: number,
        public regionMask: number,
        public durations: number[],
        startDates: number[]
    ) {
        // the timestamps are UTC and need to be re-interpreted as Blizzard Time™️
        this.startDates = startDates.map((unixTime) =>
            DateTime.fromSeconds(unixTime, { zone: 'utc' }).setZone('UTC-7')
        );
    }
}
export type StaticDataHolidayArray = ConstructorParameters<typeof StaticDataHoliday>;
