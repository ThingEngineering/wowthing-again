# Run from a Visual Studio x64 developer prompt with Blood 0.0.25 and LLVM on PATH.
# Use the release workspace for its Windows SDK bindings. Blood 0.0.25 rejects
# the SDK's inline assembly when ui.desktop is compiled as a fetched dependency.
$ErrorActionPreference = 'Stop'
$revision = '427981f4d5a53da52eaa1f70b75170bd23c2de46'
$stage = Join-Path ([System.IO.Path]::GetTempPath()) ("wt-" + [guid]::NewGuid().ToString('N').Substring(0, 10))
$dist = Join-Path $PSScriptRoot 'dist'
New-Item -ItemType Directory -Force $dist | Out-Null
New-Item -ItemType Directory $stage | Out-Null
try {
    git -c core.autocrlf=false clone --quiet --depth 1 --branch v0.0.25 https://github.com/anomalyco/blood.git $stage
    if ($LASTEXITCODE -ne 0 -or (git -C $stage rev-parse HEAD) -ne $revision) { throw 'Unexpected Blood checkout' }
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
    Set-Content "$stage/workspace.blood" -Value 'Workspace { members: ["std", "pkg/**", "apps/wowthing"] }' -Encoding ascii

    Push-Location $stage
    try {
        blood test apps/wowthing
        if ($LASTEXITCODE -ne 0) { throw 'Blood tests failed' }
        blood build wowthing.main -o "$dist/wowthing.exe"
        if ($LASTEXITCODE -ne 0) { throw 'Windows build failed' }
    } finally { Pop-Location }
} finally {
    Remove-Item -LiteralPath $stage -Recurse -Force
}
