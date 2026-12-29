using System.Net.Mime;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.Extensions.Logging;
using Wowthing.Lib.Constants;
using Wowthing.Lib.Contexts;
using Wowthing.Lib.Converters;
using Wowthing.Lib.Data;
using Wowthing.Lib.Enums;
using Wowthing.Lib.Models;
using Wowthing.Lib.Models.Player;
using Wowthing.Lib.Services;
using Wowthing.Lib.Utilities;
using Wowthing.Web.Converters;
using Wowthing.Web.Forms;
using Wowthing.Web.Models;
using Wowthing.Web.Models.Api.User;
using Wowthing.Web.Models.Team;
using Wowthing.Web.Services;

namespace Wowthing.Web.Controllers;

[Route("api")]
public class ApiController : Controller
{
    private readonly CacheService _cacheService;
    private readonly ILogger<ApiController> _logger;
    private readonly JsonSerializerOptions _jsonSerializerOptions;
    private readonly MemoryCacheService _memoryCacheService;
    private readonly UserManager<ApplicationUser> _userManager;
    private readonly UserService _userService;
    private readonly WowDbContext _context;

    public ApiController(
        CacheService cacheService,
        ILogger<ApiController> logger,
        JsonSerializerOptions jsonSerializerOptions,
        MemoryCacheService memoryCacheService,
        UserManager<ApplicationUser> userManager,
        UserService userService,
        WowDbContext context
    )
    {
        _cacheService = cacheService;
        _logger = logger;
        _memoryCacheService = memoryCacheService;
        _userManager = userManager;
        _userService = userService;
        _context = context;

        // Custom converters for database model objects, we register them here instead of as a class attribute to avoid
        // writing squished data to the database
        _jsonSerializerOptions = new JsonSerializerOptions(jsonSerializerOptions)
        {
            Converters =
            {
                new PlayerCharacterAddonDataMythicPlusMapConverter(),
                new PlayerCharacterAddonDataMythicPlusRunConverter(),
                new PlayerCharacterMythicPlusRunConverter(),
            },
        };

    }

    [HttpGet("api-key-get")]
    [Authorize]
    [ValidateAntiForgeryToken]
    public async Task<IActionResult> ApiKeyGet()
    {
        var user = await _userManager.GetUserAsync(HttpContext.User);
        if (user == null)
        {
            return NotFound();
        }

        if (string.IsNullOrWhiteSpace(user.ApiKey))
        {
            user.GenerateApiKey();
            await _userManager.UpdateAsync(user);
        }

        return Json(new { key = user.ApiKey });
    }

    [HttpPost("api-key-reset")]
    [Authorize]
    [ValidateAntiForgeryToken]
    public async Task<IActionResult> ApiKeyReset()
    {
        var user = await _userManager.GetUserAsync(HttpContext.User);
        if (user == null)
        {
            return NotFound();
        }

        user.GenerateApiKey();
        await _userManager.UpdateAsync(user);

        return Json(new { key = user.ApiKey });
    }

    [HttpPost("settings")]
    [Authorize]
    [ValidateAntiForgeryToken]
    public async Task<IActionResult> Settings([FromBody] ApiSettingsForm form)
    {
        var user = await _userManager.GetUserAsync(HttpContext.User);
        if (user == null)
        {
            return NotFound("User does not exist");
        }

        form.Settings.Migrate();
        user.Settings = form.Settings;

        await _userManager.UpdateAsync(user);

        await _context.SaveChangesAsync();

        _logger.LogDebug("Resetting caches");
        _memoryCacheService.ExpireUserByName(user.UserName);
        await _cacheService.SetLastModified(RedisKeys.UserLastModifiedAchievements, user.Id);
        await _cacheService.SetLastModified(RedisKeys.UserLastModifiedGeneral, user.Id);
        await _cacheService.SetLastModified(RedisKeys.UserLastModifiedQuests, user.Id);
        //await _cacheService.SetLastModified(RedisKeys.UserLastModifiedTransmog, user.Id);

        return Json(new
        {
            Settings = form.Settings,
        });
    }

