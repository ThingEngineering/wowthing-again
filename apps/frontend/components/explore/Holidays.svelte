<script lang="ts">
    import sortBy from 'lodash/sortBy';
    import { DateTime } from 'luxon';

    import { Region } from '@/enums/region';
    import { browserState } from '@/shared/state/browser.svelte';
    import {
        activeHolidays,
        changeToRegion,
        type ActiveHoliday,
    } from '@/user-home/state/activeHolidays.svelte';
    import { enumValues } from '@/utils/enum-values';
    import { getNumberKeyedEntries } from '@/utils/get-number-keyed-entries';

    import TextInput from '@/shared/components/forms/TextInput.svelte';
    import { timeState } from '@/shared/state/time.svelte';

    console.log(DateTime.DATETIME_FULL);

    const regions = sortBy(enumValues(Region));

    let holidays = $derived.by(() => {
        const ret: [holidayId: number, regions: ActiveHoliday[]][] = [];

        const byId: Record<number, Record<number, ActiveHoliday>> = {};

        for (const region of regions) {
            const regionHolidays = activeHolidays.allRegions[region] || {};
            for (const regionHoliday of Object.values(regionHolidays)) {
                if (
                    regionHoliday.holiday &&
                    regionHoliday.holiday.name
                        .toLocaleLowerCase()
                        .includes(browserState.current.everything.holidayName.toLocaleLowerCase())
                ) {
                    const foo = (byId[regionHoliday.holiday.id] ||= {});
                    foo[region] = regionHoliday;
                }
            }
        }

        for (const [holidayId, regionHolidays] of getNumberKeyedEntries(byId)) {
            ret.push([holidayId, regions.map((region) => regionHolidays[region])]);
        }

        console.log(ret);

        return ret;
    });
</script>

<style lang="scss">
    .holidays {
        display: flex;
        flex-direction: column;
        gap: 1rem;
    }
    .flex-wrapper {
        align-items: flex-start;
        gap: 1rem;
        justify-content: flex-start;
    }
    .data {
        display: grid;
        grid-template-columns: 8rem 8rem;
    }
    .region {
        width: 12rem;
    }
    .name {
        background: var(--color-active-background);
        grid-column: span 2;
    }
    .time {
        border-top: 1px solid var(--border-color);
        text-align: center;
    }
    .active {
        background: var(--color-active-background);
    }
</style>

{#snippet dataValue(name: string, value: unknown)}
    <div class="b-t">{name}</div>
    <div class="b-t">{value}</div>
{/snippet}

{#snippet dateTime(dateTime: DateTime)}
    {dateTime.toISODate()}
    {dateTime.toISOTime({
        suppressMilliseconds: true,
        suppressSeconds: true,
    })}
{/snippet}

<div class="wrapper-column">
    <div class="options-container">
        <span>Filters:</span>

        <TextInput
            name="name"
            placeholder="Name"
            bind:value={browserState.current.everything.holidayName}
        />

        <TextInput
            name="description"
            placeholder="Description"
            bind:value={browserState.current.everything.holidayDescription}
        />
    </div>

    <div class="holidays">
        {#each holidays as [holidayId, holidayRegions] (holidayId)}
            {const holiday = $derived(holidayRegions.find((h) => !!h).holiday)}
            <div class="flex-wrapper">
                <div class="data">
                    <div class="name">[{holiday.id}] {holiday.name}</div>
                    {@render dataValue('DescriptionId', holiday.descriptionId)}
                    {@render dataValue('Flags', holiday.flags)}
                    {@render dataValue('FilterType', holiday.filterType)}
                    {@render dataValue('Looping', holiday.looping)}
                    {@render dataValue('Durations', JSON.stringify(holiday.durations))}
                </div>
                {#each regions as region, regionIndex (region)}
                    {const regionHoliday = $derived(holidayRegions[regionIndex])}
                    <div class="region">
                        <div class="name">{Region[region]}</div>
                        {#if regionHoliday}
                            <div class="time">
                                {@render dateTime(regionHoliday.startDate)}
                            </div>
                            <div class="time" style="margin-bottom: 1rem">
                                {@render dateTime(regionHoliday.endDate)}
                            </div>

                            {#each regionHoliday.holiday.startDates as startDate, startDateIndex (startDate)}
                                {const modifiedStartDate = $derived(
                                    changeToRegion(region, startDate)
                                )}
                                <div
                                    class={[
                                        'time',
                                        { active: startDateIndex === regionHoliday.startDateIndex },
                                    ]}
                                >
                                    {@render dateTime(modifiedStartDate)}
                                    <!-- {changeToRegion(region, startDate).toISO()} -->
                                </div>
                            {/each}
                        {/if}
                    </div>
                {/each}
            </div>
        {/each}
    </div>
</div>
