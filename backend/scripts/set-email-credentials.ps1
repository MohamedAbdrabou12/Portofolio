<#
.SYNOPSIS
  Configures Gmail SMTP for submission notifications in backend/.env (git-ignored).

.DESCRIPTION
  Gmail needs an App Password (not your account password):
    Google Account -> Security -> 2-Step Verification (must be on) -> App passwords
    -> create one named "Mohamed Abdrabou.ai" and copy the 16 characters.
  The password is read with hidden input, so it never appears in terminal history,
  a chat transcript or any committed file. Unrelated lines in backend/.env are kept.

  Usage:
    pwsh -File backend/scripts/set-email-credentials.ps1
  Then verify with a real message:
    cd backend; .venv\Scripts\python -m app.modules.notifications.cli test-email
#>
param(
  [string]$Account = 'mohamedabdrabou840@gmail.com',
  [string]$NotifyTo = 'mohamedabdrabou840@gmail.com'
)
$ErrorActionPreference = 'Stop'
$envFile = Join-Path (Split-Path $PSScriptRoot -Parent) '.env'

$secure = Read-Host -AsSecureString "Gmail App Password for $Account (16 characters, spaces are fine)"
$plain = ([System.Net.NetworkCredential]::new('', $secure).Password) -replace '\s', ''
if ($plain.Length -lt 16) { throw 'That does not look like a 16-character App Password; nothing written.' }

$values = [ordered]@{
  EMAIL_PROVIDER  = 'smtp'
  SMTP_HOST       = 'smtp.gmail.com'
  SMTP_PORT       = '587'
  SMTP_STARTTLS   = 'true'
  SMTP_SSL        = 'false'
  SMTP_USERNAME   = $Account
  SMTP_PASSWORD   = $plain
  EMAIL_FROM      = "Mohamed Abdrabou.ai <$Account>"
  NOTIFY_EMAIL_TO = $NotifyTo
}
$lines = if (Test-Path $envFile) { @(Get-Content $envFile) } else { @('# Local development settings. Never commit this file.') }
foreach ($key in $values.Keys) {
  $lines = @($lines | Where-Object { $_ -notmatch "^\s*#?\s*$key\s*=" })
  $lines += "$key=$($values[$key])"
}
Set-Content -Path $envFile -Value $lines -Encoding utf8
Write-Host "Saved Gmail SMTP settings to $envFile (password not shown)."
Write-Host 'Next: cd backend; .venv\Scripts\python -m app.modules.notifications.cli test-email'
Write-Host 'Then restart the API so queued notifications are delivered.'
