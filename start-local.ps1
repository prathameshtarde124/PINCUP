$ErrorActionPreference = 'Stop'

function New-PincupSecret {
    $bytes = New-Object byte[] 32
    $generator = [System.Security.Cryptography.RandomNumberGenerator]::Create()
    try { $generator.GetBytes($bytes) }
    finally { $generator.Dispose() }
    [BitConverter]::ToString($bytes).Replace('-', '').ToLowerInvariant()
}

Push-Location -LiteralPath $PSScriptRoot
try {
    docker info --format '{{.ServerVersion}}'
    if ($LASTEXITCODE -ne 0) { throw 'Start Docker Desktop and wait for the engine to be ready.' }
    if (!(Test-Path -LiteralPath '.env.local')) {
        @(
            "POSTGRES_PASSWORD=$(New-PincupSecret)"
            "JWT_SECRET=$(New-PincupSecret)"
            "PINCUP_INVITE_CODE=$(New-PincupSecret)"
        ) | Set-Content -LiteralPath '.env.local' -Encoding ASCII
    }
    docker compose --env-file .env.local up --build -d --wait
    if ($LASTEXITCODE -ne 0) { throw 'PINCUP could not start. Check the Docker Compose logs.' }
    Write-Host 'Open http://localhost:3000/register to create a workspace.'
    Write-Host 'Use the PINCUP_INVITE_CODE value in .env.local as your setup code.'
}
finally { Pop-Location }
