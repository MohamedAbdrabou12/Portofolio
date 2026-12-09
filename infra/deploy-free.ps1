<#
.SYNOPSIS
  Redeploys the free stack (ADR-019): the API to Vercel and the site to Cloudflare Pages.

.DESCRIPTION
  Run from a clean, up-to-date main. Needs the Vercel and Wrangler CLIs signed in once
  (`npx vercel login`, `npx wrangler login`). No secret is read or written here: production
  values live in the Vercel project and in the Pages project (encrypted).

  Migrations: run them against Neon BEFORE deploying an API change that needs them:
    pwsh -File backend/scripts/remote-admin.ps1 -Command list-admins -NeonProject damp-star-95324927
  (the script applies `alembic upgrade head` first). Content edits: re-seed the same way with
    backend/.venv/Scripts/python -m app.db.seed --sync   (with DATABASE_URL from `neon connection-string`)

  Usage:
    pwsh -File infra/deploy-free.ps1            # API and site
    pwsh -File infra/deploy-free.ps1 -Only api
    pwsh -File infra/deploy-free.ps1 -Only site
#>
param(
  [ValidateSet('all', 'api', 'site')][string]$Only = 'all',
  [string]$SiteUrl = 'https://mohamed-ai.pages.dev',
  [string]$PagesProject = 'mohamed-ai',
  [string]$VercelProject = 'mohamed-ai-api'
)
$ErrorActionPreference = 'Stop'
$repo = Split-Path $PSScriptRoot -Parent

if ($Only -in 'all', 'api') {
  & (Join-Path $repo 'backend\.venv\Scripts\python.exe') (Join-Path $repo 'backend\scripts\build_vercel.py')
  Push-Location (Join-Path $repo 'backend\.vercel-build')
  try {
    if (-not (Test-Path .vercel)) { npx --yes vercel@latest link --yes --project $VercelProject }
    npx --yes vercel@latest deploy --prod --yes
    if ($LASTEXITCODE -ne 0) { throw 'Vercel deploy failed.' }
  } finally { Pop-Location }
}

if ($Only -in 'all', 'site') {
  Push-Location (Join-Path $repo 'frontend')
  try {
    $env:VITE_SITE_URL = $SiteUrl
    npm run build
    if ($LASTEXITCODE -ne 0) { throw 'Frontend build failed.' }
    npx --yes wrangler@4 pages deploy dist --project-name $PagesProject --branch main
    if ($LASTEXITCODE -ne 0) { throw 'Pages deploy failed.' }
  } finally {
    Remove-Item Env:VITE_SITE_URL -ErrorAction SilentlyContinue
    Pop-Location
  }
}

$live = Invoke-RestMethod "$SiteUrl/api/health" -TimeoutSec 90
Write-Host "Live: $SiteUrl  api=$($live.status) database=$($live.database)"
