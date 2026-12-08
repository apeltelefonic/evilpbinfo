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
| `public/` | site-ul (Bootstrap 5 din CDN + JS simplu, fără build) |
| `problems/capitole.json` | clasele, categoriile și subcategoriile (capitolele) |
| `problems/<id>/problem.json` | enunțul problemei |
| `problems/<id>/sol.cpp`, `gen.cpp` | soluția oficială și generatorul de teste |
| `problems/<id>/tests/` | testele (`1.in`/`1.ok` … `10.in`/`10.ok`) |
| `build-tests.sh` | regenerează testele (`bash build-tests.sh` sau `bash build-tests.sh 3 7`) și verifică exemplele |
| `check-examples.ps1` | verifică că exemplele din enunț sunt exact ce afișează soluția oficială |
| `data/` | evaluările și sursele trimise (se creează singur) |

## Adăugarea unei probleme

1. Creează `problems/<id>/` cu:
   - `problem.json` (copiază unul existent; `"capitol"` trebuie să fie un `id` din `capitole.json`);
   - `sol.cpp` — soluția oficială, citește **mereu** de la tastatură (și la problemele cu fișiere);
   - `gen.cpp` — primește numărul testului (1–10) ca argument și scrie testul pe ecran; testul 1 = exemplul 1.
2. Rulează `bash build-tests.sh <id>`. Dacă un exemplu din enunț nu se potrivește cu soluția, scriptul se oprește cu eroare.
3. Repornește serverul.

Câmpul `"fisier"` din `problem.json`: gol = tastatură/ecran, altfel numele fișierelor (`"oglinda"` → `oglinda.in`/`oglinda.out`).

Problemele se adaugă pe loturi, pe capitole. Lotul 1: clasa a IX-a (#10–#26).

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

## Limitări

- Memoria nu este limitată.
- Codul trimis rulează direct pe calculatorul tău, fără sandbox. Serverul ascultă doar pe `localhost`; nu-l expune pe internet.

---

Parodie făcută din drag. Nu are nicio legătură cu pbinfo.ro. Problemele și enunțurile sunt originale.
