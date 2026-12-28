# WoWthing Desktop

A local character roster for Linux and Windows written in Blood 0.0.25. It reads a saved WoWthing Collector export without executing Lua. The existing WoWthing web application is independent.

Run `wowthing` (Windows `wowthing.exe`) to open the roster. Pass a path to `WoWthing_Collector.lua` to import it, or use `--demo` for synthetic characters. For a terminal-only import, use `wowthing --import examples/collector.lua`. The app stores the latest data for each character in a local SQLite database. Imports are cumulative.

Install the [pinned Blood release](https://github.com/anomalyco/blood/releases/tag/v0.0.25) and its [native UI dependencies](https://github.com/anomalyco/blood/tree/v0.0.25/pkg/ui). From this directory run `blood pkg fetch`, `blood test` and `blood build --dev -o wowthing` (use `wowthing.exe` on Windows).

This prototype is a modification of [WoWthing](https://github.com/ThingEngineering/wowthing-again) under GPLv3. The [desktop source and build workflow](https://github.com/HussonAxel/wowthing-again) are available in the fork.
