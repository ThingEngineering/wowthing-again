# WoWthing Desktop

A native Linux and Windows desktop application written 100% in Blood (zero Rust application code). Every major WoWthing workflow—Warband roster, Everything dashboard, weekly chores & progress sets, character matrix, collections, Dungeon Journal, vendors, zone maps, world quests, professions & knowledge trees, achievements & criteria trees, inventory search, Auction House missing collectibles & extra pets scanner, in-app Battle.net OAuth & synchronization, and persistent settings—runs directly inside the native desktop window and via the same CLI executable. See [functional coverage (French)](docs/parity.md).

![Dashboard with the French demo data on Linux](docs/dashboard.png)

| Characters | Weekly tasks |
| --- | --- |
| ![Character table and sheet](docs/characters.png) | ![Weekly tasks per character](docs/tasks.png) |

| Opportunities | Class sets close to completion |
| --- | --- |
| ![What is within reach now](docs/opportunities.png) | ![Sets by class and difficulty](docs/class-sets.png) |

| Collections with the game's icons | Raid tokens |
| --- | --- |
| ![Missing mounts by expansion](docs/collections.png) | ![Which character should get each token](docs/raid-tokens.png) |

| Events and world quests | Achievements by expansion |
| --- | --- |
| ![Maw assault under way and world quests with a missing reward](docs/world-quests.png) | ![Achievements grouped by expansion](docs/expansions.png) |

## Run

