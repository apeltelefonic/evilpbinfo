#!/usr/bin/env bash
# Genereaza testele pentru toate problemele (necesita g++).
set -e
cd "$(dirname "$0")/problems"
BIN="${TMPDIR:-/tmp}/evilpb_build"; mkdir -p "$BIN"
LIST="${*:-$(ls -d */)}"
for d in $LIST; do
  d="${d%/}/"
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
echo "Gata."
