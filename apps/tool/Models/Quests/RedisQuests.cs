namespace Wowthing.Tool.Models.Quests;

public class RedisQuests
{
    public Dictionary<int, string> AreaNames { get; set; }
    public Dictionary<int, string> CategoryNames { get; set; }
    public RedisQuest[] RawQuests { get; set; }
}
