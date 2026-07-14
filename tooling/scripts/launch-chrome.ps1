param(
  [int]$Port = 9222,
  [string]$ChromePath = "C:\Program Files\Google\Chrome\Application\chrome.exe",
  [string]$UserDataDir = ".chrome-profile",
  [switch]$UseDefaultProfile
)

if (!(Test-Path -LiteralPath $ChromePath)) {
  throw "Chrome not found at $ChromePath"
}

$args = @("--remote-debugging-port=$Port")

if (!$UseDefaultProfile) {
  $profile = Resolve-Path -LiteralPath $UserDataDir -ErrorAction SilentlyContinue
  if (!$profile) {
    New-Item -ItemType Directory -Force -Path $UserDataDir | Out-Null
    $profile = Resolve-Path -LiteralPath $UserDataDir
  }
  $args += "--user-data-dir=$profile"
}

$args += "https://www.shadertoy.com/signin"

Start-Process -FilePath $ChromePath -ArgumentList $args
Write-Host "Chrome launched with CDP on port $Port"