    [HttpGet("team/{guid:guid}")]
    public async Task<IActionResult> TeamData([FromRoute] Guid guid)
    {
        var team = await _context.Team
            .Include(t => t.Characters)
            .ThenInclude(c => c.Character)
            .ThenInclude(c => c.EquippedItems)
            .FirstOrDefaultAsync(t => t.Guid == guid);
        if (team == null)
        {
            return NotFound("Team not found");
        }

        var data = new TeamApi(team);

        return Ok(data);
    }

    [HttpGet("user/{username:username}/{access:regex(^public|private)}-{modified:long}.json")]
    public async Task<IActionResult> UserData([FromRoute] string username, [FromRoute] string access, [FromRoute] long modified)
    {
        var timer = new JankTimer();

        var apiResult = await _userService.CheckUser(User, username);
        if (apiResult.NotFound)
        {
            return NotFound();
        }

        if (access == "private" && apiResult.Public)
        {
            return Forbid();
        }

        if (access == "public")
        {
            apiResult.Public = true;
        }

        timer.AddPoint("CheckUser");

        var (isModified, lastModified) =
            await _cacheService.CheckLastModified(RedisKeys.UserLastModifiedGeneral, null, apiResult);
        var lastUnix = lastModified.ToUnixTimeSeconds();
        if (lastUnix != modified)
        {
            return RedirectToAction("UserData", new { username, access, modified = lastUnix });
        }

        timer.AddPoint("LastModified");

        // Update user last visit
        if (!apiResult.Public)
        {
            await _context.Users
                .Where(au => au.Id == apiResult.User.Id)
                .ExecuteUpdateAsync(s => s
                    .SetProperty(au => au.LastVisit, au => DateTime.UtcNow)
                );
        }

        // Retrieve data
        var accounts = new List<PlayerAccount>();
        var tempAccounts = await _context.PlayerAccount
            .AsNoTracking()
            .Where(a => a.UserId == apiResult.User.Id)
            .Include(pa => pa.AddonData)
            .Include(pa => pa.Heirlooms)
            .Include(pa => pa.Pets)
            .ToListAsync();

        if (!apiResult.Public || apiResult.Privacy.PublicAccounts)
        {
            accounts = tempAccounts;
        }

        timer.AddPoint("Accounts");

        // Warbank
        PlayerWarbankItem[] warbankItems = [];
        if (!apiResult.Public)
        {
            warbankItems = await _context.PlayerWarbankItem
                .AsNoTracking()
                .Where(item => item.UserId == apiResult.User.Id)
                .ToArrayAsync();
        }

        timer.AddPoint("Warbank");

        // Characters
        var characterQuery = _context.PlayerCharacter
            .Where(c => c.Account.UserId == apiResult.User.Id)
            .Where(c => c.ClassId > 0 && c.RaceId > 0 && c.Level > 0);
        if (apiResult.Public)
        {
            characterQuery = characterQuery.Where(c => c.Level >= 11);
        }

        // Privacy checks
        characterQuery = characterQuery
            .Include(c => c.AddonData)
            .Include(c => c.Configuration)
            .Include(c => c.EquippedItems)
            .Include(c => c.Professions)
            .Include(c => c.Reputations)
            .Include(c => c.Shadowlands)
            .Include(c => c.Specializations)
            .Include(c => c.Stats)
            .Include(c => c.Weekly);

        if (!apiResult.Public || apiResult.Privacy.PublicLockouts)
        {
            characterQuery = characterQuery
                .Include(c => c.Lockouts);
        }

        if (!apiResult.Public || apiResult.Privacy.PublicMythicPlus)
        {
            characterQuery = characterQuery
                .Include(c => c.MythicPlus)
                .Include(c => c.MythicPlusAddon)
                .Include(c => c.MythicPlusSeasons)
                .Include(c => c.RaiderIo);
        }

        /*if (apiResult.User.Settings?.Privacy?.PublicTransmog == true)
        {
            characterQuery = characterQuery.Include(c => c.Currencies);
        }*/

        var characters = await characterQuery
            .AsNoTracking()
            .AsSplitQuery()
            .ToArrayAsync();

        var characterIds = characters
            .Select(character => character.Id)
            .ToArray();

        var guildIds = characters
            .Where(character => character.GuildId != null)
            .Select(character => character.GuildId)
            .Distinct()
            .ToArray();

        timer.AddPoint("Characters");

        // Guilds
        PlayerGuild[] guilds = [];
        Dictionary<int, PlayerGuildItem[]> guildItemsMap = new();
        if (guildIds.Length > 0)
        {
            guilds = await _context.PlayerGuild
                .AsNoTracking()
                .Where(pg => pg.UserId == apiResult.User.Id &&
                             guildIds.Contains(pg.Id))
                .ToArrayAsync();

            if (!apiResult.Public)
            {
                var guildItems = await _context.PlayerGuildItem
                    .AsNoTracking()
                    .Where(pgi => guildIds.Contains(pgi.GuildId))
                    .ToArrayAsync();
                guildItemsMap = guildItems
                    .ToGroupedDictionary(pgi => pgi.GuildId);
            }
        }

        timer.AddPoint("Guilds");

        var characterItemsMap = new Dictionary<int, PlayerCharacterItem[]>();
        if (characterIds.Length > 0)
        {
            var itemQuery = _context.PlayerCharacterItem
                .AsNoTracking()
                .Where(pci => characterIds.Contains(pci.CharacterId));

            if (apiResult.Public)
            {
                itemQuery = itemQuery.Where(pci =>
                    pci.Slot == 0 // bag items
                    || Hardcoded.CurrencyItemIds.Contains(pci.ItemId)
                    || Hardcoded.ProgressItemIds.Contains(pci.ItemId)
                );
            }

            characterItemsMap = (await itemQuery.ToArrayAsync())
                .ToGroupedDictionary(pci => pci.CharacterId);
        }

        timer.AddPoint("Items");

        var globalDailies = await _memoryCacheService.GetGlobalDailies();

        timer.AddPoint("Dailies");

        var images = new Dictionary<string, string>();
        if (characterIds.Length > 0)
        {
            images = await _context.Image
                .AsNoTracking()
                .Where(image =>
                    (image.Type == ImageType.Character || image.Type == ImageType.CharacterFull) &&
                    characterIds.Contains(image.Id)
                )
                .Select(image => new
                {
                    image.Id,
                    image.Format,
                    image.Sha256,
                    image.Type,
                    HasData = image.Data != null,
                })
                .ToDictionaryAsync(
                    image => $"{image.Id.ToString()}-{((int)image.Type).ToString()}",
                    image => Image.GetUrl(image.Type, image.Sha256, image.Format, image.HasData)
                );
        }

        timer.AddPoint("Images");

        var currentPeriods = await _memoryCacheService.GetPeriods();

        timer.AddPoint("Periods");

        // Addon data
        var addonData = await _context.UserAddonData
            .AsNoTracking()
            .Where(uad => uad.UserId == apiResult.User.Id)
            .Select(uad => new { uad.WarbankCopper, uad.WarbankUpdatedAt })
            .FirstOrDefaultAsync();

        // Decor
        var decorAccount = tempAccounts.MaxBy(pa => pa.AddonData?.DecorScannedAt);

        // Heirlooms
        var heirlooms = new Dictionary<int, int>();
        foreach (var account in tempAccounts.Where(pa => pa.Heirlooms != null))
        {
            foreach ((int heirloomId, int upgradeLevel) in account.Heirlooms.Heirlooms)
            {
                heirlooms[heirloomId] = Math.Max(heirlooms.GetValueOrDefault(heirloomId), upgradeLevel);
            }
        }

        timer.AddPoint("Heirlooms");

        // Honor
        var maxHonorAccount = tempAccounts.MaxBy(pa => pa.AddonData?.HonorLevel);

        // Mounts
        var userCache = await _cacheService.CreateOrUpdateMountCacheAsync(
            _context, timer, apiResult.User.Id, lastModified);

        timer.AddPoint("Mounts");

        // Pets
        var accountPets = tempAccounts
            .Where(pa => pa.Enabled && pa.Pets != null)
            .Select(pa => pa.Pets)
            .OrderByDescending(pap => pap.UpdatedAt)
            .ToArray();

        var allPets = new Dictionary<long, PlayerAccountPetsPet>();
        foreach (var pets in accountPets)
        {
            foreach ((long petId, var pet) in pets.Pets)
            {
                allPets.TryAdd(petId, pet);
            }
        }

        // Fall back to bulk data
        if (allPets.Count == 0)
        {
            var bulkPets = await _context.UserBulkData
                .Where(ubd => ubd.UserId == apiResult.User.Id)
                .Select(ubd => new { ubd.Pets })
                .SingleOrDefaultAsync();
            if (bulkPets?.Pets != null)
            {
                foreach ((long petId, var pet) in bulkPets.Pets)
                {
                    allPets.TryAdd(petId, pet);
                }
            }
        }

        timer.AddPoint("Pets");

        // Toys
        await _cacheService.CreateOrUpdateToyCacheAsync(
            _context, timer, apiResult.User.Id, lastModified, userCache);

        timer.AddPoint("Toys");

        // Transmog
        await _cacheService.CreateOrUpdateTransmogCacheAsync(
            _context, timer, apiResult.User.Id, lastModified, userCache);

        var diffedAppearanceIds = new List<int>();
        int lastAppearanceId = 0;
        foreach (int appearanceId in userCache.AppearanceIds.EmptyIfNull())
        {
            diffedAppearanceIds.Add(appearanceId - lastAppearanceId);
            lastAppearanceId = appearanceId;
        }

        var splitSources = userCache.AppearanceSources
            .Select(source => source.Split('_').Select(int.Parse).ToArray())
            .GroupBy(parts => parts[1])
            .ToDictionary(
                group => group.Key,
                group => group.Select(g => g[0]).ToArray()
            );

        var diffedSources = new Dictionary<int, List<int>>();
        foreach ((int modifier, int[] itemIds) in splitSources)
        {
            var modifierItemIds = diffedSources[modifier] = [];
            int lastItemId = 0;
            foreach (int itemId in itemIds.Order())
            {
                modifierItemIds.Add(itemId - lastItemId);
                lastItemId = itemId;
            }
        }

        timer.AddPoint("Transmog");

        List<int> goldHistoryRealms = null;
        if (!apiResult.Public)
        {
            int[] accountIds = tempAccounts.Select(a => a.Id).ToArray();
            goldHistoryRealms = accountIds.Length > 0
                ? await _context.PlayerAccountGoldSnapshot
                    .Where(pags => accountIds.Contains(pags.AccountId))
                    .Select(pags => pags.RealmId)
                    .Distinct()
                    .ToListAsync()
                : [];
            timer.AddPoint("GoldHistory");
        }

        // RaiderIO
        var raiderIoScoreTiers = await _cacheService.GetRaiderIoTiers();
        timer.AddPoint("RaiderIO");

        // Reputations
        var paragons = new Dictionary<int, List<int>>();
        var reputations = new Dictionary<int, int>();
        var repAccounts = accounts
            .Where(account => account.AddonData?.Reputations != null)
            .OrderBy(account => account.AddonData.ReputationsScannedAt);
        foreach (var account in repAccounts)
        {
            foreach ((int factionId, var values) in account.AddonData.Paragons.EmptyIfNull())
            {
                paragons[factionId] = values;
            }

            foreach ((int factionId, int value) in account.AddonData.Reputations.EmptyIfNull())
            {
                reputations[factionId] = value;
            }
        }

        // Objects
        var accountMap = accounts.ToDictionary(k => k.Id, v => new ApiUserAccount(v));

        var characterObjects = characters
            .Select(character => new ApiUserCharacter(
                character,
                characterItemsMap.GetValueOrDefault(character.Id),
                apiResult.Public,
                apiResult.Privacy
            ))
            .ToList();

        var guildObjects = guilds
            .Select(guild => new ApiUserGuild(
                guild,
                guildItemsMap.GetValueOrDefault(guild.Id),
                apiResult.Public,
                apiResult.Privacy
            ))
            .ToList();

        var petObjects = allPets
            .Values
            .GroupBy(pet => pet.SpeciesId)
            .ToDictionary(
                group => group.Key,
                group => group
                    .OrderByDescending(pet => pet.Level)
                    .ThenByDescending(pet => (int)pet.Quality)
                    .Select(pet => new UserPetDataPet(pet))
                    .ToList()
            );

        var mountsPacked = SerializationUtilities.SerializeUInt16Array(userCache.MountIds
            .EmptyIfNull()
            .Select(id => (ushort)id)
            .ToArray()
        );

        var toysPacked = SerializationUtilities.SerializeUInt16Array(userCache.ToyIds
            .EmptyIfNull()
            .Select(id => (ushort)id)
            .ToArray()
        );

        timer.AddPoint("Objects");

        // Build response
        var apiData = new ApiUser
        {
            Accounts = accountMap,
            Characters = characterObjects,
            Guilds = guildObjects,

            LastApiCheck = apiResult.Public ? null : apiResult.User.LastApiCheck,

            CurrentPeriod = currentPeriods,
            Decor = decorAccount?.AddonData?.Decor,
            GlobalDailies = globalDailies,
            GoldHistoryRealms = goldHistoryRealms,
            Heirlooms = heirlooms,
            HonorCurrent = maxHonorAccount?.AddonData?.HonorCurrent ?? 0,
            HonorLevel = maxHonorAccount?.AddonData?.HonorLevel ?? 0,
            HonorMax = maxHonorAccount?.AddonData?.HonorMax ?? 0,
            Images = images,
            Paragons = paragons,
            Public = apiResult.Public,
            RaiderIoScoreTiers = raiderIoScoreTiers,
            Reputations = reputations,
            WarbankGold = apiResult.Public ? 0 : (int)((addonData?.WarbankCopper ?? 0) / 10000),
            WarbankScannedAt = addonData?.WarbankUpdatedAt,

            RawWarbankItems = warbankItems,

            PetsRaw = petObjects,

            MountsPacked = mountsPacked,
            ToysPacked = toysPacked,

            IllusionIds = userCache.IllusionIds,
            RawAppearanceIds = diffedAppearanceIds,
            RawAppearanceSources = diffedSources,
        };

        string json = JsonSerializer.Serialize(apiData, _jsonSerializerOptions);
        timer.AddPoint("Build", true);

        _logger.LogInformation("{userId} | {userName} | {total} | {timer}",
            apiResult.User.Id, apiResult.User.UserName, timer.TotalDuration, timer);

        if (lastModified > DateTimeOffset.MinValue)
        {
            Response.AddLongApiCacheHeaders(lastModified, access == "private");
        }

        return Content(json, MediaTypeNames.Application.Json);
    }

