namespace Wowthing.Backend.Models.API.Data;

public class ApiDataQuestArea
{
    public int Id { get; set; }
    public string Area { get; set; }
    public List<ApiObnoxiousObject> Quests { get; set; }
}
