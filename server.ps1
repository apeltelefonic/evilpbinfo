# evil pbinfo - server local + evaluator C++ (g++)
# Pornire: powershell -NoProfile -ExecutionPolicy Bypass -File server.ps1
# (fisier ASCII intentionat: Windows PowerShell 5.1 strica diacriticele fara BOM)
param([int]$Port = 6660)
$ErrorActionPreference = 'Stop'

$Root        = $PSScriptRoot
$PublicDir   = [IO.Path]::GetFullPath((Join-Path $Root 'public'))
$ProblemsDir = Join-Path $Root 'problems'
$DataDir     = Join-Path $Root 'data'
$SourcesDir  = Join-Path $DataDir 'surse'
$SubsFile    = Join-Path $DataDir 'evaluari.json'
$PluginsDir  = Join-Path $DataDir 'pluginuri'
$Utf8        = New-Object System.Text.UTF8Encoding $false
New-Item -ItemType Directory -Force -Path $SourcesDir | Out-Null
New-Item -ItemType Directory -Force -Path $PluginsDir | Out-Null
# Cand consola e UTF-8, .NET scrie un BOM (EF BB BF) la inceputul stdin-ului fiecarui program evaluat,
# iar cin/scanf se blocheaza in el. Codificarea fara BOM previne asta.
try { [Console]::InputEncoding = $Utf8 } catch { }

# ---------- g++ ----------
$GPP = $null
$cmd = Get-Command g++ -ErrorAction SilentlyContinue
if ($cmd) { $GPP = $cmd.Source }
else {
    foreach ($c in 'C:\msys64\ucrt64\bin\g++.exe', 'C:\msys64\mingw64\bin\g++.exe', 'C:\MinGW\bin\g++.exe') {
        if (Test-Path $c) { $GPP = $c; break }
    }
}
if (-not $GPP) { Write-Host 'Nu gasesc g++. Instaleaza MSYS2/MinGW si adauga-l in PATH.' -ForegroundColor Red; exit 1 }
$env:PATH = (Split-Path $GPP) + ';' + $env:PATH

# ---------- capitole ----------
$ChaptersFile = Join-Path $ProblemsDir 'capitole.json'
$ChaptersJson = [IO.File]::ReadAllText($ChaptersFile, $Utf8)
$Chapters = @{}
foreach ($cls in ($ChaptersJson | ConvertFrom-Json).clase) {
    foreach ($g in $cls.grupe) {
        foreach ($c in $g.capitole) {
            $Chapters[$c.id] = @{ clasa = $cls.clasa; grupa = $g.id; grupaTitlu = $g.titlu; capitolTitlu = $c.titlu }
        }
    }
}

# ---------- probleme ----------
$Problems = @{}
foreach ($dir in Get-ChildItem $ProblemsDir -Directory) {
    $json = Join-Path $dir.FullName 'problem.json'
    if (-not (Test-Path $json)) { continue }
    $meta = [IO.File]::ReadAllText($json, $Utf8) | ConvertFrom-Json
    $ch = $Chapters[[string]$meta.capitol]
    if (-not $ch) { Write-Host ("Problema {0}: capitol necunoscut '{1}'" -f $meta.id, $meta.capitol) -ForegroundColor Yellow; continue }
    foreach ($k in 'clasa', 'grupa', 'grupaTitlu', 'capitolTitlu') {
        $meta | Add-Member -NotePropertyName $k -NotePropertyValue $ch[$k] -Force
    }
    $testDir = Join-Path $dir.FullName 'tests'
    $tests = New-Object System.Collections.ArrayList
    if (Test-Path $testDir) {
        foreach ($f in (Get-ChildItem $testDir -Filter *.in | Sort-Object { [int]$_.BaseName })) {
            [void]$tests.Add(@{ in = $f.FullName; ok = [IO.Path]::ChangeExtension($f.FullName, '.ok') })
        }
    }
    $Problems[[int]$meta.id] = @{ meta = $meta; tests = $tests }
}
Write-Host ("Probleme incarcate: " + $Problems.Count)

