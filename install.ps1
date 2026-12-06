$ErrorActionPreference = "Stop"

$projectRoot = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $projectRoot

if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
  throw "Node.js 20 or newer is required. Install Node.js, then run this script again."
}
if (-not (Get-Command npm -ErrorAction SilentlyContinue)) {
  throw "npm was not found. Reinstall Node.js with npm, then run this script again."
}

$nodeVersion = (& node --version).Trim()
if ($LASTEXITCODE -ne 0 -or $nodeVersion -notmatch "^v?(\d+)") {
  throw "Could not determine the installed Node.js version."
}
if ([int]$Matches[1] -lt 20) {
  throw "Node.js 20 or newer is required. Found $nodeVersion."
}

$requiredFiles = @(
  "package-lock.json",
  "public\data\dong_gong_master_v4.json",
  "public\fonts\Battambang-Regular.woff2",
  "public\fonts\Battambang-Bold.woff2"
)
foreach ($file in $requiredFiles) {
  if (-not (Test-Path -LiteralPath (Join-Path $projectRoot $file))) {
    throw "Required project file is missing: $file"
  }
}

Write-Host "Installing project dependencies..."
& npm ci
if ($LASTEXITCODE -ne 0) {
  throw "Dependency installation failed (npm ci)."
}

Write-Host "Running tests..."
& npm test
if ($LASTEXITCODE -ne 0) {
  throw "Tests failed. Fix the errors above before using the app."
}

Write-Host "Building the offline-ready app..."
& npm run build
if ($LASTEXITCODE -ne 0) {
  throw "Production build failed."
}

Write-Host ""
Write-Host "App is ready. Open http://localhost:4173 in Chrome or Edge."
Write-Host "Use the browser's Install app button to add it to this computer."
Write-Host "Press Ctrl+C here to stop the local server."
Write-Host ""

& npm run preview -- --host 127.0.0.1 --port 4173 --strictPort
if ($LASTEXITCODE -ne 0) {
  throw "The preview server stopped with an error."
}
