# Windows upload key for the publisher. The private key and password stay outside the checkout.
[CmdletBinding()]
param(
    [switch]$CreateKey,
    [string]$KeyDirectory = (Join-Path $env:LOCALAPPDATA 'Puzzley\PlayUpload'),
    [string]$InputBundle = (Join-Path $PSScriptRoot '..\out\puzzley-play-unsigned.aab'),
    [string]$OutputBundle = (Join-Path $PSScriptRoot '..\out\Puzzley-Play.aab')
)
$ErrorActionPreference = 'Stop'
if (-not $IsWindows -and $PSVersionTable.PSVersion.Major -ge 6) { throw 'Windows DPAPI is required.' }
if (-not (Get-Command jarsigner -ErrorAction SilentlyContinue)) {
    $env:PATH = (Join-Path $env:ProgramFiles 'Android\Android Studio\jbr\bin') + ';' + $env:PATH
}
foreach ($tool in 'keytool','jarsigner') { Get-Command $tool -ErrorAction Stop | Out-Null }
$key = Join-Path $KeyDirectory 'puzzley-upload.p12'
$secret = Join-Path $KeyDirectory 'password.dpapi'
$cert = Join-Path $KeyDirectory 'upload-certificate.pem'
$aliasName = 'puzzley-upload'
$inputPath = (Resolve-Path -LiteralPath $InputBundle).Path
if ([IO.Path]::GetFullPath($OutputBundle) -eq $inputPath) { throw 'Use a separate output file.' }
if ($CreateKey) {
    if (Test-Path -LiteralPath $KeyDirectory) { throw 'Upload directory already exists. Omit -CreateKey to reuse it.' }
    New-Item -ItemType Directory -Path $KeyDirectory | Out-Null
    $bytes = New-Object byte[] 36
    $rng = [Security.Cryptography.RandomNumberGenerator]::Create()
    try { $rng.GetBytes($bytes) } finally { $rng.Dispose() }
    $protected = ConvertTo-SecureString ([Convert]::ToBase64String($bytes)) -AsPlainText -Force
    [Array]::Clear($bytes,0,$bytes.Length)
    $protected | ConvertFrom-SecureString | Set-Content -LiteralPath $secret -Encoding ascii
}
$password = Get-Content -LiteralPath $secret | ConvertTo-SecureString
try {
    $env:PUZZLEY_SIGN_PASS = [Net.NetworkCredential]::new('', $password).Password
    if ($CreateKey) {
        keytool -genkeypair -keystore $key -storetype PKCS12 -alias $aliasName -storepass:env PUZZLEY_SIGN_PASS -keyalg RSA -keysize 3072 -validity 10000 -dname 'CN=Puzzley Play Upload'
        if ($LASTEXITCODE) { throw 'Upload key creation failed.' }
        keytool -exportcert -rfc -keystore $key -alias $aliasName -storepass:env PUZZLEY_SIGN_PASS -file $cert
        if ($LASTEXITCODE) { throw 'Public certificate export failed.' }
    }
    jarsigner -keystore $key -storetype PKCS12 -storepass:env PUZZLEY_SIGN_PASS -digestalg SHA-256 -sigalg SHA256withRSA -signedjar $OutputBundle $inputPath $aliasName
    if ($LASTEXITCODE) { throw 'Bundle signing failed.' }
    jarsigner -verify -strict -keystore $key -storepass:env PUZZLEY_SIGN_PASS $OutputBundle $aliasName
    if ($LASTEXITCODE) { throw 'Signature verification failed.' }
} finally {
    Remove-Item Env:PUZZLEY_SIGN_PASS -ErrorAction SilentlyContinue
    $password.Dispose()
}
Get-FileHash -LiteralPath $OutputBundle -Algorithm SHA256
