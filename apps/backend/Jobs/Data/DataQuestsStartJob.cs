using Wowthing.Lib.Enums;
using Wowthing.Lib.Jobs;
using Wowthing.Lib.Utilities;

namespace Wowthing.Backend.Jobs.Data;

public class DataQuestsStartJob : JobBase, IScheduledJob
{
    public static readonly ScheduledJob Schedule = new ScheduledJob
    {
        Type = JobType.DataQuestsStart,
        Priority = JobPriority.High,
        Interval = TimeSpan.FromMinutes(5),
        Version = 1,
    };

    public override async Task Run(string[] data)
    {
        var timer = new JankTimer();

        var oneMonthAgo = DateTime.UtcNow.AddMonths(-1);
        var questIds = await Context.Database
            .SqlQuery<int>($@"
WITH quest_ids AS (
    SELECT  wq.id
    FROM    wow_quest wq
    WHERE   wq.last_api_check < {oneMonthAgo}
    ORDER BY wq.id
    FOR UPDATE SKIP LOCKED
    LIMIT   1000
)
UPDATE  wow_quest
SET     last_api_check = CURRENT_TIMESTAMP
WHERE   id = ANY(SELECT id FROM quest_ids)
RETURNING id
")
            .ToArrayAsync(CancellationToken);

        timer.AddPoint("Query");

        if (questIds.Length > 0)
        {
            string regionId = ((int)WowRegion.US).ToString();
            var jobParams = questIds
                .Select(questId => new[] { regionId, questId.ToString() })
                .ToList();

            await JobRepository.AddJobsAsync(JobPriority.Bulk, JobType.DataQuest, jobParams);
        }

        timer.AddPoint("Queue", true);

        Logger.Information(timer.ToString());
    }
}