# ---------- evaluari ----------
$Subs = New-Object System.Collections.ArrayList
if (Test-Path $SubsFile) {
    $loaded = [IO.File]::ReadAllText($SubsFile, $Utf8) | ConvertFrom-Json
    foreach ($s in $loaded) { [void]$Subs.Add($s) }
}
function Save-Subs {
    $json = ConvertTo-Json -InputObject @($Subs.ToArray()) -Depth 8 -Compress
    if ($Subs.Count -eq 0) { $json = '[]' }
    [IO.File]::WriteAllText($SubsFile, $json, $Utf8)
}

# ---------- rulare proces cu limita de timp ----------
function Invoke-Proc([string]$exe, [string]$arguments, [string]$cwd, [string]$stdin, [int]$timeoutMs) {
    $psi = New-Object System.Diagnostics.ProcessStartInfo
    $psi.FileName = $exe
    $psi.Arguments = $arguments
    $psi.WorkingDirectory = $cwd
    $psi.UseShellExecute = $false
    $psi.CreateNoWindow = $true
    $psi.RedirectStandardInput = $true
    $psi.RedirectStandardOutput = $true
    $psi.RedirectStandardError = $true
    # codificare explicita: fara consola, Windows poate alege alta codificare si intrarea ajunge stricata
    $psi.StandardOutputEncoding = $Utf8
    $psi.StandardErrorEncoding = $Utf8
    $p = New-Object System.Diagnostics.Process
    $p.StartInfo = $psi
    $sw = [Diagnostics.Stopwatch]::StartNew()
    [void]$p.Start()
    $outTask = $p.StandardOutput.ReadToEndAsync()
    $errTask = $p.StandardError.ReadToEndAsync()
    try {
        $inStream = $p.StandardInput.BaseStream
        if ($stdin) {
            $bytes = $Utf8.GetBytes($stdin)
            $w = $inStream.WriteAsync($bytes, 0, $bytes.Length)
            [void]$w.Wait($timeoutMs)
        }
        $inStream.Close()
    } catch { }
    $remaining = [Math]::Max(1, $timeoutMs - [int]$sw.ElapsedMilliseconds)
    $done = $p.WaitForExit($remaining)
    $sw.Stop()
    if (-not $done) { try { $p.Kill() } catch { }; [void]$p.WaitForExit(5000) }
    else { $p.WaitForExit() }
    $out = ''; $err = ''
    try { if ($outTask.Wait(3000)) { $out = $outTask.Result } } catch { }
    try { if ($errTask.Wait(3000)) { $err = $errTask.Result } } catch { }
    $code = -1
    if ($done) { $code = $p.ExitCode }
    $p.Dispose()
    return @{ timedOut = (-not $done); exit = $code; out = $out; err = $err; ms = [int]$sw.ElapsedMilliseconds }
}

$WsChars = [char[]]@(' ', "`t", "`r", "`n")
function Get-Tokens([string]$s) {
    if ($null -eq $s) { return '' }
    return [string]::Join(' ', $s.Split($WsChars, [StringSplitOptions]::RemoveEmptyEntries))
}

function Limit-Text([string]$s, [int]$max) {
    if ($null -eq $s) { return '' }
    if ($s.Length -gt $max) { return $s.Substring(0, $max) + "`n[...]" }
    return $s
}

