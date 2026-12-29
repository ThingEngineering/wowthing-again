using CsvHelper.Configuration.Attributes;

namespace Wowthing.Tool.Models.Journal;

// ReSharper disable InconsistentNaming
public class DumpAreaTable
{
    public int ID { get; set; }
    public int ContinentID { get; set; }
    public string ZoneName { get; set; }

    [Name("AreaName_lang")]
    public string AreaName { get; set; }
}
