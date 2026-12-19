# Export the existing upload key under a separate password on a private offline drive.
[CmdletBinding()]
param([Parameter(Mandatory)][string]$DestinationDirectory)
$ErrorActionPreference = 'Stop'
if (-not $IsWindows -and $PSVersionTable.PSVersion.Major -ge 6) { throw 'Windows DPAPI is required.' }
if (-not (Get-Command keytool -ErrorAction SilentlyContinue)) {
    $env:PATH = (Join-Path $env:ProgramFiles 'Android\Android Studio\jbr\bin') + ';' + $env:PATH
}
Get-Command keytool -ErrorAction Stop | Out-Null
$folder = (Get-Item -LiteralPath $DestinationDirectory).FullName
$repo = (Get-Item -LiteralPath (Join-Path $PSScriptRoot '..')).FullName
if (($folder + '\').StartsWith($repo + '\', [StringComparison]::OrdinalIgnoreCase)) {
    throw 'Choose a private location outside the project.'
}
$dest = Join-Path $folder 'puzzley-upload-backup.p12'
if (Test-Path -LiteralPath $dest) { throw 'Backup already exists. Choose a new directory.' }
$source = Join-Path $env:LOCALAPPDATA 'Puzzley\PlayUpload'
$key = Join-Path $source 'puzzley-upload.p12'
$secret = Get-Content -LiteralPath (Join-Path $source 'password.dpapi') | ConvertTo-SecureString
try {
    $first = Read-Host 'New backup password (20+ random ASCII characters)' -AsSecureString
    $second = Read-Host 'Confirm backup password' -AsSecureString
    $env:PUZZLEY_BACKUP_PASS = [Net.NetworkCredential]::new('', $first).Password
    if ($env:PUZZLEY_BACKUP_PASS -cnotmatch '^[!-~]{20,}$' -or
        $env:PUZZLEY_BACKUP_PASS -cne [Net.NetworkCredential]::new('', $second).Password) {
        throw 'Passwords must match and use 20+ printable ASCII characters without spaces.'
    }
    $env:PUZZLEY_SOURCE_PASS = [Net.NetworkCredential]::new('', $secret).Password
    $aliasName = 'puzzley-upload'
    $original = keytool -exportcert -rfc -keystore $key -storepass:env PUZZLEY_SOURCE_PASS -alias $aliasName
    if ($LASTEXITCODE) { throw 'Cannot read upload certificate.' }
    keytool -importkeystore -srckeystore $key -srcstoretype PKCS12 -srcstorepass:env PUZZLEY_SOURCE_PASS -srcalias $aliasName -destkeystore $dest -deststoretype PKCS12 -deststorepass:env PUZZLEY_BACKUP_PASS -destkeypass:env PUZZLEY_BACKUP_PASS
    if ($LASTEXITCODE) { throw 'Could not create backup.' }
    $copy = keytool -exportcert -rfc -keystore $dest -storepass:env PUZZLEY_BACKUP_PASS -alias $aliasName
    if ($LASTEXITCODE -or ($original -join '') -cne ($copy -join '')) { throw 'Backup verification failed.' }
    Write-Output "Verified upload certificate in $dest"
} finally {
    Remove-Item Env:PUZZLEY_SOURCE_PASS,Env:PUZZLEY_BACKUP_PASS -ErrorAction SilentlyContinue
    foreach ($value in $secret,$first,$second) { if ($value) { $value.Dispose() } }
}
