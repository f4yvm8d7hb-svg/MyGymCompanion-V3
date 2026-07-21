$ErrorActionPreference = 'Stop'

$projectRoot = (Resolve-Path -LiteralPath (Join-Path $PSScriptRoot '..')).Path
$distDir = Join-Path $projectRoot 'dist'
$assetsDir = Join-Path $distDir 'assets'
$publicDir = Join-Path $projectRoot 'public'
$esbuildExe = Join-Path $projectRoot 'node_modules\@esbuild\win32-x64\esbuild.exe'

if (-not (Test-Path -LiteralPath $esbuildExe)) {
  throw "Missing esbuild executable: $esbuildExe"
}

if (Test-Path -LiteralPath $distDir) {
  $resolvedDist = (Resolve-Path -LiteralPath $distDir).Path
  if (-not $resolvedDist.StartsWith($projectRoot, [StringComparison]::OrdinalIgnoreCase)) {
    throw "Refusing to remove unexpected dist path: $resolvedDist"
  }
  Remove-Item -LiteralPath $resolvedDist -Recurse -Force
}

New-Item -ItemType Directory -Path $assetsDir | Out-Null
Copy-Item -Path (Join-Path $publicDir '*') -Destination $distDir -Recurse -Force

& $esbuildExe `
  'src/main.tsx' `
  '--bundle' `
  '--format=esm' `
  '--target=es2020' `
  '--jsx=automatic' `
  '--minify' `
  '--outfile=dist/assets/main.js' `
  '--loader:.svg=file' `
  '--loader:.png=file' `
  '--loader:.jpg=file' `
  '--loader:.jpeg=file' `
  '--loader:.webp=file' `
  '--define:process.env.NODE_ENV=\"production\"'

if ($LASTEXITCODE -ne 0) {
  exit $LASTEXITCODE
}

$scriptHash = (Get-FileHash -LiteralPath (Join-Path $assetsDir 'main.js') -Algorithm SHA256).Hash.Substring(0, 12).ToLowerInvariant()
$styleHash = (Get-FileHash -LiteralPath (Join-Path $assetsDir 'main.css') -Algorithm SHA256).Hash.Substring(0, 12).ToLowerInvariant()
$index = Get-Content -LiteralPath (Join-Path $projectRoot 'index.html') -Raw
$replacement = @"
    <link rel="stylesheet" href="/assets/main.css?v=$styleHash" />
    <script type="module" src="/assets/main.js?v=$scriptHash"></script>
"@
$index = $index -replace '    <script type="module" src="/src/main\.tsx"></script>', $replacement.TrimEnd()
Set-Content -LiteralPath (Join-Path $distDir 'index.html') -Value $index -Encoding UTF8

Write-Host "Built static app into $distDir"
