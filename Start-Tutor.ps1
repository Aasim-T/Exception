$ErrorActionPreference = 'Stop'
Push-Location -LiteralPath $PSScriptRoot
$temporary = -not $env:GEMINI_API_KEY
try {
    if ($temporary) {
        $secret = Read-Host 'Enter Gemini API key for this session' -AsSecureString
        if ($secret.Length -eq 0) { throw 'A key is required for Gemini. Run node demo.mjs for local evidence mode.' }
        $env:GEMINI_API_KEY = [System.Net.NetworkCredential]::new('', $secret).Password
        $secret.Dispose()
    }
    node demo.mjs 5191 --tutor
} finally {
    if ($temporary) { Remove-Item Env:GEMINI_API_KEY -ErrorAction SilentlyContinue }
    Pop-Location
}
