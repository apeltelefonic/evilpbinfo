#!/usr/bin/env bash
# Genereaza testele (toate problemele sau doar cele date ca argumente) si verifica exemplele din enunturi.
#   bash build-tests.sh          -> toate
#   bash build-tests.sh 12 15    -> doar 12 si 15
set -e
ROOT="$(cd "$(dirname "$0")" && pwd)"
BIN="$ROOT/.build"; mkdir -p "$BIN"
cd "$ROOT/problems"
LIST="${*:-$(ls -d */)}"
# stivă mare pentru soluțiile recursive: pe Windows din linker, pe Linux din ulimit
case "$(uname -s)" in
  MINGW*|MSYS*|CYGWIN*) STACK="-Wl,--stack=268435456" ;;
  *) STACK=""; ulimit -s unlimited 2>/dev/null || true ;;
esac
for d in $LIST; do
  p="${d%/}"; [ -f "$p/gen.cpp" ] || continue
  # fără argumente: sar peste problemele neschimbate de la ultima generare (FORCE=1 le refac pe toate)
  if [ -z "$*" ] && [ "${FORCE:-0}" != 1 ] && [ -f "$p/tests/10.ok" ] && [ -f "$BIN/sol$p.exe" ] \
     && [ ! "$p/gen.cpp" -nt "$p/tests/10.ok" ] && [ ! "$p/sol.cpp" -nt "$p/tests/10.ok" ]; then
    continue
  fi
  echo "Problema $p..."
  g++ -O2 -std=c++17 -o "$BIN/gen$p.exe" "$p/gen.cpp"
  g++ -O2 -std=c++17 $STACK -o "$BIN/sol$p.exe" "$p/sol.cpp"
  rm -rf "$p/tests"; mkdir -p "$p/tests"
  for i in $(seq 1 10); do
    "$BIN/gen$p.exe" $i > "$p/tests/$i.in"
    "$BIN/sol$p.exe" < "$p/tests/$i.in" > "$p/tests/$i.ok"
  done
done
echo "Teste generate. Verific exemplele..."
if command -v node >/dev/null; then
  node "$ROOT/scripts/check-examples.js" $LIST
else
  powershell -NoProfile -ExecutionPolicy Bypass -File "$ROOT/check-examples.ps1" $LIST
fi
