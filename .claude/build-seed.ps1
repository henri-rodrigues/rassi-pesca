# Gera supabase/seed.sql (produtos iniciais) a partir de assets/js/data.js, usando o Chrome headless.
# Uso: powershell -ExecutionPolicy Bypass -File .claude/build-seed.ps1
$ErrorActionPreference = "Stop"
$root = Split-Path $PSScriptRoot -Parent
$chrome = "C:\Program Files\Google\Chrome\Application\chrome.exe"
$prof = Join-Path $env:TEMP "rassi-seed-profile"
if (Test-Path $prof) { Remove-Item -Recurse -Force $prof }
$page = "file:///" + ((Join-Path $PSScriptRoot "gen-seed.html") -replace '\\', '/')
$dom = & $chrome --headless=new --disable-gpu --no-first-run "--user-data-dir=$prof" --allow-file-access-from-files --virtual-time-budget=5000 --dump-dom $page | Out-String
$m = [regex]::Match($dom, '(?s)<pre id="out">(.*?)</pre>')
if (-not $m.Success -or $m.Groups[1].Value.Trim() -eq "") { throw "O Chrome não gerou o SQL" }
Add-Type -AssemblyName System.Web
$sql = [System.Web.HttpUtility]::HtmlDecode($m.Groups[1].Value)
$out = Join-Path $root "supabase\seed.sql"
[IO.File]::WriteAllText($out, $sql, (New-Object System.Text.UTF8Encoding($false)))
"ok   $out  ($(([regex]::Matches($sql, '(?m)^  \(')).Count) produtos)"
