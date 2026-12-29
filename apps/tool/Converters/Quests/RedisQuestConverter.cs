using Wowthing.Tool.Models.Quests;

namespace Wowthing.Tool.Converters.Quests;

public class RedisQuestConverter : JsonConverter<RedisQuest>
{
    public override RedisQuest? Read(ref Utf8JsonReader reader, Type typeToConvert, JsonSerializerOptions options)
    {
        throw new NotImplementedException();
    }

    public override void Write(Utf8JsonWriter writer, RedisQuest quest, JsonSerializerOptions options)
    {
        writer.WriteStartArray();
        writer.WriteNumberValue(quest.Id);
        writer.WriteNumberValue((short)quest.Flags);
        writer.WriteNumberValue(quest.AreaId);
        writer.WriteNumberValue(quest.CategoryId);
        writer.WriteNumberValue(quest.TypeId);
        writer.WriteNumberValue(quest.MinimumLevel);
        writer.WriteNumberValue(quest.MaximumLevel);
        writer.WriteStringValue(quest.Name);
        writer.WriteEndArray();
    }
}
