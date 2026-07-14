param(
  [switch]$Update
)

$ErrorActionPreference = 'Stop'

$frontendRoot = Resolve-Path -LiteralPath (Join-Path $PSScriptRoot '..')
$linkPath = Join-Path $frontendRoot 'vendor\shadertoy-package'
$link = Get-Item -LiteralPath $linkPath

$target = $link.Target
if ($target -is [array]) {
  $target = $target[0]
}
if ([string]::IsNullOrWhiteSpace($target)) {
  $target = $link.FullName
}

if ($Update) {
  git -C $target pull --ff-only
}

Push-Location $target
try {
  npm install
  npm run build
}
finally {
  Pop-Location
}
