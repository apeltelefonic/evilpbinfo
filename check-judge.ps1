# Trimite solutia oficiala a fiecarei probleme la serverul pornit si verifica ca ia 100.
# Pentru problemele cu fisiere, adauga automat freopen (solutiile oficiale citesc de la tastatura).
#   powershell -File check-judge.ps1            -> toate problemele
#   powershell -File check-judge.ps1 12 15      -> doar 12 si 15
param([Parameter(ValueFromRemainingArguments = $true)][string[]]$Only)
$ErrorActionPreference = 'Stop'
$root = $PSScriptRoot
$pdir = Join-Path $root 'problems'
$base = 'http://localhost:6660/api'
$utf8 = New-Object System.Text.UTF8Encoding $false

$dirs = @()
if ($Only) { $dirs = $Only } else { $dirs = Get-ChildItem $pdir -Directory | Sort-Object { [int]$_.Name } | ForEach-Object { $_.Name } }
$bad = 0
foreach ($p in $dirs) {
    $meta = [IO.File]::ReadAllText((Join-Path $pdir "$p\problem.json"), $utf8) | ConvertFrom-Json
    $src = [IO.File]::ReadAllText((Join-Path $pdir "$p\sol.cpp"), $utf8)
    if ($meta.fisier) {
        $f = $meta.fisier
        $src = "#include <cstdio>`nstatic int _evilpb_io = (freopen(`"$f.in`", `"r`", stdin), freopen(`"$f.out`", `"w`", stdout), 0);`n" + $src
    }
    $body = @{ user = 'verificare'; problema = [int]$p; sursa = $src } | ConvertTo-Json -Compress
    $r = Invoke-RestMethod -Uri "$base/evaluari" -Method Post -ContentType 'application/json; charset=utf-8' -Body ($utf8.GetBytes($body)) -TimeoutSec 300
    $max = ($r.teste | Measure-Object -Property ms -Maximum).Maximum
    $line = "{0,3} {1,-22} scor {2,3}  timp maxim {3,4} ms  {4}" -f $p, $meta.titlu, $r.scor, $max, (($r.teste | ForEach-Object { $_.verdict }) -join ',')
    if ($r.scor -ne 100) { Write-Host $line -ForegroundColor Red; $bad++ }
    elseif ($max -gt 600) { Write-Host $line -ForegroundColor Yellow }
    else { Write-Host $line }
}
if ($bad) { Write-Host "$bad solutii oficiale NU iau 100." -ForegroundColor Red; exit 1 }
Write-Host 'Toate solutiile oficiale iau 100.' -ForegroundColor Green
