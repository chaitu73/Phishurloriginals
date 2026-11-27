$envFile = Join-Path $PSScriptRoot '..\.env'
$supportedVariables = @(
    'DATABASE_URL',
    'DATABASE_DRIVER',
    'DATABASE_USERNAME',
    'DATABASE_PASSWORD',
    'JPA_DIALECT',
    'HIBERNATE_DDL_AUTO',
    'MAIL_HOST',
    'MAIL_PORT',
    'MAIL_USERNAME',
    'MAIL_PASSWORD',
    'MAIL_FROM',
    'MAIL_SMTP_AUTH',
    'MAIL_STARTTLS_ENABLE',
    'FRONTEND_BASE_URL'
)

if (Test-Path $envFile) {
    foreach ($line in Get-Content $envFile) {
        $entry = $line.Trim()
        if ([string]::IsNullOrWhiteSpace($entry) -or $entry.StartsWith('#')) {
            continue
        }

        if ($entry -match '^([A-Za-z_][A-Za-z0-9_]*)=(.*)$' -and $supportedVariables -contains $matches[1]) {
            $name = $matches[1]
            $value = $matches[2].Trim()
            if ($value.Length -ge 2 -and
                (($value.StartsWith('"') -and $value.EndsWith('"')) -or
                ($value.StartsWith("'") -and $value.EndsWith("'")))) {
                $value = $value.Substring(1, $value.Length - 2)
            }

            [Environment]::SetEnvironmentVariable($name, $value, 'Process')
        }
    }
}

Set-Location $PSScriptRoot
& (Join-Path $PSScriptRoot 'mvnw.cmd') 'spring-boot:run'
exit $LASTEXITCODE
