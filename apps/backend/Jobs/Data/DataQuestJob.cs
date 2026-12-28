using System.Net.Http;
using Wowthing.Backend.Data;
using Wowthing.Backend.Models.API;
using Wowthing.Backend.Models.API.Data;
using Wowthing.Lib.Enums;
using Wowthing.Lib.Models;
using Wowthing.Lib.Utilities;

namespace Wowthing.Backend.Jobs.Data;

public class DataQuestJob : JobBase
{
    private int _questId;
    private WowRegion _region;

    private const string ApiPath = "data/wow/quest/{0}";

    public override void Setup(string[] data)
    {
        _region = (WowRegion)int.Parse(data[0]);
        _questId = int.Parse(data[1]);
        QuestLog(_questId);
    }

    public override async Task Run(string[] data)
    {
        var dbQuest = await Context.WowQuest.FindAsync(_questId);
        if (dbQuest == null)
        {
            Logger.Error("WowQuest missing?? {id}", _questId);
            return;
        }

        // Fetch API data
        var uri = GenerateUri(
            WowRegion.US,
            ApiNamespace.Static,
            string.Format(ApiPath, _questId),
            skipLocale: true
        );

        ApiDataQuest resultData;
        try
        {
            var result = await GetUriAsJsonAsync<ApiDataQuest>(uri, useLastModified: false, timer: new JankTimer());
            resultData = result.Data;
        }
        catch (HttpRequestException e)
        {
            Logger.Error("HTTP {error}", e.Message);
            return;
        }

        var languageMap = await Context.LanguageString
            .Where(ls => ls.Type == StringType.WowQuestName &&
                         ls.Id == _questId)
            .ToDictionaryAsync(ls => ls.Language);

        foreach ((string locale, string localizedTitle) in resultData.Title)
        {
            if (!LocaleData.LocaleToLanguage.TryGetValue(locale, out var language))
            {
                if (locale != "en_GB")
                {
                    Logger.Warning("Unknown locale {Locale}", locale);
                }
                continue;
            }

            if (!languageMap.TryGetValue(language, out var languageString))
            {
                languageString = new LanguageString
                {
                    Language = language,
                    Type = StringType.WowQuestName,
                    Id = _questId,
                };
                Context.Add(languageString);
            }

            if (languageString.String != localizedTitle)
            {
                languageString.String = localizedTitle;
            }

            dbQuest.IsDaily = resultData.IsDaily;
            dbQuest.IsWeekly = resultData.IsWeekly;

            dbQuest.AreaId = resultData.Area?.Id ?? 0;
            dbQuest.CategoryId = resultData.Category?.Id ?? 0;
            dbQuest.TypeId = (short)(resultData.Type?.Id ?? 0);
            dbQuest.MinimumLevel = resultData.Requirements?.MinCharacterLevel ?? 0;
            dbQuest.MaximumLevel = resultData.Requirements?.MaxCharacterLevel ?? 0;

            dbQuest.Flags = 0;

            if (resultData.IsDaily)
            {
                dbQuest.Flags |= WowQuestFlags.Daily;
            }
            else if (resultData.IsWeekly)
            {
                dbQuest.Flags |= WowQuestFlags.Weekly;
            }

            if (resultData.Requirements?.Faction?.Type == "ALLIANCE")
            {
                dbQuest.Flags |= WowQuestFlags.AllianceOnly;
            }
            else if (resultData.Requirements?.Faction?.Type == "HORDE")
            {
                dbQuest.Flags |= WowQuestFlags.HordeOnly;
            }

            await Context.SaveChangesAsync(CancellationToken);
        }
    }
}
