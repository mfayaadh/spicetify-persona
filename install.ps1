# Install the Persona4 Spicetify theme on Windows.
#
# From a clone:   powershell -ExecutionPolicy Bypass -File .\install.ps1
# Without git:    iwr -useb https://raw.githubusercontent.com/mfayaadh/spicetify-persona/main/install.ps1 | iex
#
# Needs Spicetify (https://spicetify.app) and the Spotify installer from
# spotify.com (the Microsoft Store version cannot be patched).
$ErrorActionPreference = "Stop"

if (-not (Get-Command spicetify -ErrorAction SilentlyContinue)) {
    Write-Host "spicetify not found. Install it first:" -ForegroundColor Red
    Write-Host "  iwr -useb https://raw.githubusercontent.com/spicetify/cli/main/install.ps1 | iex"
    return
}

# Use the Persona4 folder next to this script, or download the repo.
$src = $null
if ($PSScriptRoot -and (Test-Path (Join-Path $PSScriptRoot "Persona4"))) {
    $src = Join-Path $PSScriptRoot "Persona4"
} else {
    $tmp = Join-Path $env:TEMP ("persona4-" + [guid]::NewGuid())
    New-Item -ItemType Directory -Path $tmp | Out-Null
    $zip = Join-Path $tmp "repo.zip"
    Write-Host "Downloading theme..."
    Invoke-WebRequest -UseBasicParsing "https://github.com/mfayaadh/spicetify-persona/archive/refs/heads/main.zip" -OutFile $zip
    Expand-Archive $zip -DestinationPath $tmp
    $src = Join-Path $tmp "spicetify-persona-main\Persona4"
}

$spiceDir = Split-Path (spicetify -c)
$themes = Join-Path $spiceDir "Themes"
$dest = Join-Path $themes "Persona4"
New-Item -ItemType Directory -Force -Path $themes | Out-Null
if (Test-Path $dest) { Remove-Item $dest -Recurse -Force }
Copy-Item $src $dest -Recurse
Write-Host "Copied theme to $dest"

spicetify config current_theme Persona4 color_scheme golden
spicetify config inject_css 1 replace_colors 1 overwrite_assets 1 inject_theme_js 1

# First run needs a backup; later runs just re-apply.
spicetify apply
if ($LASTEXITCODE -ne 0) {
    Write-Host "apply failed, trying 'spicetify backup apply'..."
    spicetify backup apply
}
Write-Host "Done. Persona4 is active." -ForegroundColor Yellow
