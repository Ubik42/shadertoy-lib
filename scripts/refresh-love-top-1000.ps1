param(
  [switch]$ForceRefresh,
  [switch]$SkipSmoke,
  [switch]$SkipBuild
)

$ErrorActionPreference = "Stop"

$RepoRoot = Resolve-Path (Join-Path $PSScriptRoot "..")
$DataDir = "assets/love-top-1000"
$GeneratedShaderDir = "curation/generated/shaders"
$DeepDir = "curation/deep-generated/shaders"
$ManifestFile = "curation/knowledge/generated/manifest.json"
$RelatedFile = "curation/knowledge/generated/related-index.json"
$TaxonomyFile = "curation/knowledge/generated/shader-taxonomy.json"
$LearningTaxonomyFile = "curation/knowledge/generated/shader-learning-taxonomy.json"
$CorpusReportFile = "reports/shader-corpus-summary.json"

function Invoke-Step {
  param(
    [string]$Name,
    [string[]]$Command
  )

  Write-Host ""
  Write-Host "[refresh] $Name"

  $Exe = $Command[0]
  $CmdArgs = @()
  if ($Command.Length -gt 1) {
    $CmdArgs = $Command[1..($Command.Length - 1)]
  }

  & $Exe @CmdArgs
  if ($LASTEXITCODE -ne 0) {
    throw "[refresh] step failed: $Name (exit $LASTEXITCODE)"
  }
}

function Read-JsonFile {
  param([string]$Path)

  if (-not (Test-Path -LiteralPath $Path)) {
    return $null
  }

  return Get-Content -LiteralPath $Path -Raw -Encoding UTF8 | ConvertFrom-Json
}

function Get-ArrayCount {
  param($Value)

  if ($null -eq $Value) {
    return 0
  }

  return @($Value).Count
}

function Get-CatalogCount {
  $Catalog = Read-JsonFile (Join-Path $DataDir "index.json")
  if ($null -eq $Catalog -or $null -eq $Catalog.shaders) {
    return 0
  }

  return Get-ArrayCount $Catalog.shaders
}

function Get-GeneratedCount {
  if (-not (Test-Path -LiteralPath $GeneratedShaderDir)) {
    return 0
  }

  return (Get-ChildItem -LiteralPath $GeneratedShaderDir -Filter "*.md" -File | Measure-Object).Count
}

function Get-DeepCount {
  if (-not (Test-Path -LiteralPath $DeepDir)) {
    return 0
  }

  return (Get-ChildItem -LiteralPath $DeepDir -Filter "*.md" -File | Measure-Object).Count
}

function Get-KnowledgeCount {
  $Manifest = Read-JsonFile $ManifestFile
  if ($null -eq $Manifest -or $null -eq $Manifest.stats -or $null -eq $Manifest.stats.shader_count) {
    return 0
  }

  return [int]$Manifest.stats.shader_count
}

function Get-RelatedCount {
  $Related = Read-JsonFile $RelatedFile
  if ($null -eq $Related) {
    return 0
  }
  if ($null -ne $Related.total) {
    return [int]$Related.total
  }

  return Get-ArrayCount $Related.entries
}

function Get-TaxonomyCount {
  $Taxonomy = Read-JsonFile $TaxonomyFile
  if ($null -eq $Taxonomy -or $null -eq $Taxonomy.total) {
    return 0
  }

  return [int]$Taxonomy.total
}

function Get-LearningTaxonomyCount {
  $Taxonomy = Read-JsonFile $LearningTaxonomyFile
  if ($null -eq $Taxonomy -or $null -eq $Taxonomy.total) {
    return 0
  }

  return [int]$Taxonomy.total
}

function Get-ManifestStats {
  $Manifest = Read-JsonFile $ManifestFile
  if ($null -eq $Manifest -or $null -eq $Manifest.stats) {
    return $null
  }

  return $Manifest.stats
}

function Get-StructuredDraftCount {
  $Stats = Get-ManifestStats
  if ($null -eq $Stats -or $null -eq $Stats.status_counts) {
    return 0
  }
  if ($null -eq $Stats.status_counts.structured_draft_from_generated_card) {
    return 0
  }

  return [int]$Stats.status_counts.structured_draft_from_generated_card
}

function Test-CorpusReportFresh {
  param([hashtable]$Counts)

  $Report = Read-JsonFile $CorpusReportFile
  $Stats = Get-ManifestStats
  if ($null -eq $Report -or $null -eq $Stats -or $null -eq $Report.knowledgeCoverage) {
    return $false
  }

  if ([int]$Report.schemaVersion -ne 3) {
    return $false
  }
  if ([int]$Report.total -ne [int]$Counts.Catalog) {
    return $false
  }
  if ([int]$Report.knowledgeCoverage.indexed -ne [int]$Counts.Knowledge) {
    return $false
  }
  if ([int]$Report.knowledgeCoverage.renderAvailable -ne [int]$Stats.render_available) {
    return $false
  }
  if ([int]$Report.knowledgeCoverage.sourceAvailable -ne [int]$Stats.source_available) {
    return $false
  }
  if ([int]$Report.knowledgeCoverage.structuredDrafts -ne (Get-StructuredDraftCount)) {
    return $false
  }

  return $true
}

