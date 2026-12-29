using Wowthing.Lib.Models.Wow;
using Wowthing.Tool.Converters.Quests;

namespace Wowthing.Tool.Models.Quests;

[JsonConverter(typeof(RedisQuestConverter))]
public class RedisQuest : WowQuest
{
    public string Name { get; set; } = string.Empty;

    public RedisQuest(WowQuest quest) : base(quest.Id)
    {
        AreaId = quest.AreaId;
        CategoryId = quest.CategoryId;
        Flags = quest.Flags;
        MinimumLevel = quest.MinimumLevel;
        MaximumLevel = quest.MaximumLevel;
        TypeId = quest.TypeId;
        IsDaily = quest.IsDaily;
        IsWeekly = quest.IsWeekly;

        if (quest.IsDaily)
        {
            Flags |= WowQuestFlags.Daily;
        }
        else if (quest.IsWeekly)
        {
            Flags |= WowQuestFlags.Weekly;
        }
    }
}
