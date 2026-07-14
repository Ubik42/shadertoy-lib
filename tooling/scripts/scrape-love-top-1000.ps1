param(
  [string]$OutDir = "assets/love-top-1000",
  [int]$Target = 1000,
  [int]$DelayMs = 4000,
  [int]$MaxAssetBytes = 52428800
)

$env:SHADERTOY_SORT = "love"
$env:SCRAPE_LIMIT = "$Target"
$env:OUT_DIR = $OutDir
$env:FETCH_THUMBNAILS = "true"
$env:FETCH_MEDIA = "true"
$env:FETCH_COMMENTS = "false"
$env:MANUAL_LOGIN = "true"
$env:CHALLENGE_MAX_RECOVERIES = "3"
$env:RATE_LIMIT_MAX_RECOVERIES = "10"
$env:RATE_LIMIT_BACKOFF_MS = "60000"
$env:MAX_ASSET_BYTES = "$MaxAssetBytes"
$env:DELAY_MS = "$DelayMs"
$env:SUPERVISOR_MAX_RESTARTS = "20"
$env:SUPERVISOR_RESTART_DELAY_MS = "30000"

npm --prefix tooling run scrape:supervise