    [HttpGet("user/{username:username}/history")]
    public async Task<IActionResult> UserHistoryData([FromRoute] string username)
    {
        var timer = new JankTimer();

        var apiResult = await _userService.CheckUser(User, username);
        if (apiResult.NotFound)
        {
            return NotFound();
        }

        if (apiResult.Public)
        {
            return Forbid();
        }

        timer.AddPoint("CheckUser");

        var hiddenRealmIds = apiResult.User.Settings.History?.HiddenRealms ?? new List<int>();

        var rawAccountData = await _context.PlayerAccountGoldSnapshot
            .AsNoTracking()
            .Where(pags => pags.Account.UserId == apiResult.User.Id)
            .Where(pags => !hiddenRealmIds.Contains(pags.RealmId))
            .ToArrayAsync();

        var rawUserData = await _context.UserGoldSnapshot
            .AsNoTracking()
            .Where(ugs => ugs.UserId == apiResult.User.Id)
            .OrderBy(ugs => ugs.Time)
            .ToArrayAsync();

        var data = rawUserData
            .Concat(rawAccountData.Cast<IGoldSnapshot>())
            .GroupBy(snapshot => snapshot.Time)
            .Select(group => new UserHistoryGold
                {
                    Time = group.Key,
                    Entries = group.Select(snapshot => new UserHistoryGoldEntry
                    {
                        AccountId = snapshot.AccountId,
                        RealmId = snapshot.RealmId,
                        Gold = snapshot.Gold,
                    }).ToArray(),
                }
            )
            .OrderBy(group => group.Time)
            .ToArray();

        timer.AddPoint("Database", true);
        _logger.LogDebug("{Timer}", timer);

        return Ok(new {
            GoldRaw = data,
        });
    }
}
