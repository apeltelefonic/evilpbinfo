# evil pbinfo 😈

Arhivă de probleme parodică, cu evaluator C++ real. Unde soluțiile tale vin să moară.

## Online (server Linux)

Serverul de producție este `server.js` (Node.js, fără dependențe npm). Fiecare compilare și fiecare test rulează în sandbox-ul
[isolate](https://github.com/ioi/isolate): limite de timp și memorie, fără rețea, fără acces la fișierele serverului.
Evaluările trec printr-o coadă, așa că site-ul rămâne rapid chiar dacă mulți trimit deodată.

Instalare sau actualizare pe un server Ubuntu 24.04 (o singură comandă, se poate rula oricând din nou):

```bash
curl -fsSL https://raw.githubusercontent.com/apeltelefonic/evilpbinfo/main/deploy/setup.sh | sudo SITE_ADDR=<ip sau www.domeniu> bash
```

Scriptul instalează g++, Node.js, isolate și Caddy, aduce codul în `/opt/evilpbinfo`, generează testele și pornește
serviciul `evilpbinfo` (doar local, pe `127.0.0.1:3000`). Caddy stă în față pe porturile 80/443: ia singur certificatul
HTTPS de la Let's Encrypt și redirecționează `http` spre `https`. Evaluările se păstrează în `/var/lib/evilpbinfo`.

- `SITE_ADDR` se dă o singură dată; scriptul îl ține minte în `/etc/evilpbinfo-site`. La actualizări ajunge `sudo bash /opt/evilpbinfo/deploy/setup.sh`.
- Pentru o adresă IP se folosește profilul Let's Encrypt `shortlived` (certificat de ~6 zile, reînnoit automat).
- Pentru `www.domeniu`, varianta fără `www` redirecționează spre ea. Înainte, înregistrările DNS de tip A pentru `@` și `www` trebuie să arate spre server.

- loguri: `journalctl -u evilpbinfo -f`
- setări suplimentare (de ex. `TIME_FACTOR=2` pe un server lent): în `/etc/evilpbinfo.env`, apoi `sudo systemctl restart evilpbinfo`
- verificare că toate soluțiile oficiale iau 100: `node scripts/check-judge.js --url http://127.0.0.1`

## Local (Windows)

Prima dată, generează testele (nu sunt în repo, au ~60 MB):

```bash
bash build-tests.sh
```

Apoi dublu-click pe `start.cmd` și deschide http://localhost:6660/. Varianta locală (`server.ps1`) are nevoie doar de `g++`
(MSYS2/MinGW), dar rulează codul trimis **fără sandbox** și nu verifică memoria, deci e doar pentru tine, nu pentru internet.
Dacă ai Node.js, poți porni și `node server.js` (tot fără sandbox pe Windows, doar pe `localhost`).

## Structură

| Fișier / folder | Ce face |
|---|---|
| `server.js` | serverul de producție: API, coadă de evaluare, evaluator cu isolate |
| `server.ps1`, `start.cmd` | server local pentru Windows, fără sandbox |
| `deploy/` | `setup.sh` (instalare pe server) și serviciul systemd |
| `public/` | site-ul (Bootstrap 5 din CDN + JS simplu, fără build) |
| `problems/capitole.json` | clasele, categoriile și subcategoriile (capitolele) |
| `problems/<id>/problem.json` | enunțul problemei |
| `problems/<id>/sol.cpp`, `gen.cpp` | soluția oficială și generatorul de teste |
| `problems/<id>/tests/` | testele (`1.in`/`1.ok` … `10.in`/`10.ok`), generate |
| `build-tests.sh` | regenerează testele (`bash build-tests.sh` sau `bash build-tests.sh 3 7`) și verifică exemplele |
| `scripts/check-examples.js`, `check-examples.ps1` | exemplele din enunț trebuie să fie exact ce afișează soluția oficială |
| `scripts/check-judge.js`, `check-judge.ps1` | fiecare soluție oficială trebuie să ia 100 la evaluator |

## Adăugarea unei probleme

1. Creează `problems/<id>/` cu:
   - `problem.json` (copiază unul existent; `"capitol"` trebuie să fie un `id` din `capitole.json`);
   - `sol.cpp` — soluția oficială, citește **mereu** de la tastatură (și la problemele cu fișiere);
   - `gen.cpp` — primește numărul testului (1–10) ca argument și scrie testul pe ecran; testul 1 = exemplul 1.
2. Rulează `bash build-tests.sh <id>`. Dacă un exemplu din enunț nu se potrivește cu soluția, scriptul se oprește cu eroare.
3. Repornește serverul (pe server: `sudo bash deploy/setup.sh`).

Câmpul `"fisier"` din `problem.json`: gol = tastatură/ecran, altfel numele fișierelor (`"oglinda"` → `oglinda.in`/`oglinda.out`).

Problemele se adaugă pe loturi, pe capitole. Lotul 1: clasa a IX-a (#10–#26).

---

Parodie făcută din drag. Nu are nicio legătură cu pbinfo.ro. Problemele și enunțurile sunt originale.