function Get-CorpusCounts {
  return [ordered]@{
    Catalog = Get-CatalogCount
    Generated = Get-GeneratedCount
    Deep = Get-DeepCount
    Knowledge = Get-KnowledgeCount
    Related = Get-RelatedCount
    Taxonomy = Get-TaxonomyCount
    LearningTaxonomy = Get-LearningTaxonomyCount
  }
}

function Write-CorpusCounts {
  param([hashtable]$Counts)

  Write-Host (
    "[refresh] counts catalog={0} generated={1} deep={2} knowledge={3} related={4} taxonomy={5} learning_taxonomy={6}" -f
      $Counts.Catalog,
      $Counts.Generated,
      $Counts.Deep,
      $Counts.Knowledge,
      $Counts.Related,
      $Counts.Taxonomy,
      $Counts.LearningTaxonomy
  )
}

Push-Location $RepoRoot
try {
  Invoke-Step "rebuild catalog" @("npm", "run", "ingest:catalog-rebuild", "--", $DataDir)

  $Counts = Get-CorpusCounts
  Write-CorpusCounts $Counts

  $NeedsCuration = $ForceRefresh -or ($Counts.Generated -ne $Counts.Catalog)
  $NeedsDeep = $ForceRefresh -or ($Counts.Deep -ne $Counts.Catalog)
  $NeedsKnowledge = $ForceRefresh -or $NeedsCuration -or $NeedsDeep -or ($Counts.Knowledge -ne $Counts.Catalog)
  $NeedsRelated = $ForceRefresh -or $NeedsKnowledge -or ($Counts.Related -ne $Counts.Catalog)
  $NeedsTaxonomy = $ForceRefresh -or $NeedsKnowledge -or ($Counts.Taxonomy -ne $Counts.Catalog)
  $NeedsLearningTaxonomy = $ForceRefresh -or $NeedsKnowledge -or $NeedsTaxonomy -or ($Counts.LearningTaxonomy -ne $Counts.Catalog)
  $NeedsReport = $ForceRefresh -or $NeedsKnowledge -or -not (Test-CorpusReportFresh $Counts)

  if ($NeedsCuration) {
    Invoke-Step "curation cards" @("npm", "run", "curation:batch")
  } else {
    Write-Host "[refresh] curation cards up to date"
  }

  if ($NeedsDeep) {
    Invoke-Step "deep draft backfill" @("npm", "run", "curation:deep-draft-backfill")
  } else {
    Write-Host "[refresh] deep documents up to date"
  }

  if ($NeedsKnowledge) {
    Invoke-Step "knowledge index" @("npm", "run", "knowledge:build")
  } else {
    Write-Host "[refresh] knowledge index up to date"
  }

  if ($NeedsRelated) {
    Invoke-Step "related index" @("npm", "run", "knowledge:related-build")
  } else {
    Write-Host "[refresh] related index up to date"
  }

  if ($NeedsTaxonomy) {
    Invoke-Step "taxonomy index" @("npm", "run", "taxonomy:build")
  } else {
    Write-Host "[refresh] taxonomy index up to date"
  }

  if ($NeedsLearningTaxonomy) {
    Invoke-Step "learning taxonomy index" @("npm", "run", "learning:taxonomy-build")
  } else {
    Write-Host "[refresh] learning taxonomy index up to date"
  }

  Invoke-Step "obsidian learning taxonomy sync" @("npm", "run", "obsidian:sync-learning-taxonomy")

  if ($NeedsReport) {
    Invoke-Step "corpus report" @("npm", "run", "corpus:analyze", "--", $DataDir)
  } else {
    Write-Host "[refresh] corpus report up to date"
  }

  Invoke-Step "media gap report" @("npm", "run", "media:gaps")
  Invoke-Step "initial analysis queue" @("npm", "run", "curation:initial-analysis-queue")
  Invoke-Step "review queue" @("npm", "run", "curation:review-queue")

  $FinalCounts = Get-CorpusCounts
  Write-CorpusCounts $FinalCounts

  if ($FinalCounts.Catalog -eq 0) {
    throw "[refresh] catalog is empty"
  }
  if ($FinalCounts.Generated -ne $FinalCounts.Catalog) {
    throw "[refresh] generated curation count does not match catalog"
  }
  if ($FinalCounts.Deep -ne $FinalCounts.Catalog) {
    throw "[refresh] deep document count does not match catalog"
  }
  if ($FinalCounts.Knowledge -ne $FinalCounts.Catalog) {
    throw "[refresh] knowledge index count does not match catalog"
  }
  if ($FinalCounts.Related -ne $FinalCounts.Catalog) {
    throw "[refresh] related index count does not match catalog"
  }
  if ($FinalCounts.Taxonomy -ne $FinalCounts.Catalog) {
    throw "[refresh] taxonomy count does not match catalog"
  }
  if ($FinalCounts.LearningTaxonomy -ne $FinalCounts.Catalog) {
    throw "[refresh] learning taxonomy count does not match catalog"
  }

  Invoke-Step "knowledge validate" @("npm", "run", "knowledge:validate")
  Invoke-Step "knowledge regression" @("npm", "run", "knowledge:regression")

  if (-not $SkipSmoke) {
    Invoke-Step "knowledge smoke" @("npm", "run", "knowledge:smoke")
  }

  if (-not $SkipBuild) {
    Invoke-Step "typescript build" @("npm", "run", "build")
  }
} finally {
  Pop-Location
}
