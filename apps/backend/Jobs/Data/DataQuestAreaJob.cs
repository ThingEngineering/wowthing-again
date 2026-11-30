using System.Net.Http;
using Wowthing.Backend.Models.API;
using Wowthing.Backend.Models.API.Data;
using Wowthing.Lib.Enums;
using Wowthing.Lib.Models.Wow;
using Wowthing.Lib.Utilities;

namespace Wowthing.Backend.Jobs.Data;

public class DataQuestAreaJob : JobBase
{
    private const string ApiPath = "data/wow/quest/area/{0}";

    private int _areaId;

    public override void Setup(string[] data)
    {
        _areaId = int.Parse(data[0]);
        // QuestLog(_questId);
    }

    public override async Task Run(string[] data)
    {
        var uri = GenerateUri(
            WowRegion.US,
            ApiNamespace.Static,
            string.Format(ApiPath, _areaId),
            "en_US"
        );

        ApiDataQuestArea resultData;
        try
        {
            var result = await GetUriAsJsonAsync<ApiDataQuestArea>(uri, useLastModified: false);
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
                    AreaId = _areaId,
                });
            }
            else if (dbQuest.AreaId != _areaId)
            {
                dbQuest.AreaId = _areaId;
            }
        }

        await Context.SaveChangesAsync(CancellationToken);
    }
}