Download the artifact for your platform from a successful [Desktop build](https://github.com/HussonAxel/wowthing-again/actions/workflows/desktop.yml). Unzip the Windows archive and run `wowthing.exe`. On Linux, unpack the inner tarball and run `./wowthing` alongside `libwgpu_native.so`. Linux needs Wayland or X11 and Vulkan. The Inter typeface is built in. Windows uses the experimental Win32 and Direct3D 12 backend.

1. Open the app. A new profile shows synthetic characters until the first import. Use **FR** or **EN** (or `--fr` / `--en`) to switch language, `--demo` to open the synthetic roster, `--size 1280x800` to choose the window size, or `--page NAME` to jump directly to a view: `dashboard`, `opportunities`, `near-sets`, `tokens`, `raid-tokens`, `currencies`, `renown`, `roster`, `gear`, `keys`, `reputations`, `tasks`, `sets`, `matrix`, `collections`, `mounts`, `pets`, `toys`, `heirlooms`, `illusions`, `ensembles`, `appearances`, `decor`, `customizations`, `world`, `vendors`, `zones`, `world-quests`, `professions`, `achievements`, `expansions`, `inventory`, `auctions`, `spare-pets`, `sync`, `settings` or `search`.
2. Open **Data & sync** (**Ctrl+O**, the **Import** button or the foot of the sidebar) to configure everything without PowerShell/terminal commands:
   - Pick or paste `_retail_/WTF/Account/<account>/SavedVariables/WoWthing_Collector.lua` and click **Import** (auto-watched every 5 seconds while open).
   - Enter your Battle.net **Client ID** and **Client Secret** (`http://127.0.0.1:49173/oauth/callback` registered on `develop.battle.net`), click **Save and check**, then **Sign in with Battle.net** (or **Sign in by pasting the address**).
   - Press **Sync everything**, or refresh one source at a time: public catalog, Battle.net account, character profiles, world and WoW Token, auction house, portraits.
3. Press **Ctrl+K** to go to any page, collection or character, or use the sidebar:
   - **Dashboard**: total gold and its curve over 7, 30 or 90 days, who holds it, active keys, open Great Vault slots, the week from roster to open vault, weekly tasks and every collection at a glance. Gold history starts with your first import.
   - **Characters**: sortable table with a sheet for info, gear, Mythic+ and reputations. Collector files identify characters by GUID, shown as `#0AF1…` until a Battle.net sync provides names.
   - **Opportunities**: what your characters can finish, hand over or buy right now (see [below](#opportunities)).
   - **Tasks** (weekly chores and progress sets) and **Matrix**.
   - **Collections** (mounts, pets, toys, heirlooms, illusions, sets, appearances, decor, customizations), **Journal & world** (loot journal, vendors, zones, world quests and delves, Maw assault under way), **Professions** and **Achievements** by theme or by expansion, with their criteria.
   - **Inventory**, **Auction house** (missing collectibles and spare pets) and **Settings**.

## Reports

Run the following examples from the unpacked folder. On Windows replace `./wowthing` with `.\wowthing.exe`. All files in `examples` contain synthetic data. Importing the Lua example adds characters to the local database. Sample catalog and Battle.net imports replace the selected local snapshots. Use a temporary data directory for tests.

```sh
export XDG_DATA_HOME="$(mktemp -d)"
./wowthing --import examples/collector.lua
./wowthing --report items
./wowthing --report gear Player-42-0AF1
./wowthing --report mythic-plus Étoile
./wowthing --report history account-1
./wowthing --report all > roster.json
```

In PowerShell use the following for an isolated test session.

```powershell
$env:LOCALAPPDATA = Join-Path $env:TEMP ([guid]::NewGuid().ToString())
.\wowthing.exe --import examples/collector.lua
.\wowthing.exe --report gear Player-42-0AF1
```

Use `--help` for all topics. The optional selector accepts a name, GUID or local account identifier. Name matches can return multiple characters. Reports include the associated account data when available. Timestamps from Collector are Unix seconds. Money is in copper unless the field says gold. The history starts with your imports and records one observation per GUID and last-seen timestamp.

| Topic | What the Collector report includes |
| --- | --- |
| `home`, `history` | Roster, realm ID, XP, active key and changes in play time and money |
| `gear`, `items`, `currencies` | Item level, bonuses, gems, enchants, container slots, stack totals per inventory, currencies and weekly caps |
| `mythic-plus`, `vault`, `lockouts` | Recorded weeks and seasons, timed and overtime bests, weekly rewards, resets and bosses |
| `professions`, `reputations` | Skills, known recipes, traits, orders, cooldowns, standings and paragon rewards |
| `quests`, `world-quests`, `achievements`, `progress` | Quest IDs, objectives, zone rewards, criteria and other progress scans |
| `collections`, `appearances`, `housing`, `black-market` | Recorded pets, collection IDs, appearances, decor and black market listings |

Map totals come from Collector. The all-timed threshold is calculated for the two Midnight rotations in the fork. After a catalog sync, supported reports include `references` with localized names. Reputation reports also include `standings` with the next tier, renown and points remaining. The original scan fields remain available.

### Game catalog, inventory and sources

```sh
./wowthing --sync enUS examples/catalog
./wowthing --inventory boots
./wowthing --find sources 5678
./wowthing --find journal "Example Boss"
./wowthing --find vendors "Test Vendor"
./wowthing --collection all
./wowthing --collection all summary --merged eu
./wowthing --collection sets 2 --account account-1
./wowthing --matrix class faction eu
./wowthing --progress list
./wowthing --progress 120-storyline --bnet eu
./wowthing --tasks list --region eu
./wowthing --tasks all --bnet eu
```

For real data run `./wowthing --sync frFR` without a folder. Replace `frFR` with `enUS`, `deDE`, `esES`, `esMX`, `itIT`, `ptBR` or `ruRU` to change the catalog language. This downloads all nine public JSON datasets from [WoWthing](https://wowthing.org/) (`static`, `item`, `quest`, `achievement`, `db`, `manual`, `journal`, `appearance`, `auction`) and the numeric [modified appearance table](https://github.com/ThingEngineering/wow-dumps/blob/main/enUS/itemmodifiedappearance.csv). A folder import expects the same file names as `examples/catalog`. A successful sync replaces the previous catalog. A failed sync leaves the last complete version active. Subsequent queries work offline.

`--inventory NAME|ID|*` finds equipped items and stacks in bags, banks, the warband and guild inventories. An optional character, GUID or account selector limits the owners and includes their shared inventories. An ID query works without a catalog. Unscanned storage and caged pets are excluded from item totals.

`--find KIND TEXT [OFFSET]` searches names or exact numeric IDs. Use `"*"` to browse. Pages hold up to 100 matches. The following kinds are available.

* `items`, `quests`, `achievements`, `currencies`, `professions`, `reputations`, `realms`, `classes`, `races`, `specs`, `dungeons`, `instances`
* `mounts`, `pets`, `toys`, `heirlooms`, `illusions`, `sets`, `customizations`
* `journal` for encounters and difficulty-specific loot, `vendors` for costs and requirements, `zones` for points of interest and rewards, `sources` for all matching records by **item ID**. An empty result only means the loaded tables have no match.

### Collection progress

`--collection all` summarizes the six tracked collections. Use `mounts`, `pets`, `toys`, `heirlooms`, `illusions` or `sets` for one collection, followed by `summary`, `owned`, `missing`, `partial`, `unknown`, `all` or a numeric collection ID. Choose one source with `--account account-1` for a Collector import, `--site FILE` for a saved Web response, `--bnet eu` for a local Battle.net snapshot, or `--merged eu` to combine Battle.net (`mounts`, `toys`, `heirlooms`, `pets`, `appearances`) with Collector (`illusions`, `pets`, `transmogSourcesSquishV2`) into a unified account summary. With multiple imported accounts the Collector query requires a selector.

Missing scans and empty Collector lists remain unknown. An explicitly empty Web or Battle.net collection counts as empty. A pet species counts once and reports copies and highest level. Set completion groups alternatives by equipment slot and applies class, faction and quality restrictions. Collector set ownership uses `transmogSourcesSquishV2` and the public source table. Its legacy appearance list remains available in the raw report. Counts cover the selected catalog and can differ from the site's curated groups and personal filters.

### Progress categories and weekly/daily tasks

```sh
./wowthing --progress list
./wowthing --progress 120-storyline --bnet eu
./wowthing --progress raid-skips --bnet eu --char Étoile
./wowthing --tasks list --region eu
./wowthing --tasks midChores12_0 --bnet eu
./wowthing --tasks midProfessions --bnet eu
```

`--progress` evaluates WoWthing's `manual.json` `progressSets` categories (storylines, campaigns, questlines, raid skips, dragon racing, achievements, criteria, items, spells and class/faction/race/armor lookups) against synced Battle.net characters (`--bnet REGION`, automatically fused with matching Collector scans when present), Collector SQLite (`--account KEY`), or saved Web JSON (`--site FILE`).

`--tasks` evaluates weekly and daily chores across Midnight (`midChores12_0`, `midChores12_1`, `midDelves`, `midPrey`, `midProfessions` for all 11 Midnight professions) and The War Within (`twwChores11_2_0`), applying regional UTC daily/weekly/bi-weekly reset schedules (`eu`, `us`, `kr`, `tw`), stale-scan expiry, account-wide weekly completion sharing, unlock prerequisites and Collector in-progress turn-in readiness.

### Battle.net OAuth and auctions

```sh
./wowthing --bnet-config --client-id-file /path/to/client_id --client-secret-file /path/to/client_secret --verify
./wowthing --bnet-login --sync eu
./wowthing --bnet-status
./wowthing --bnet eu examples/bnet
./wowthing --bnet-char eu example Étoile examples/bnet-char
./wowthing --bnet-report eu gear Étoile
./wowthing --bnet-report eu reputations
./wowthing --profile eu
./wowthing --collection pets owned --bnet eu
./wowthing --auctions eu 200 5678 examples/auctions.json
```

Register `http://127.0.0.1:49173/oauth/callback` in the [Battle.net Developer Portal](https://develop.battle.net/access/clients), then configure your client once with `--bnet-config` (using `--client-id-file`/`--client-secret-file` or `WOWTHING_BNET_CLIENT_ID`/`WOWTHING_BNET_CLIENT_SECRET`). Pass `--verify` or run `--bnet-app-auth` to test the client-credentials grant immediately. Secrets and tokens are stored under `<data_dir>/bnet/` (`0700` directory, `0600` atomic files on POSIX) and passed to the OS `curl` binary exclusively via stdin (`-K -`), never on the command line or in status output.

For user account data (`wow.profile` and `openid` scopes), run `--bnet-login` on a desktop to open the browser and receive the loopback callback on `127.0.0.1:49173` with `state` and PKCE S256 verification. On a headless or remote host, use the two-step flow:

```sh
./wowthing --bnet-login --manual
./wowthing --bnet-complete --sync eu   # reads the redirected callback URL from stdin (or --callback-file PATH)
```

Use `--bnet-status` to inspect token validity without exposing secrets, and `--bnet-logout` (`--all` to also delete saved client credentials) to clear stored auth state.

The folder import accepts `profile.json`, `mounts.json`, `pets.json`, `heirlooms.json`, `toys.json` and `transmogs.json` from the account profile API. It writes one normalized snapshot per region after validating all six responses. `--profile REGION` reads this local snapshot, links Collector characters by region, realm or connected realm, and hexadecimal GUID, and enriches matching rows with any locally synced per-character details (item levels, spec, guild, achievement points, Mythic+ and Raider.IO scores). Once both Battle.net and the game catalog (`--sync LOCALE`) are cached locally, the desktop roster window, `--report`, `--inventory`, `--progress` and `--tasks` automatically resolve unnamed Collector GUIDs (`Player-<realmId>-<hex>`) to their Battle.net character names, realms, classes, races, factions and guilds in memory, while keeping SQLite and Web IDs separate. `--matrix X Y REGION` builds the two-axis character matrix (`account`, `faction`, `realm`, `class`, `gender`, `race`, `profession`) directly from local Battle.net data.

Per-character Battle.net Profile API sync and Raider.IO scores are available for single characters (`--bnet-char REGION REALM_SLUG NAME [FOLDER]`) and filtered batches from the account roster (`--bnet-chars REGION [--min-level N] [--name TEXT] [--realm SLUG] [--limit N] [--max-age SEC] [--skip-raiderio] [--all-seasons]`). Each character snapshot is stored privately under `<data_dir>/bnet/chars/<region>/<blizzardId>.json` (`0600`) and includes equipment, specializations/talent loadouts, stats, reputations, professions/known recipes, achievements/criteria/statistics, completed quests, Mythic+ runs/seasons, Shadowlands soulbinds/conduits, media URLs and Raider.IO scores. Query them offline with catalog enrichment (localized names and reputation standings) using `--bnet-report REGION [TOPIC] [NAME|ID|REALM]` (`home`, `gear`, `specs`, `stats`, `reputations`, `professions`, `achievements`, `quests`, `mythic-plus`, `soulbinds`, `media`, `all`). Character endpoints use the `client_credentials` app token (or `WOWTHING_BNET_TOKEN`); Raider.IO requests are always unauthenticated.

### Dynamic world data, auction cache, media cache, settings and full sync

```sh
./wowthing --sync-world eu
./wowthing --world eu --dynamic
./wowthing --sync-auctions eu auto
./wowthing --auctions eu commodities 210796 --cached
./wowthing --sync-media eu avatar
./wowthing --settings show
./wowthing --settings set locale frFR
./wowthing --data-status
./wowthing --sync-all eu
```

- `--sync-world REGION [FOLDER]` caches the live WoW Token price, current Mythic+ period and season, connected realm status for your roster, Raider.IO score color tiers, and WoWthing's public regional `dynamic-data` (active world quests, bountiful delves, emissaries) under `<data_dir>/world/`.
- `--sync-auctions REGION CONNECTED_REALM_ID|commodities|auto [FILE]` pre-aggregates Blizzard's connected-realm and regional commodity auction dumps into `<data_dir>/auctions.sqlite3` (items, caged battle pets, and cheapest appearance buyouts) for millisecond offline lookups via `--auctions ... --cached`.
- `--sync-media REGION [avatar|inset|main|mainRaw|all] [--force] [--limit N]` caches validated portrait images from `render.worldofwarcraft.com` under `<data_dir>/media/chars/<region>/`.
- `--settings show | reset | set KEY VALUE | import-web FILE` manages persistent local preferences in `<data_dir>/settings.json`.
- `--data-status` summarizes the freshness and coverage of every local data store; `--sync-all [REGION]` orchestrates an incremental refresh across Collector, catalog, Battle.net, characters, world state, auctions and optional media in one command.

### Account analytics & cross-referenced collector views

```sh
./wowthing --everything eu
./wowthing --opportunities eu
./wowthing --professions eu blacksmithing missing
./wowthing --achievements eu summary
./wowthing --achievements eu 19451
./wowthing --achievements eu expansion/wrath-of-the-lich-king/pet-battles
./wowthing --journal eu midnight missing
./wowthing --vendors eu summary
./wowthing --zones eu summary
./wowthing --customizations eu summary
./wowthing --decor eu summary
./wowthing --world-quests eu missing
./wowthing --curated eu appearances summary --completionist
./wowthing --auctions-missing eu all --max-gold 5000
./wowthing --auctions-extra-pets eu --min-gold 100
```

All analytics commands fuse Battle.net account/character snapshots, Collector scans, active catalog tables, regional world state, cached SQLite auction prices, and persistent local preferences (`hiddenCharacters`, `ignoredCharacters`, `pinnedCharacters`, `completionistMode`, `hideUnavailableCollections`).

`--auctions REGION CONNECTED_REALM_ID|commodities ITEM_ID|pet-ID [FILE]` aggregates prices in copper. The file can be a saved Blizzard auctions response or a WoWthing Web `auctions/specific` array. Use the connected realm ID from `--find realms`. For regional commodities the price is per unit. Bid-only listings are separate. The black market uses its own Collector report.

Omitting the folder or file for `--bnet` or `--auctions` requests live Blizzard data in `eu`, `us`, `kr` or `tw` using the OS `curl` executable over HTTPS (without following redirects on authenticated calls). `--bnet` uses `WOWTHING_BNET_TOKEN` if set, otherwise the saved user OAuth token (refreshing automatically when a refresh token is present). `--auctions` uses `WOWTHING_BNET_TOKEN` if set, otherwise caches and renews a `client_credentials` app token automatically from your configured client. Keep client secrets and tokens out of Git, the command line and sample files. Each input is limited to 64 MiB, which can exclude large auction markets.

### Opportunities

```sh
./wowthing --opportunities eu              # best findings with the records they point to
./wowthing --opportunities eu sets         # class sets, raid by raid
./wowthing --opportunities eu tokens       # tokens in your bags and tokens left to collect
./wowthing --opportunities eu purses       # currencies, items and gold you can spend
./wowthing --opportunities eu reputations  # standings and reputation caches
```

The detector compares bags, currencies and reputations with what the account still misses. It works offline from the last Collector import and catalog. The page keeps its last result and searches again when that data changes.

- **Class sets**: since Midnight, completing a set in one difficulty unlocks its appearances in all lower ones. Each set shows its pieces per difficulty, the difficulty to aim for, and every appearance the missing pieces would unlock. A set is nearly done with two pieces left or 70% owned. Pieces come from a boss, a class token or the Catalyst.
- **Raid tokens**: for each token held, the class and character that gain the most from it. Soulbound tokens stay with their owner. The other list shows, for each raid token, the classes and difficulties that still need it.
- **Currencies**: vendor rewards you can pay for, or have at least 70% of. Transferable currencies are pooled after their transfer loss, account-wide ones are shared, and items count from the warband bank and bags.
- **Reputations**: rewards behind the next standing or renown level, those already open, and reputation caches that are ready or almost full.

A reward is marked *to confirm* when no scan proves that it is missing. Mounts and toys need a Battle.net sync for that. Trading Post rewards are also to confirm because the stock rotates, and so are offers that depend on a quest or a profession. The catalog does not say which vendors serve a single faction, or which ones have left the game. Classes come from Battle.net or, without it, from the gear each character wears. The tokens of Midnight season 2 are not in the public catalog yet, so the app carries its own table for them.

### Read a saved WoWthing Web response

```sh
./wowthing --site examples/site.json home
./wowthing --site examples/site.json collections
./wowthing --site examples/site.json matrix profession class
./wowthing --site examples/site.json home --settings examples/settings.json
./wowthing --collection mounts owned --site examples/site.json
```

`--site PATH [TOPIC]` reads a saved JSON response in memory without logging in, making network requests or changing SQLite. The main file is the user response with `charactersRaw` from the web app. History, achievements and quests use their own responses with `goldRaw`, `achievements` or `characters`. Omit the topic for all data in that response. The web service and the game use different identifiers, so the two sources remain separate. The matrix takes two different axes from `account`, `realm`, `class`, `race`, `gender`, `faction` and `profession`. It defaults to class and race. It groups by the IDs in the response and returns occupied cells.

Append `--settings FILE` to a roster or matrix command to apply that user's saved Web account selection, hidden, ignored and pinned character IDs. The selection applies only to that response. Account-wide fields stay account-wide.

## Local storage and privacy

The app never executes Lua. It reads a bounded subset of the Collector format (up to 64 MiB, 512 characters per file and nesting depth 64). It stores character records, selected module scans, source paths and history in SQLite. Older scans cannot overwrite fresher data. Absent characters retain their last known values. Unnamed characters use their GUID until a name becomes available. The last successful import survives an interrupted file write.

- Linux uses `$XDG_DATA_HOME/wowthing/roster.sqlite3` or `~/.local/share/wowthing/roster.sqlite3`.
- Windows uses `%LOCALAPPDATA%\WoWthingDesktop\roster.sqlite3`.

The `catalog/` and `bnet/` folders sit next to the database. Keep the database, normalized profile files, private exports, saved responses and generated reports private. Use the Git-ignored `apps/desktop/private-data/` folder for local fixtures in a checkout. The app makes no automatic uploads. Close it before backing up the data folder.

Mounts, pets, toys, items, achievements, currencies and classes show the game's own icons. They belong to Blizzard Entertainment and are not shipped with the app, which asks `img.wowthing.org`, the image server of the website, for each one the first time a page shows it and keeps it under `media/icons/`. Each request carries the public ID of the item, mount or achievement and nothing about your account. An icon that is missing or offline is replaced by a vector glyph. Turn **Game icons** off in the settings, or run `--settings set gameIcons false`, to stop all of these requests.

## Build from source

Install [Blood 0.0.25](https://github.com/anomalyco/blood/releases/tag/v0.0.25). The app uses the [Blood UI packages](https://github.com/anomalyco/blood/tree/v0.0.25/pkg/ui) and Blood's SQLite implementation. No Cargo build is required. The [build workflow](https://github.com/HussonAxel/wowthing-again/blob/main/.github/workflows/desktop.yml) pins the toolchain downloads, checksums and packaging commands.

On Ubuntu 24.04 install Clang and LLD 19, the development packages for Wayland, XCB, XCB RandR, xkbcommon, FreeType, HarfBuzz and Fontconfig, a Vulkan driver, and the [wgpu-native v29.0.1.1](https://github.com/gfx-rs/wgpu-native/releases/tag/v29.0.1.1) headers and shared library. In `apps/desktop` run the following.

```sh
export BLOOD_CC=clang-19
blood pkg fetch
blood check
blood lint
blood --frozen test
blood --frozen build -o wowthing
```

Add `--dev` for a faster, unoptimized build. `font_data.blood` and `icon_data.blood` are generated from `assets/fonts` ([Inter](https://rsms.me/inter/), SIL OFL 1.1) and [Lucide](https://lucide.dev/) icons (ISC) with `python3 tools/gen_assets.py LUCIDE_ICONS_DIR`.

On Windows use PowerShell in a Visual Studio x64 developer environment with Git, Blood and LLVM on PATH. Set `BLOOD_CC` to the full path of `clang.exe` and run `.\build-windows.ps1`. It checks out the pinned Blood release in a temporary directory to build the Windows SDK bindings in their source workspace. It runs the tests and writes `dist/wowthing.exe`.

This desktop prototype modifies [WoWthing](https://github.com/ThingEngineering/wowthing-again) under GPLv3. The web application remains available in the repository. See the [desktop source](https://github.com/HussonAxel/wowthing-again/tree/main/apps/desktop) for the changes dated 2026-12-28.
