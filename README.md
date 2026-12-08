# evil pbinfo 😈

Arhivă de probleme parodică, cu evaluator C++ real. Unde soluțiile tale vin să moară.

## Pornire

Prima dată, generează testele (nu sunt în repo, au ~60 MB):

```bash
bash build-tests.sh
```

Apoi dublu-click pe `start.cmd`, sau:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File server.ps1
```

Apoi deschide http://localhost:6660/

Necesită doar `g++` (MSYS2/MinGW) — fără Node, fără Python.

## Structură

| Fișier / folder | Ce face |
|---|---|
| `server.ps1` | server HTTP local + evaluator (compilează cu `g++ -O2 -std=c++17`, rulează pe teste, limită de timp) |
| `public/` | site-ul (HTML/CSS/JS, fără framework) |
| `problems/<id>/problem.json` | enunțul problemei |
| `problems/<id>/sol.cpp`, `gen.cpp` | soluția oficială și generatorul de teste |
| `problems/<id>/tests/` | testele (`1.in`/`1.ok` … `10.in`/`10.ok`) |
| `build-tests.sh` | regenerează testele (`bash build-tests.sh` sau `bash build-tests.sh 3 7`) |
| `data/` | evaluările și sursele trimise (se creează singur) |

## Adăugarea unei probleme

1. Creează `problems/10/` cu `problem.json` (copiază unul existent), `sol.cpp` (citește de la tastatură) și `gen.cpp` (primește numărul testului ca argument, scrie testul pe ecran; testul 1 = exemplul).
2. Rulează `bash build-tests.sh 10`.
3. Repornește serverul.

Câmpul `"fisier"` din `problem.json`: gol = tastatură/ecran, altfel numele fișierelor (`"oglinda"` → `oglinda.in`/`oglinda.out`).

## Limitări

- Memoria nu este limitată.
- Codul trimis rulează direct pe calculatorul tău, fără sandbox. Serverul ascultă doar pe `localhost`; nu-l expune pe internet.

---

Parodie făcută din drag. Nu are nicio legătură cu pbinfo.ro. Problemele și enunțurile sunt originale.
