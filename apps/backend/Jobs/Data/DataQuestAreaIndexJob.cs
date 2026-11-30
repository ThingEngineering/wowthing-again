using System.Net.Http;
using Wowthing.Backend.Data;
using Wowthing.Backend.Models.API;
using Wowthing.Backend.Models.API.Data;
using Wowthing.Lib.Enums;
using Wowthing.Lib.Jobs;
using Wowthing.Lib.Models;

namespace Wowthing.Backend.Jobs.Data;

public class DataQuestAreaIndexJob : JobBase, IScheduledJob
{
    private const string ApiPath = "data/wow/quest/area/index";

    public static readonly ScheduledJob Schedule = new ScheduledJob
    {
        Type = JobType.DataQuestAreaIndex,
        Priority = JobPriority.High,
        Interval = TimeSpan.FromHours(24),
        Version = 1,
    };

    public override async Task Run(string[] data)
    {
        var uri = GenerateUri(WowRegion.US, ApiNamespace.Static, ApiPath, skipLocale: true);

        ApiDataQuestAreaIndex resultData;
        try
        {
            var result = await GetUriAsJsonAsync<ApiDataQuestAreaIndex>(uri, useLastModified: false);
            resultData = result.Data;
        }
        catch (HttpRequestException e)
        {
            Logger.Error("HTTP {error}", e.Message);
            return;
        }

        var languageMap = await Context.LanguageString
            .Where(ls => ls.Type == StringType.WowQuestCategoryName)
            .ToDictionaryAsync(ls => (ls.Language, ls.Id));

        var jobParams = new List<string[]>(resultData.Areas.Count);
        foreach (var area in resultData.Areas)
        {
            foreach ((string locale, string localizedName) in area.Name)
            {
                if (!LocaleData.LocaleToLanguage.TryGetValue(locale, out var language))
                {
                    if (locale != "en_GB")
                    {
                        Logger.Warning("Unknown locale {Locale}", locale);
                    }
                    continue;
                }

                if (!languageMap.TryGetValue((language, area.Id), out var languageString))
                {
                    languageString = new LanguageString
                    {
                        Language = language,
                        Type = StringType.WowQuestAreaName,
                        Id = area.Id,
                    };
                    Context.LanguageString.Add(languageString);
                }

                if (languageString.String != localizedName)
                {
                    languageString.String = localizedName;
                }

                jobParams.Add([area.Id.ToString()]);
            }

            await JobRepository.AddJobsAsync(JobPriority.Low, JobType.DataQuestArea, jobParams);

            await Context.SaveChangesAsync(CancellationToken);
        }
    }
}