# ---------- evaluator ----------
function Invoke-Judge($prob, [string]$src) {
    $work = Join-Path ([IO.Path]::GetTempPath()) ('evilpb_' + [guid]::NewGuid().ToString('N'))
    New-Item -ItemType Directory -Path $work | Out-Null
    try {
        [IO.File]::WriteAllText((Join-Path $work 'sursa.cpp'), $src, $Utf8)
        $c = Invoke-Proc $GPP '-O2 -std=c++17 -static -Wl,--stack=268435456 -o sol.exe sursa.cpp' $work $null 60000
        $exe = Join-Path $work 'sol.exe'
        if ($c.timedOut -or $c.exit -ne 0 -or -not (Test-Path $exe)) {
            $log = $c.err -replace [regex]::Escape($work + '\'), ''
            if ($c.timedOut) { $log = 'Compilarea a durat prea mult.' }
            return @{ compilat = $false; log = (Limit-Text $log 4000); scor = 0; teste = @() }
        }
        $meta = $prob.meta
        $limitMs = [int]([double]$meta.timp * 1000)
        $fisier = [string]$meta.fisier
        $inName = $null; $outName = $null
        if ($fisier) { $inName = Join-Path $work ($fisier + '.in'); $outName = Join-Path $work ($fisier + '.out') }

        # incalzire: Windows Defender scaneaza executabilul la prima rulare
        [void](Invoke-Proc $exe '' $work '' 3000)

        $results = New-Object System.Collections.ArrayList
        $n = $prob.tests.Count
        $passed = 0
        $nr = 0
        foreach ($t in $prob.tests) {
            $nr++
            $inText = [IO.File]::ReadAllText($t.in)
            if ($fisier) {
                [IO.File]::WriteAllText($inName, $inText)
                if (Test-Path $outName) { Remove-Item $outName -Force }
                $r = Invoke-Proc $exe '' $work '' ($limitMs + 400)
            } else {
                $r = Invoke-Proc $exe '' $work $inText ($limitMs + 400)
            }
            $verdict = 'OK'
            if ($r.timedOut -or $r.ms -gt ($limitMs + 150)) { $verdict = 'TLE' }
            elseif ($r.exit -ne 0) { $verdict = 'RE' }
            else {
                $got = $r.out
                if ($fisier) {
                    if (Test-Path $outName) { $got = [IO.File]::ReadAllText($outName) } else { $got = $null }
                }
                if ($null -eq $got) { $verdict = 'MISSING' }
                elseif ((Get-Tokens $got) -ne (Get-Tokens ([IO.File]::ReadAllText($t.ok)))) { $verdict = 'WA' }
            }
            if ($verdict -eq 'OK') { $passed++ }
            $ms = [Math]::Min($r.ms, $limitMs + 400)
            [void]$results.Add(@{ nr = $nr; verdict = $verdict; ms = $ms; exit = $r.exit; puncte = $(if ($verdict -eq 'OK') { [int](100 / $n) } else { 0 }) })
        }
        $score = 0
        if ($n -gt 0) { $score = [int][Math]::Round(100.0 * $passed / $n) }
        return @{ compilat = $true; log = (Limit-Text $c.err 2000); scor = $score; teste = $results.ToArray() }
    } finally {
        Remove-Item $work -Recurse -Force -ErrorAction SilentlyContinue
    }
}

# ---------- HTTP ----------
function Send-Bytes($ctx, [byte[]]$bytes, [string]$type, [int]$code) {
    $res = $ctx.Response
    $res.StatusCode = $code
    $res.ContentType = $type
    $res.Headers['Cache-Control'] = 'no-store'
    $res.ContentLength64 = $bytes.Length
    if ($ctx.Request.HttpMethod -ne 'HEAD') { $res.OutputStream.Write($bytes, 0, $bytes.Length) }
    $res.OutputStream.Close()
}
function Send-Json($ctx, $obj, [int]$code = 200) {
    $json = ConvertTo-Json -InputObject $obj -Depth 12 -Compress
    Send-Bytes $ctx ($Utf8.GetBytes($json)) 'application/json; charset=utf-8' $code
}
function Send-Error($ctx, [string]$msg, [int]$code) { Send-Json $ctx @{ error = $msg } $code }

$Mime = @{ '.html' = 'text/html; charset=utf-8'; '.css' = 'text/css; charset=utf-8'; '.js' = 'application/javascript; charset=utf-8';
           '.svg' = 'image/svg+xml'; '.png' = 'image/png'; '.ico' = 'image/x-icon'; '.json' = 'application/json; charset=utf-8' }

# starea pluginurilor (John, Verity) pe cont: un fisier JSON pe utilizator, cu numele in hex
# (Windows nu face diferenta intre "Ana" si "ana", site-ul da)
function Get-PluginFile([string]$name) {
    $hex = -join ($Utf8.GetBytes($name) | ForEach-Object { $_.ToString('x2') })
    return (Join-Path $PluginsDir "$hex.json")
}

function Get-SubSummary($s) {
    return @{ id = $s.id; user = $s.user; problema = $s.problema; titlu = $s.titlu; scor = $s.scor; compilat = $s.compilat; data = $s.data }
}

function Get-ProblemList {
    $list = New-Object System.Collections.ArrayList
    foreach ($id in ($Problems.Keys | Sort-Object)) {
        $m = $Problems[$id].meta
        $mine = @($Subs | Where-Object { $_.problema -eq $id })
        $full = @($mine | Where-Object { $_.scor -eq 100 })
        [void]$list.Add(@{ id = $m.id; titlu = $m.titlu; dificultate = $m.dificultate; capitol = $m.capitol; capitolTitlu = $m.capitolTitlu;
                           grupa = $m.grupa; grupaTitlu = $m.grupaTitlu; clasa = $m.clasa; cerinta = $m.cerinta;
                           fisier = $m.fisier; autor = $m.autor; evaluari = $mine.Count; corecte = $full.Count })
    }
    return , $list.ToArray()
}

function Get-Ranking {
    $byUser = @{}
    foreach ($s in $Subs) {
        if (-not $byUser.ContainsKey($s.user)) { $byUser[$s.user] = @{ best = @{}; count = 0 } }
        $u = $byUser[$s.user]
        $u.count++
        $key = [string]$s.problema
        if (-not $u.best.ContainsKey($key) -or $u.best[$key] -lt $s.scor) { $u.best[$key] = [int]$s.scor }
    }
    $rows = New-Object System.Collections.ArrayList
    foreach ($name in $byUser.Keys) {
        $u = $byUser[$name]
        $pts = 0; $solved = 0
        foreach ($v in $u.best.Values) { $pts += $v; if ($v -eq 100) { $solved++ } }
        [void]$rows.Add(@{ user = $name; puncte = $pts; rezolvate = $solved; incercate = $u.best.Count; evaluari = $u.count })
    }
    $sorted = @($rows | Sort-Object -Property @{ Expression = { $_.puncte }; Descending = $true }, @{ Expression = { $_.evaluari }; Descending = $false })
    return , $sorted
}

function Handle-Request($ctx) {
    $req = $ctx.Request
    $path = $req.Url.AbsolutePath
    $method = $req.HttpMethod

    if ($path -eq '/api/probleme' -and $method -eq 'GET') { Send-Json $ctx (Get-ProblemList); return }

    if ($path -match '^/api/probleme/(\d+)$' -and $method -eq 'GET') {
        $id = [int]$Matches[1]
        if (-not $Problems.ContainsKey($id)) { Send-Error $ctx 'Problema nu exista. Ca si sansele tale.' 404; return }
        $p = $Problems[$id]
        $mine = @($Subs | Where-Object { $_.problema -eq $id })
        Send-Json $ctx @{ problema = $p.meta; teste = $p.tests.Count; evaluari = $mine.Count; corecte = @($mine | Where-Object { $_.scor -eq 100 }).Count }
        return
    }

    if ($path -eq '/api/evaluari' -and $method -eq 'POST') {
        $reader = New-Object IO.StreamReader($req.InputStream, $Utf8)
        $body = $reader.ReadToEnd(); $reader.Close()
        $data = $body | ConvertFrom-Json
        $user = [string]$data.user
        $pid_ = [int]$data.problema
        $src = [string]$data.sursa
        if ($user -notmatch '^[A-Za-z0-9_.\-]{2,24}$') { Send-Error $ctx 'Utilizator invalid.' 400; return }
        if (-not $Problems.ContainsKey($pid_)) { Send-Error $ctx 'Problema nu exista.' 404; return }
        if ([string]::IsNullOrWhiteSpace($src)) { Send-Error $ctx 'Sursa e goala. Ca si capul tau.' 400; return }
        if ($src.Length -gt 65536) { Send-Error $ctx 'Sursa depaseste 64 KB.' 400; return }

        $started = Get-Date
        Write-Host ("[{0:HH:mm:ss}] evaluez #{1} pentru {2}..." -f $started, $pid_, $user) -NoNewline
        $res = Invoke-Judge $Problems[$pid_] $src
        Write-Host (" {0} puncte" -f $res.scor)

        $id = 1
        if ($Subs.Count -gt 0) { $id = [int]($Subs[$Subs.Count - 1].id) + 1 }
        $sub = [pscustomobject]@{
            id = $id; user = $user; problema = $pid_; titlu = $Problems[$pid_].meta.titlu
            scor = $res.scor; compilat = $res.compilat; log = $res.log; teste = @($res.teste)
            data = (Get-Date).ToString('yyyy-MM-ddTHH:mm:ss'); lungime = $src.Length
        }
        [IO.File]::WriteAllText((Join-Path $SourcesDir ("$id.cpp")), $src, $Utf8)
        [void]$Subs.Add($sub)
        Save-Subs
        $out = @{}
        foreach ($prop in $sub.PSObject.Properties) { $out[$prop.Name] = $prop.Value }
        $out.sursa = $src
        Send-Json $ctx $out
        return
    }

    if ($path -eq '/api/evaluari' -and $method -eq 'GET') {
        $u = $req.QueryString['user']; $pr = $req.QueryString['problema']
        $list = New-Object System.Collections.ArrayList
        for ($i = $Subs.Count - 1; $i -ge 0 -and $list.Count -lt 100; $i--) {
            $s = $Subs[$i]
            if ($u -and $s.user -ne $u) { continue }
            if ($pr -and [string]$s.problema -ne $pr) { continue }
            [void]$list.Add((Get-SubSummary $s))
        }
        Send-Json $ctx ($list.ToArray())
        return
    }

    if ($path -match '^/api/evaluari/(\d+)$' -and $method -eq 'GET') {
        $id = [int]$Matches[1]
        $s = $Subs | Where-Object { $_.id -eq $id } | Select-Object -First 1
        if (-not $s) { Send-Error $ctx 'Evaluarea nu exista.' 404; return }
        $out = @{}
        foreach ($prop in $s.PSObject.Properties) { $out[$prop.Name] = $prop.Value }
        $srcPath = Join-Path $SourcesDir ("$id.cpp")
        $out.sursa = $(if (Test-Path $srcPath) { [IO.File]::ReadAllText($srcPath, $Utf8) } else { '' })
        Send-Json $ctx $out
        return
    }

    if ($path -eq '/api/clasament' -and $method -eq 'GET') { Send-Json $ctx (Get-Ranking); return }

    if ($path -eq '/api/capitole' -and $method -eq 'GET') {
        Send-Bytes $ctx ($Utf8.GetBytes($ChaptersJson)) 'application/json; charset=utf-8' 200
        return
    }

    if ($path -match '^/api/utilizatori/([A-Za-z0-9_.\-]{1,24})$' -and $method -eq 'GET') {
        $name = $Matches[1]
        $mine = @($Subs | Where-Object { $_.user -eq $name })
        $best = @{}
        foreach ($s in $mine) {
            $key = [string]$s.problema
            if (-not $best.ContainsKey($key) -or $best[$key] -lt $s.scor) { $best[$key] = [int]$s.scor }
        }
        $rank = Get-Ranking
        $loc = 0
        for ($i = 0; $i -lt $rank.Count; $i++) { if ($rank[$i].user -eq $name) { $loc = $i + 1; break } }
        $pts = 0; foreach ($v in $best.Values) { $pts += $v }
        $first = $null; if ($mine.Count -gt 0) { $first = $mine[0].data }
        Send-Json $ctx @{ user = $name; evaluari = $mine.Count; scoruri = $best; puncte = $pts; loc = $loc;
                          rezolvate = @($best.Values | Where-Object { $_ -eq 100 }).Count; incercate = $best.Count; primaEvaluare = $first }
        return
    }

    if ($path -eq '/api/statistici' -and $method -eq 'GET') {
        $users = @($Subs | ForEach-Object { $_.user } | Sort-Object -Unique)
        Send-Json $ctx @{ probleme = $Problems.Count; evaluari = $Subs.Count; utilizatori = $users.Count;
                          corecte = @($Subs | Where-Object { $_.scor -eq 100 }).Count }
        return
    }

    if ($path -match '^/api/pluginuri/([A-Za-z0-9_.\-]{2,24})$') {
        $file = Get-PluginFile $Matches[1]
        if ($method -eq 'GET') {
            $json = '{}'
            if (Test-Path $file) { $json = [IO.File]::ReadAllText($file, $Utf8) }
            Send-Bytes $ctx ($Utf8.GetBytes($json)) 'application/json; charset=utf-8' 200
            return
        }
        if ($method -ne 'PUT') { Send-Error $ctx 'Metoda nepermisa.' 405; return }
        $reader = New-Object IO.StreamReader($req.InputStream, $Utf8)
        $body = $reader.ReadToEnd(); $reader.Close()
        if ($body.Length -gt 16384 -or -not $body.TrimStart().StartsWith('{')) { Send-Error $ctx 'Cerere invalida.' 400; return }
        try { $null = $body | ConvertFrom-Json } catch { Send-Error $ctx 'Cerere invalida.' 400; return }
        [IO.File]::WriteAllText($file, $body, $Utf8)
        Send-Bytes $ctx ($Utf8.GetBytes($body)) 'application/json; charset=utf-8' 200
        return
    }

    if ($path.StartsWith('/api/')) { Send-Error $ctx 'Ruta necunoscuta.' 404; return }

    # fisiere statice
    if ($method -ne 'GET' -and $method -ne 'HEAD') { Send-Error $ctx 'Metoda nepermisa.' 405; return }
    $rel = [Uri]::UnescapeDataString($path.TrimStart('/'))
    if ($rel -eq '') { $rel = 'index.html' }
    $full = [IO.Path]::GetFullPath((Join-Path $PublicDir $rel))
    if (-not $full.StartsWith($PublicDir, [StringComparison]::OrdinalIgnoreCase) -or -not (Test-Path $full -PathType Leaf)) {
        $full = Join-Path $PublicDir 'index.html'
    }
    $ext = [IO.Path]::GetExtension($full).ToLower()
    $type = $Mime[$ext]; if (-not $type) { $type = 'application/octet-stream' }
    Send-Bytes $ctx ([IO.File]::ReadAllBytes($full)) $type 200
}

$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add("http://localhost:$Port/")
$listener.Start()
Write-Host ""
Write-Host "  evil pbinfo ruleaza pe http://localhost:$Port/" -ForegroundColor Red
Write-Host "  (Ctrl+C ca sa opresti iadul)" -ForegroundColor DarkGray
Write-Host ""
try {
    while ($listener.IsListening) {
        $task = $listener.GetContextAsync()
        while (-not $task.AsyncWaitHandle.WaitOne(300)) { }
        $ctx = $task.GetAwaiter().GetResult()
        try { Handle-Request $ctx }
        catch {
            Write-Host ("Eroare: " + $_.Exception.Message) -ForegroundColor Yellow
            try { Send-Error $ctx ('Eroare interna: ' + $_.Exception.Message) 500 } catch { }
        }
    }
} finally {
    $listener.Stop()
}
