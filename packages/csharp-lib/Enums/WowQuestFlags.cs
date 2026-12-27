namespace Wowthing.Lib.Enums;

[Flags]
public enum WowQuestFlags : short
{
    Daily        = 0b0000_0000_0000_0001,
    Weekly       = 0b0000_0000_0000_0010,
    AllianceOnly = 0b0000_0000_0000_0100,
    HordeOnly    = 0b0000_0000_0000_1000,
}
