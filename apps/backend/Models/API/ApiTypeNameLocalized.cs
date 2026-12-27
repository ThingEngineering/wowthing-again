namespace Wowthing.Backend.Models.API;

public class ApiTypeNameLocalized
{
    public string Type { get; set; }
    public Dictionary<string, string> Name { get; set; }

    public TEnum EnumParse<TEnum>()
        where TEnum : struct, Enum
    {
        return Enum.Parse<TEnum>(Type.Replace("_", ""), true);
    }
}
