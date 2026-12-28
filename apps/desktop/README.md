# WoWthing Desktop

A native Linux and Windows prototype written in Blood. The roster works offline. The reports share the same executable and are currently available from the terminal. See [functional coverage and remaining work (French)](docs/parity.md).

![WoWthing Desktop, French demo on Linux](docs/dashboard.png)

## Run

Download the artifact for your platform from a successful [Desktop build](https://github.com/HussonAxel/wowthing-again/actions/workflows/desktop.yml). Unzip the Windows archive and run `wowthing.exe`. On Linux, unpack the inner tarball and run `./wowthing` alongside `libwgpu_native.so`. Linux needs Wayland or X11, Vulkan and system fonts. Windows uses the experimental Win32 and Direct3D 12 backend.

1. Open the app. A new profile shows synthetic characters until the first import. Use **FR** or **EN** to change the language for the session. Use `--demo` to skip loading the saved profile on startup.
2. Enable [WoWthing Collector](https://github.com/ThingEngineering/wowthing-collector) in World of Warcraft, log in, then log out to write a complete file.
3. Choose **Import file** or press **Ctrl+O**. Select or paste the path to `_retail_/WTF/Account/<account>/SavedVariables/WoWthing_Collector.lua`. Linux uses Zenity or KDialog when available. Choose **Import characters**.
4. Search by character, location or guild. Click a heading to sort. Select a character to inspect it. The sidebar filters by guild, active key and activity in the last 24 hours. Summary totals cover the whole roster. The bars compare the eight most recently seen characters in that order.
5. The app checks the last selected file every five seconds while open. Use **Ctrl+R** to refresh, or **Escape** to leave import or clear filters.

## Reports

Run the following examples from the unpacked folder. On Windows replace `./wowthing` with `.\wowthing.exe`. The two example files contain synthetic data. Importing the Lua example adds those characters to the local database. To keep them separate, use a temporary data directory for tests.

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

Map totals come from Collector. The all-timed threshold is calculated for the two Midnight rotations in the fork. A missing scan, an empty toy list or an unknown character name is insufficient to infer ownership. Some item and faction names still require the game's static catalogue.

### Read a saved WoWthing Web response

```sh
./wowthing --site examples/site.json home
./wowthing --site examples/site.json collections
./wowthing --site examples/site.json matrix profession class
```

`--site PATH [TOPIC]` reads a saved JSON response in memory without logging in, making network requests or changing SQLite. The main file is the user response with `charactersRaw` from the web app. History, achievements and quests use their own responses with `goldRaw`, `achievements` or `characters`. Omit the topic for all data in that response. The web service and the game use different identifiers, so the two sources remain separate. The matrix takes two different axes from `account`, `realm`, `class`, `race`, `gender`, `faction` and `profession`. It defaults to class and race. It groups by the IDs in the response and returns occupied cells.

## Local storage and privacy

The app never executes Lua. It reads a bounded subset of the Collector format (up to 64 MiB, 512 characters per file and nesting depth 64). It stores character records, selected module scans, source paths and history in SQLite. Older scans cannot overwrite fresher data. Absent characters retain their last known values. Unnamed characters use their GUID until a name becomes available. The last successful import survives an interrupted file write.

- Linux uses `$XDG_DATA_HOME/wowthing/roster.sqlite3` or `~/.local/share/wowthing/roster.sqlite3`.
- Windows uses `%LOCALAPPDATA%\WoWthingDesktop\roster.sqlite3`.

Keep the database, private exports, saved responses and generated reports private. The app makes no automatic uploads. Close it before backing up the data folder.

## Build from source

Install [Blood 0.0.25](https://github.com/anomalyco/blood/releases/tag/v0.0.25). The app uses the [Blood UI packages](https://github.com/anomalyco/blood/tree/v0.0.25/pkg/ui) and Blood's SQLite implementation. No Cargo build is required. The [build workflow](https://github.com/HussonAxel/wowthing-again/blob/main/.github/workflows/desktop.yml) pins the toolchain downloads, checksums and packaging commands.

On Ubuntu 24.04 install Clang and LLD 19, the development packages for Wayland, XCB, XCB RandR, xkbcommon, FreeType, HarfBuzz and Fontconfig, a Vulkan driver, and the [wgpu-native v29.0.1.1](https://github.com/gfx-rs/wgpu-native/releases/tag/v29.0.1.1) headers and shared library. In `apps/desktop` run the following.

```sh
export BLOOD_CC=clang-19
blood pkg fetch
blood check
blood lint
blood --frozen test
blood --frozen build --dev -o wowthing
```

On Windows use PowerShell in a Visual Studio x64 developer environment with Git, Blood and LLVM on PATH. Set `BLOOD_CC` to the full path of `clang.exe` and run `.\build-windows.ps1`. It checks out the pinned Blood release in a temporary directory to build the Windows SDK bindings in their source workspace. It runs the tests and writes `dist/wowthing.exe`.

This desktop prototype modifies [WoWthing](https://github.com/ThingEngineering/wowthing-again) under GPLv3. The web application remains available in the repository. See the [desktop source](https://github.com/HussonAxel/wowthing-again/tree/main/apps/desktop) for the changes dated 2026-12-28.
