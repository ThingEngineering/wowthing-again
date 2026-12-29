# Run from a Visual Studio x64 developer prompt with Blood 0.0.25 and LLVM on PATH.
# Use the release workspace for its Windows SDK bindings. Blood 0.0.25 rejects
# the SDK's inline assembly when ui.desktop is compiled as a fetched dependency.
param(
    [ValidateSet('All', 'Test', 'Build')]
    [string]$Task = 'All'
)

$ErrorActionPreference = 'Stop'
$revision = '427981f4d5a53da52eaa1f70b75170bd23c2de46'
$stage = if ($env:RUNNER_TEMP) { Join-Path $env:RUNNER_TEMP 'wt-stage' } else { Join-Path ([System.IO.Path]::GetTempPath()) ("wt-" + [guid]::NewGuid().ToString('N').Substring(0, 10)) }
if (Test-Path -LiteralPath $stage) { Remove-Item -LiteralPath $stage -Recurse -Force }
$dist = Join-Path $PSScriptRoot 'dist'
New-Item -ItemType Directory -Force $dist | Out-Null
New-Item -ItemType Directory $stage | Out-Null
try {
    # Limit the SDK workspace to the transitive packages pinned by Blood.
    $packages = @(Select-String -Path "$PSScriptRoot/package.lock" -Pattern '^\s*path: "(pkg/[a-zA-Z0-9_/-]+)"\s*$' |
        ForEach-Object { $_.Matches[0].Groups[1].Value })
    if (!$packages.Count) { throw 'No Blood package paths in package.lock' }
    # bsqlite's test-only dependency is absent from the application lockfile.
    $packages += 'pkg/verify'
    git -c core.autocrlf=false clone --quiet --depth 1 --sparse --filter=blob:none --branch v0.0.25 https://github.com/anomalyco/blood.git $stage
    if ($LASTEXITCODE -ne 0 -or (git -C $stage rev-parse HEAD) -ne $revision) { throw 'Unexpected Blood checkout' }
    git -C $stage -c core.autocrlf=false sparse-checkout set std @packages
    if ($LASTEXITCODE -ne 0) { throw 'Blood SDK checkout failed' }
    $app = Join-Path $stage 'apps/wowthing'
    New-Item -ItemType Directory $app | Out-Null
    Copy-Item "$PSScriptRoot/*.blood" $app
    $appAssets = Join-Path $app 'assets'
    New-Item -ItemType Directory -Force $appAssets | Out-Null
    Copy-Item "$PSScriptRoot/assets/wowthing.ico" $appAssets

    # These four packages now resolve to the pinned workspace members.
    $package = Get-Content "$PSScriptRoot/package.blood" -Raw
    $package = $package.Replace(', source: .Blood', '').Replace(', allow_callbacks: ["blood_ui_live_relayout_cb"]', '')
    $package = $package -replace '(?m)^    toolchain:.*$', '' -replace '(?s)    grants:.*$', '}'
    Set-Content "$app/package.blood" -Value $package -Encoding ascii
    $members = (@('std') + $packages + 'apps/wowthing') -join '", "'
    Set-Content "$stage/workspace.blood" -Value ('Workspace { members: ["' + $members + '"] }') -Encoding ascii

    Push-Location $stage
    try {
        if ($Task -ne 'Build') {
            blood test apps/wowthing
            if ($LASTEXITCODE -ne 0) { throw 'Blood tests failed' }
        }
        if ($Task -ne 'Test') {
            blood build wowthing.main -o "$dist/wowthing.exe"
            if ($LASTEXITCODE -ne 0) { throw 'Windows build failed' }
        }
    } finally { Pop-Location }
} finally {
    Remove-Item -LiteralPath $stage -Recurse -Force
}
