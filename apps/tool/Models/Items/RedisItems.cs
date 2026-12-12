using Wowthing.Lib.Models.Wow;
using Wowthing.Tool.Models.Curves;
using Wowthing.Tool.Models.Professions;

namespace Wowthing.Tool.Models.Items;

public class RedisItems
{
    public short[][] ClassIdSubclassIdInventoryTypes { get; set; }
    public int[] ClassMasks { get; set; }
    public long[] RaceMasks { get; set; }
    public string[] Names { get; set; }
    public List<int> OppositeFactionIds { get; set; }

    public Dictionary<int, int> AppearanceMap { get; set; }
    public Dictionary<int, RedisReagentBonus> BonusIdToModifiedCrafting { get; set; }
    public Dictionary<int, int[]> CompletesQuest { get; set; }
    public Dictionary<short, int[]> CraftingQualities { get; set; }
    public Dictionary<short, int[]> GivesAnima { get; set; }
    public Dictionary<int, Dictionary<int, List<int>>> ItemBonusListGroups { get; set; }
    public Dictionary<short, int[]> ItemConversionEntries { get; set; }
    public Dictionary<int, int[]> ItemRequiredSkills { get; set; }
    public Dictionary<int, int> ItemSquishEras { get; set; }
    public Dictionary<short, short> LimitCategories { get; set; }
    public Dictionary<short, int[]> LimitCategoryItems { get; set; }
    public Dictionary<int, int[]> SpecOverrides { get; set; }
    public Dictionary<int, int[]> TeachesDecor { get; set; }
    public Dictionary<int, int[]> TeachesIllusion { get; set; }
    public Dictionary<int, int[]> TeachesSpell { get; set; }
    public Dictionary<int, int> TeachesTransmog { get; set; }

    public RedisItemData[]? RawItems { get; set; }
    public WowItemBonus[] RawItemBonuses { get; set; }
    public RedisItemSet[] RawItemSets { get; set; }

    public List<StaticCurve> RawCurves { get; set; }
    public List<DumpItemOffsetCurve> RawItemOffsetCurves { get; set; }
    public List<DumpItemScalingConfig> RawItemScalingConfigs { get; set; }
}
