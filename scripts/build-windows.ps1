param([string]$Go = "go")
$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $PSScriptRoot
Push-Location -LiteralPath $root
$previousOS, $previousArch = $env:GOOS, $env:GOARCH
try {
    $env:GOOS = "windows"
    $env:GOARCH = "amd64"
    New-Item -ItemType Directory -Force -Path "release" | Out-Null
    & $Go build -trimpath -buildvcs=false -ldflags "-s -w -buildid=" -o "release/TiemBanhGocPho.exe" .
    if ($LASTEXITCODE -ne 0) { throw "Go build failed." }
    Get-Item -LiteralPath "release/TiemBanhGocPho.exe" | Select-Object Name, Length
} finally {
    $env:GOOS, $env:GOARCH = $previousOS, $previousArch
    Pop-Location
}
