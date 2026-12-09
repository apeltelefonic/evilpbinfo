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

Problemele se adaugă pe loturi, pe capitole. Lotul 1: clasa a IX-a (#10–#26). Lotul 2: #27–#122, câte 2–4 probleme în fiecare capitol, de la clasa a IX-a până la grafuri, programare dinamică și Greedy (capitole noi: interclasare, ștergeri și inserări, matrice diverse, struct, stive și cozi, conexitate, arbori, Greedy).

## Identitate și răutăți

Site-ul are aspectul lui propriu (nu copiază pbinfo): `evilpbinfo.iad`, temă implicită **Iad** (obsidian, jar și sânge) și o temă luminoasă **Purgatoriu** (pergament), din comutatorul din subsol. Fonturi: Cinzel și Pirata One (Google Fonts).

| Răutate | Unde |
|---|---|
| Ochiul care urmărește cursorul + numărătoarea până la „judecata de apoi” (miezul nopții, când se schimbă problema zilei) | pagina principală |
| „Semnează pactul” în loc de autentificare, cu semnătura ta „în sânge” | bara de sus / pagina principală |
| Suflet rămas: scade cu fiecare evaluare, cu fiecare problemă nerezolvată și cu fiecare indiciu cerut | bara de sus, profil |
| Dificultatea minte; la hover apare adevărul | peste tot |
| Indicii inutile (−2% suflet fiecare) și reacție la Ctrl+V în editor | pagina problemei |
| Sentința: scor în inel, teste ca dale, contestație respinsă automat | pagina evaluării |
| Sala rușinii: ultimele evaluări cu 0 puncte sau CE | Infern → Sala rușinii |
| Pactul de cookies, cu butonul „Refuz” care fuge (refuzul e ignorat oricum) | prima vizită |
| Tastează `666` pe pagină | oriunde (nu într-un câmp de text) |

Animațiile (jar, ploaia de la 666, clipitul) se opresc dacă sistemul cere „reduce motion”.

## Plugin: Talking John Dog

Din **Pluginuri** (bara de sus) se „descarcă” Talking John Dog, un câine vorbitor care îți ține companie cât programezi. Totul rulează în browser (`public/john.js`, `public/john.css`), iar starea stă în `localStorage` (cheile `evilpb_john*`). Nu se descarcă nimic de fapt.

| Ce face John | Detalii |
|---|---|
| Apel video în colț | după descărcare te sună; dacă refuzi de două ori, răspunde singur. Fereastra se poate muta, micșora și închide (te sună iar după 30 s) |
| „Give full access of your device to Talking John Dog?” | o dată pe minut; blochează tot site-ul până alegi. „Don't allow” se micșorează la fiecare refuz, butoanele își schimbă locul la întâmplare, iar după 5 refuzuri trebuie să aștepți ca să-l poți apăsa |
| Linii ajutătoare | când apeși Enter în editor, uneori îți adaugă cod „util” (`#define true false`, `#define int long long`, `cerr << "woof\n";` …), marcat cu 🐶 |
| Evenimente la întâmplare (la 35–70 s) | latră și cutremură pagina, mănâncă o bucată de text, îngroapă un buton, linge ecranul, scrie pe tastatură, schimbă tema, face un selfie cu blitz, aleargă după minge, comandă pizza pe numele tău, îi „mestecă routerul”, sapă (derulează pagina), redenumește titlul în „Woof woof woof” |
| Comentarii | comentează pagina pe care intri și scorul primit |
| Voce | vorbește cu vocea sintetică a browserului; se oprește din pagina Pluginuri |
| Dezinstalare | merge, dar abia din a doua încercare, iar bara de progres dă înapoi |

---

Parodie făcută din drag. Nu are nicio legătură cu pbinfo.ro. Problemele și enunțurile sunt originale.
