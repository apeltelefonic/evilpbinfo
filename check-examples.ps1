# Verifica fiecare problema: exemplele din enunt trebuie sa fie exact ce afiseaza solutia oficiala,
# testul 1 trebuie sa fie exemplul 1, iar capitolul trebuie sa existe in capitole.json.
# Folosit de build-tests.sh (solutiile compilate sunt in .build/).
param([Parameter(ValueFromRemainingArguments = $true)][string[]]$Only)
$ErrorActionPreference = 'Stop'
$root = $PSScriptRoot
$pdir = Join-Path $root 'problems'
$bin = Join-Path $root '.build'
$utf8 = New-Object System.Text.UTF8Encoding $false
$ws = [char[]]@(' ', "`t", "`r", "`n")
function Get-Tok($s) { return [string]::Join(' ', ([string]$s).Split($ws, [StringSplitOptions]::RemoveEmptyEntries)) }

$chapters = @{}
foreach ($c in ([IO.File]::ReadAllText((Join-Path $pdir 'capitole.json'), $utf8) | ConvertFrom-Json).clase) {
    foreach ($g in $c.grupe) { foreach ($k in $g.capitole) { $chapters[$k.id] = $true } }
}

$dirs = @()
if ($Only) { $dirs = $Only | ForEach-Object { $_.TrimEnd('/', '\') } }
else { $dirs = Get-ChildItem $pdir -Directory | ForEach-Object { $_.Name } }

$bad = 0; $ids = @{}
foreach ($p in $dirs) {
    $json = Join-Path $pdir "$p\problem.json"
    if (-not (Test-Path $json)) { Write-Host "  #${p}: lipseste problem.json" -ForegroundColor Red; $bad++; continue }
    $meta = [IO.File]::ReadAllText($json, $utf8) | ConvertFrom-Json
    if ([string]$meta.id -ne $p) { Write-Host "  #${p}: id-ul din problem.json este $($meta.id)" -ForegroundColor Red; $bad++ }
    if (-not $chapters.ContainsKey([string]$meta.capitol)) { Write-Host "  #${p}: capitol necunoscut '$($meta.capitol)'" -ForegroundColor Red; $bad++ }
    foreach ($f in 'titlu', 'dificultate', 'poveste', 'cerinta', 'intrare', 'iesire', 'restrictii', 'exemple') {
        if (-not $meta.$f) { Write-Host "  #${p}: lipseste campul '$f'" -ForegroundColor Red; $bad++ }
    }
    $exe = Join-Path $bin "sol$p.exe"
    if (-not (Test-Path $exe)) { Write-Host "  #${p}: solutia nu e compilata ($exe)" -ForegroundColor Red; $bad++; continue }
    $i = 0
    foreach ($ex in $meta.exemple) {
        $i++
        $psi = New-Object Diagnostics.ProcessStartInfo $exe
        $psi.UseShellExecute = $false; $psi.RedirectStandardInput = $true; $psi.RedirectStandardOutput = $true; $psi.CreateNoWindow = $true
        $pr = [Diagnostics.Process]::Start($psi)
        $outTask = $pr.StandardOutput.ReadToEndAsync()
        $pr.StandardInput.Write([string]$ex.in + "`n"); $pr.StandardInput.Close()
        $pr.WaitForExit()
        $got = Get-Tok $outTask.Result; $want = Get-Tok $ex.out
        if ($got -ne $want) { Write-Host ("  #{0} exemplul {1}: enuntul zice '{2}', solutia afiseaza '{3}'" -f $p, $i, $want, $got) -ForegroundColor Red; $bad++ }
    }
    $t1 = Join-Path $pdir "$p\tests\1.in"
    if ((Test-Path $t1) -and (Get-Tok ([IO.File]::ReadAllText($t1))) -ne (Get-Tok $meta.exemple[0].in)) {
        Write-Host "  #${p}: testul 1 nu este exemplul 1" -ForegroundColor Yellow; $bad++
    }
}
if ($bad) { Write-Host "$bad probleme gasite." -ForegroundColor Red; exit 1 }
Write-Host ("Verificat {0} probleme: exemplele sunt corecte." -f $dirs.Count) -ForegroundColor Green
