using System.Net.Http;
using Wowthing.Backend.Models.API;
using Wowthing.Backend.Models.API.Data;
using Wowthing.Lib.Enums;
using Wowthing.Lib.Models.Wow;
using Wowthing.Lib.Utilities;

namespace Wowthing.Backend.Jobs.Data;

public class DataQuestCategoryJob : JobBase
{
    private const string ApiPath = "data/wow/quest/category/{0}";

    private int _categoryId;

    public override void Setup(string[] data)
    {
        _categoryId = int.Parse(data[0]);
        // QuestLog(_questId);
    }

    public override async Task Run(string[] data)
    {
        var uri = GenerateUri(
            WowRegion.US,
            ApiNamespace.Static,
            string.Format(ApiPath, _categoryId),
            "en_US"
        );

        ApiDataQuestCategory resultData;
        try
        {
            var result = await GetUriAsJsonAsync<ApiDataQuestCategory>(uri, useLastModified: false);
            resultData = result.Data;
        }
        catch (HttpRequestException e)
        {
            Logger.Error("HTTP {error}", e.Message);
            return;
        }

        int[] questIds = resultData.Quests.EmptyIfNull()
            .Select(quest => quest.Id)
            .ToArray();

        var questMap = await Context.WowQuest
            .Where(wq => questIds.Contains(wq.Id))
            .ToDictionaryAsync(wq => wq.Id);

        foreach (int questId in questIds)
        {
            if (!questMap.TryGetValue(questId, out var dbQuest))
            {
                Context.WowQuest.Add(new WowQuest(questId)
                {
                    CategoryId = _categoryId,
                });
            }
            else if (dbQuest.CategoryId != _categoryId)
            {
                dbQuest.CategoryId = _categoryId;
            }
        }

        await Context.SaveChangesAsync(CancellationToken);
    }
}
