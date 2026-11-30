using Serilog.Context;
using Wowthing.Tool.Models.Quests;

namespace Wowthing.Tool.Tools;

public class QuestsTool
{
    private readonly JankTimer _timer = new();

    private static readonly StringType[] StringTypes =
    [
        StringType.WowQuestAreaName,
        StringType.WowQuestCategoryName,
        StringType.WowQuestName,
    ];

    public async Task Run(params string[] data)
    {
        using var foo = LogContext.PushProperty("Task", "Quests");

        await using var context = ToolContext.GetDbContext();
        var db = ToolContext.Redis.GetDatabase();

        ToolContext.Logger.Information("Loading data...");

        var quests = await context.WowQuest
            .OrderBy(wq => wq.Id)
            .Select(wq => new RedisQuest(wq))
            .ToArrayAsync();

        _timer.AddPoint("Load");

        var cacheData = new RedisQuests
        {
            RawQuests = quests,
        };
        string? cacheHash = null;

        foreach (var language in Enum.GetValues<Language>())
        {
            ToolContext.Logger.Information("Generating {Lang}...", language);

            var languageStrings = await context.LanguageString
                .Where(ls => ls.Language == language &&
                             StringTypes.Contains(ls.Type))
                .ToDictionaryAsync(ls => (ls.Type, ls.Id), ls => ls.String);

            cacheData.AreaNames = languageStrings
                .Where(kvp => kvp.Key.Type == StringType.WowQuestAreaName)
                .ToDictionary(kvp => kvp.Key.Id, kvp => kvp.Value);

            cacheData.CategoryNames = languageStrings
                .Where(kvp => kvp.Key.Type == StringType.WowQuestCategoryName)
                .ToDictionary(kvp => kvp.Key.Id, kvp => kvp.Value);

            foreach (var quest in cacheData.RawQuests)
            {
                quest.Name = languageStrings.GetValueOrDefault((StringType.WowQuestName, quest.Id), $"Quest #{quest.Id}");
            }

            string cacheJson = ToolContext.SerializeJson(cacheData);
            // This ends up being the MD5 of enUS, close enough
            cacheHash ??= cacheJson.Md5();

            await db.SetCacheDataAndHash($"quest-{language.ToString()}", cacheJson, cacheHash);
        }

        _timer.AddPoint("Generate");
    }
}
