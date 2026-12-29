using Wowthing.Lib.Jobs;
using Wowthing.Lib.Utilities;

namespace Wowthing.Backend.Jobs.Maintenance;

public class MaintenanceBackfillUserCacheJob : JobBase, IScheduledJob
{
    public static readonly ScheduledJob Schedule = new ScheduledJob
    {
        Type = JobType.MaintenanceBackfillUserCache,
        Priority = JobPriority.High,
        Interval = TimeSpan.FromMinutes(5),
        Version = 1,
    };

    public override async Task Run(string[] data)
    {
        var timer = new JankTimer();

        var userCaches = await Context.UserCache
            .AsNoTracking()
            .Where(uc => uc.CompletedQuests == 0
                         || uc.AppearanceIds == null
                         || uc.AppearanceSources == null
                         || uc.IllusionIds == null
                         || uc.MountIds == null
                         || uc.ToyIds == null)
            .OrderBy(uc => uc.UserId)
            .Take(50)
            .Select(uc => new
            {
                uc.UserId,
                NeedsQuests = uc.CompletedQuests == 0,
                NeedsTransmog = uc.AppearanceIds == null || uc.AppearanceSources == null || uc.IllusionIds == null,
                NeedsMounts = uc.MountIds == null,
                NeedsToys = uc.ToyIds == null,
            })
            .ToArrayAsync();

        long[] toyUserIds = userCaches
            .Where(uc => uc.NeedsToys)
            .Select(uc => uc.UserId)
            .ToArray();

        var toyUserCacheMap = toyUserIds.Length > 0
            ? await Context.UserCache
                .Where(uc => toyUserIds.Contains(uc.UserId))
                .ToDictionaryAsync(uc => uc.UserId)
            : null;

        timer.AddPoint("Query");

        foreach (var userCache in userCaches)
        {
            string userIdString = userCache.UserId.ToString();

            if (userCache.NeedsQuests)
            {
                await JobRepository.AddJobAsync(JobPriority.Low, JobType.UserCacheQuests, userIdString);
            }

            if (userCache.NeedsTransmog)
            {
                await JobRepository.AddJobAsync(JobPriority.Low, JobType.UserCacheTransmog, userIdString);
            }

            if (userCache.NeedsMounts)
            {
                await JobRepository.AddJobAsync(JobPriority.Low, JobType.UserCacheMounts, userIdString);
            }

            if (userCache.NeedsToys)
            {
                await CacheService.CreateOrUpdateToyCacheAsync(
                    Context,
                    timer,
                    userCache.UserId,
                    null,
                    toyUserCacheMap?.GetValueOrDefault(userCache.UserId)
                );
            }
        }

        timer.AddPoint("Jobs", true);
        Logger.Information("{timer}", timer.ToString());
    }
}
