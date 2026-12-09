<#
.SYNOPSIS
  Runs the admin CLI against the hosted (Neon) database from this machine.

.DESCRIPTION
  Render's free plan has no shell, so admin accounts are managed from here. The Neon connection
  string is read with hidden input and only lives in this process's environment: it is never
  written to disk, to backend/.env, to the terminal history or to Git. The admin password is then
  prompted (hidden) by the CLI itself. Migrations are applied first, so this also works before
  the first Render deploy has finished.

  Usage (from anywhere):
    pwsh -File backend/scripts/remote-admin.ps1 -Email mohamedabdrabou840@gmail.com
    pwsh -File backend/scripts/remote-admin.ps1 -Command set-password -Email mohamedabdrabou840@gmail.com
    pwsh -File backend/scripts/remote-admin.ps1 -Command list-admins

  With -NeonProject, the connection string comes from the signed-in Neon CLI (`neon auth`)
  instead of a prompt, so only the admin password is typed:
    pwsh -File backend/scripts/remote-admin.ps1 -Email you@example.com -NeonProject damp-star-95324927
#>
param(
  [ValidateSet('create-admin', 'set-password', 'list-admins')]
  [string]$Command = 'create-admin',
  [string]$Email,
  [string]$NeonProject,
  [string]$NeonDatabase = 'mohamed_ai',
  [string]$NeonRole = 'mohamed_ai_owner'
)
$ErrorActionPreference = 'Stop'
if ($Command -ne 'list-admins' -and -not $Email) { throw '-Email is required for this command.' }

$backend = Split-Path $PSScriptRoot -Parent
$python = Join-Path $backend '.venv\Scripts\python.exe'

if ($NeonProject) {
  $url = (& neon connection-string main --project-id $NeonProject --database-name $NeonDatabase --role-name $NeonRole 2>$null | Out-String).Trim()
} else {
  $secure = Read-Host -AsSecureString 'Neon connection string (postgresql://...)'
  $url = [System.Net.NetworkCredential]::new('', $secure).Password
}
if ($url -notmatch '^postgres(ql)?(\+asyncpg)?://') { throw 'That does not look like a PostgreSQL URL; nothing done.' }

$env:DATABASE_URL = $url
$env:ENVIRONMENT = 'development'   # CLI only: production checks are for the server process
$env:SEED_ON_STARTUP = 'false'
Push-Location $backend
try {
  & $python -m alembic upgrade head
  if ($LASTEXITCODE -ne 0) { throw 'Migration failed.' }
  $cliArgs = @('-m', 'app.modules.admin.cli', $Command)
  if ($Email) { $cliArgs += @('--email', $Email) }
  & $python @cliArgs
} finally {
  Pop-Location
  Remove-Item Env:DATABASE_URL, Env:ENVIRONMENT, Env:SEED_ON_STARTUP -ErrorAction SilentlyContinue
  $url = $null
}
