<#
.SYNOPSIS
  Stores the local PostgreSQL connection settings in backend/.env (git-ignored).

.DESCRIPTION
  Prompts for the password with hidden input, so it never appears in the terminal history,
  in a chat transcript or in any committed file. Existing unrelated lines in backend/.env are kept.

  Usage (from the repository root or anywhere):
    pwsh -File backend/scripts/set-db-password.ps1
#>
param(
  [string]$DbHost = 'localhost',
  [int]$Port = 5432,
  [string]$Name = 'Portofoilo',
  [string]$User = 'postgres'
)
$ErrorActionPreference = 'Stop'
$envFile = Join-Path (Split-Path $PSScriptRoot -Parent) '.env'

$secure = Read-Host -AsSecureString "PostgreSQL password for user '$User'"
$plain = [System.Net.NetworkCredential]::new('', $secure).Password
if ([string]::IsNullOrEmpty($plain)) { throw 'Empty password; nothing written.' }

$values = [ordered]@{
  DATABASE_HOST     = $DbHost
  DATABASE_PORT     = "$Port"
  DATABASE_NAME     = $Name
  DATABASE_USER     = $User
  DATABASE_PASSWORD = $plain
}
$lines = if (Test-Path $envFile) { @(Get-Content $envFile) } else { @('# Local development settings. Never commit this file.') }
foreach ($key in $values.Keys) {
  $lines = @($lines | Where-Object { $_ -notmatch "^\s*#?\s*$key\s*=" })
  $lines += "$key=$($values[$key])"
}
Set-Content -Path $envFile -Value $lines -Encoding utf8
Write-Host "Saved DATABASE_* settings to $envFile (password not shown)."
Write-Host 'Next: cd backend; .venv\Scripts\python -m app.db.provision'
