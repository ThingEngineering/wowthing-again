namespace Wowthing.Backend.Models.API.Data;

public class ApiDataQuestCategory
{
    public int Id { get; set; }
    public string Category { get; set; }
    public List<ApiObnoxiousObject> Quests { get; set; }
}
