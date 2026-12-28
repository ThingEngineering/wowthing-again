namespace Wowthing.Backend.Models.API.Data;

public class ApiDataQuest
{
    public int Id { get; set; }
    public Dictionary<string, string> Title { get; set; }

    [JsonPropertyName("is_daily")]
    public bool IsDaily { get; set; }

    [JsonPropertyName("is_weekly")]
    public bool IsWeekly { get; set; }

    public ApiObnoxiousObjectLocalized Area { get; set; }
    public ApiObnoxiousObjectLocalized Category { get; set; }
    public ApiObnoxiousObjectLocalized Type { get; set; }

    public ApiDataQuestRequirements Requirements { get; set; }
}

public class ApiDataQuestRequirements
{
    public ApiTypeNameLocalized Faction { get; set; }

    [JsonPropertyName("min_character_level")]
    public short MinCharacterLevel { get; set; }

    [JsonPropertyName("max_character_level")]
    public short MaxCharacterLevel { get; set; }
}
