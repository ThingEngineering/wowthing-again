using Wowthing.Lib.Enums;

namespace Wowthing.Backend.Data;

public static class LocaleData
{
    public static readonly Dictionary<Language, string> LanguageToLocale = new()
    {
        { Language.deDE, "de_DE" },
        { Language.enUS, "en_US" },
        { Language.esES, "es_ES" },
        { Language.esMX, "es_MX" },
        { Language.itIT, "it_IT" },
        { Language.frFR, "fr_FR" },
        { Language.koKR, "ko_KR" },
        { Language.ptBR, "pt_BR" },
        { Language.ruRU, "ru_RU" },
        { Language.zhCN, "zh_CN" },
        { Language.zhTW, "zh_TW" },
    };

    public static readonly Dictionary<string, Language> LocaleToLanguage = new()
    {
        { "de_DE", Language.deDE },
        { "en_US", Language.enUS },
        { "es_ES", Language.esES },
        { "es_MX", Language.esMX },
        { "it_IT", Language.itIT },
        { "fr_FR", Language.frFR },
        { "ko_KR", Language.koKR },
        { "pt_BR", Language.ptBR },
        { "ru_RU", Language.ruRU },
        { "zh_CN", Language.zhCN },
        { "zh_TW", Language.zhTW },
    };
}
