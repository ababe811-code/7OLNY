@echo off
title Hawlni Setup
echo Installing Hawlni...
powershell -NoProfile -ExecutionPolicy Bypass -Command "$ErrorActionPreference = 'Stop'; $q = [char]34; $base = 'https://ababe811-code.github.io/7OLNY'; $d = Join-Path $env:TEMP 'hawlni-setup'; New-Item -ItemType Directory -Force -Path $d | Out-Null; Invoke-WebRequest -Uri ($base + '/hawlni-windows.msix') -OutFile (Join-Path $d 'hawlni.msix'); Invoke-WebRequest -Uri ($base + '/hawlni-pwainstaller.exe') -OutFile (Join-Path $d 'pwainstaller.exe'); $p = Start-Process -FilePath (Join-Path $d 'pwainstaller.exe') -ArgumentList ($q + (Join-Path $d 'hawlni.msix') + $q) -NoNewWindow -PassThru -Wait; if ($p.ExitCode -eq 0) { Write-Host 'Installed. Open Hawlni from the Start menu.' } else { Write-Host ('Installation failed, exit code ' + $p.ExitCode) }"
echo.
pause
