#!/usr/bin/env bash
# Genereaza testele (toate problemele sau doar cele date ca argumente) si verifica exemplele din enunturi.
#   bash build-tests.sh          -> toate
#   bash build-tests.sh 12 15    -> doar 12 si 15
set -e
ROOT="$(cd "$(dirname "$0")" && pwd)"
BIN="$ROOT/.build"; mkdir -p "$BIN"
cd "$ROOT/problems"
LIST="${*:-$(ls -d */)}"
for d in $LIST; do
  p="${d%/}"; [ -f "$p/gen.cpp" ] || continue
  echo "Problema $p..."
  g++ -O2 -std=c++17 -o "$BIN/gen$p.exe" "$p/gen.cpp"
  g++ -O2 -std=c++17 -Wl,--stack=268435456 -o "$BIN/sol$p.exe" "$p/sol.cpp"
  rm -rf "$p/tests"; mkdir -p "$p/tests"
  for i in $(seq 1 10); do
    "$BIN/gen$p.exe" $i > "$p/tests/$i.in"
    "$BIN/sol$p.exe" < "$p/tests/$i.in" > "$p/tests/$i.ok"
  done
done
echo "Teste generate. Verific exemplele..."
powershell -NoProfile -ExecutionPolicy Bypass -File "$ROOT/check-examples.ps1" $LIST
