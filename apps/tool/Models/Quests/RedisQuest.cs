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
        MinimumLevel = quest.MinimumLevel;
        MaximumLevel = quest.MaximumLevel;
        IsDaily = quest.IsDaily;
        IsWeekly = quest.IsWeekly;
    }

    public int Flags
    {
        get
        {
            int flags = 0;

            if (IsDaily)
            {
                flags |= 1;
            }

            if (IsWeekly)
            {
                flags |= 2;
            }

            return flags;
        }
    }
}
