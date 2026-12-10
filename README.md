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

## Editorul de cod

Pe pagina problemei, sursa se scrie într-un editor adevărat ([CodeMirror 5](https://codemirror.net/5/), de pe jsDelivr, ca Bootstrap), cu tema „iad” (pe fond închis sau, în Purgatoriu, deschis):

- culori pentru C++ (cuvinte cheie, tipuri, variabile, numere, șiruri, comentarii, `#include`), numere de rând, rândul curent evidențiat, perechea parantezei evidențiată, blocuri `{ }` care se pot plia;
- **Tab** / **Shift+Tab** indentează și dezindentează (și pe mai multe rânduri selectate), Enter păstrează indentarea, Backspace în indentare șterge până la tab-ul anterior; parantezele și ghilimelele se închid singure;
- completare automată după două litere (cuvinte C++ și numele din codul tău), sau cu **Ctrl+Space**;
- **Ctrl+/** comentează rândurile, **Alt+↑/↓** mută rândul, **Shift+Alt+↓** îl duplică, **Shift+Alt+F** formatează tot codul, **Ctrl+S** salvează ciorna, **Ctrl+Enter** trimite;
- bara de stare: rândul și coloana, mărimea fontului (A− / A+), butonul de formatare și lista de scurtături. Editorul se poate mări trăgând de colț.

Ciorna se salvează singură în `localStorage` (câte una pentru fiecare problemă). Dacă CDN-ul nu răspunde, rămâne vechea casetă de text, cu numere de rând și Tab.

## Plugin: Talking John Dog

Din **Pluginuri** (bara de sus) se „descarcă” Talking John Dog, un câine vorbitor care îți ține companie cât programezi. Totul rulează în browser (`public/john.js`, `public/john-boss.js`, `public/john.css`). Nu se descarcă nimic de fapt (în afară de vocea neurală, dacă o folosești), iar „accesul la dispozitiv” e doar un număr.

**Pluginurile țin de cont.** Talking John Dog și Verity Checker se instalează doar dacă ești logat, iar starea lor (instalat sau nu, accesul lui John, refuzurile, vocile, setările, sugestiile lui Verity) stă pe server, la `GET/PUT /api/pluginuri/<nume>` (`public/pluginuri.js`). Serverul Node o ține în `data/pluginuri.json`, cel de Windows în `data/pluginuri/`. Intri cu alt nume: alt John (sau niciunul). Ieși din cont: John dispare până intri iar. Doar poziția ferestrei apelului rămâne în browser. Conturile n-au parolă, deci oricine intră cu numele tău îți vede și pluginurile. Un John sau un Verity instalat înainte, pe vremea când stăteau în `localStorage`, se mută singur pe primul cont care intră din acel browser.

| Ce face John | Detalii |
|---|---|
| Apel video în colț | după descărcare te sună; dacă refuzi de două ori, răspunde singur. Fereastra se poate muta, micșora și închide (te sună iar, cu atât mai repede cu cât are mai mult acces) |
| „Give full access of your device to Talking John Dog?” | o dată pe minut; blochează tot site-ul până alegi. Fiecare „Allow” îi dă 9–19% acces. „Don't allow” se micșorează la fiecare refuz, butoanele își schimbă locul, iar după 5 refuzuri trebuie să aștepți ca să-l poți apăsa |
| Vorbește și în timpul întrebării | te roagă, te amenință și reacționează când duci mouse-ul pe „Allow” sau pe „Don't allow” ori dai click pe lângă. Uneori, după un refuz, îl sună pe Tung Tung Sahur ca să se răzbune |
| Vorbește și când nu-l vezi | micșorat: tot în bulă; după ce închizi apelul: în notificări pe pagină; când pagina e ascunsă (alt tab, fereastră minimizată): cu vocea, în titlul tab-ului și, dacă pornești opțiunea din Pluginuri, în notificări pe desktop. Când revii, îți spune de câte ori a vorbit singur |
| Camera | butonul cu camera din apel (sau din Pluginuri) pornește camera ta reală. Imaginea e analizată doar în browser (luminozitate, mișcare, culoarea tricoului, fețe, unde browserul știe) și nu se trimite nicăieri. John comentează când stingi lumina, dai din mâini, stai nemișcat, pleci din cadru sau apare cineva lângă tine; la selfie face o poză-polaroid care rămâne doar pe ecran |
| Linii ajutătoare | când apeși Enter în editor, uneori îți adaugă cod „util” (`#define true false`, `#define int long long`, `cerr << "woof\n";` …), marcat cu 🐶 și evidențiat câteva secunde. Cu cât are mai mult acces, cu atât „ajută” mai des |
| Evenimente | la 35–70 s, iar cu mai mult acces de până la ~3,5 ori mai des (peste 75%, câte două odată). **De la început:** latră, mușcă din text, îngroapă un buton, linge ecranul, scrie pe tastatură, schimbă tema, selfie, minge, pizza, „mestecă routerul”, sapă, redenumește titlul. **De la 25%:** revopsește site-ul (Roz Barbie Infernal, Matrix, Windows 98, Galben Toxic), mănâncă enunțul problemei, urme de labe pe ecran, Comic Sans, butoane care se clatină. **De la 50%:** lucrurile zboară prin pagină, inundație de oase, imagini care clipesc pe ecran, gravitație, pagina întoarsă cu susul în jos, îți redenumește o variabilă din cod (Ctrl+Z o readuce). **De la 75%:** ecran de eroare „JohnOS”, ecran crăpat, culori inversate, John pe tot ecranul, clone de John care aleargă, îți scrie o scrisoare în cod, pagina „amețită”, cursor-os |
| Tung Tung Sahur | prietenul lui John: un buștean cu bâtă (desen original), care apare în apelul video ca al doilea participant. **Doar John îl poate suna**, oricând: la fiecare 40–75 s, șansa e 7% + jumătate din accesul lui John (la 100%, 57%), plus răzbunările după „Don't allow”. John anunță apelul, sună (sub 50% acces, Tung uneori nu răspunde din prima), apoi Tung intră cu toba, stă între ~30 s și ~1,5 minute (mai mult când John are mai mult acces) și din când în când vorbește, lovește un buton cu bâta („TUNG!”), bate toba de se zguduie pagina, îți lasă un comentariu `// 🪵 tung tung tung sahur` în cod, îl lovește pe John sau (de la 25%) trece „TUNG TUNG TUNG SAHUR” peste ecran. Butonul „Sună-l pe Tung” din Pluginuri refuză apelul |
| Replici | sute de replici: salutări, vorbărie în funcție de oră și zi, comentarii la codul din editor (`bits/stdc++`, `goto`, `while (true)`, prea multe `for`-uri, fără `return 0` …), reacții când scrii repede, ștergi mult, lipești cod, stai pe gânduri în editor, nu miști mouse-ul de 2 minute, apeși Ctrl+C / Ctrl+A, plus comentarii pe fiecare pagină și la scorul primit |
| Mângâiat | click pe fața lui John: inimioare și o replică; prea multe click-uri îl enervează |
| Voci | **doar românești**, alese separat pentru John și pentru Tung (fiecare cu ton, viteză și buton de ascultare). **Mihai** e o voce neurală Piper (date de antrenare CC0) care rulează în browser (`public/voce-worker.js`: espeak-ng în WebAssembly pentru pronunție, onnxruntime-web pentru voce) și sună la fel în orice browser; se descarcă o singură dată (~90 MB, de pe Hugging Face și jsDelivr/cdnjs) și apoi stă în cache. Pe lângă ea, vocile românești ale browserului: „Natural” Alina și Emil în Microsoft Edge, Andrei în Windows, Ioana pe Apple. **Automat:** John ia o voce „Natural” din Edge, apoi Mihai, apoi cea mai bună voce românească a browserului; Tung ia Mihai, cu ton foarte jos. Mihai se descarcă singur la instalare (nu și cu „economisire date”, pe rețele lente sau sub 4 GB de memorie: atunci e un buton). Vocile în alte limbi nu se mai folosesc: fără nicio voce românească, John doar mișcă din gură până vine Mihai. Vorbește propoziție cu propoziție, cu ton diferit când e vesel, supărat sau trist; gura se mișcă pe cuvinte (vocile browserului) sau după volumul sunetului (Mihai) |
| Sunete | lătrat, bloc de lemn pentru Tung, ton de apel, intrare și ieșire din apel etc., toate sintetizate în browser |
| Dezinstalare | sub 90% acces merge abia din a doua încercare, iar bara de progres dă înapoi. **Peste 90% butonul are lacăt** și rămân două uși: **Lupta finală** (o luptă de ~30–60 s: tu ești tasta DEL și tragi singur cu „;”, John aruncă butoane „Allow”, cercuri de lătrat și oase, la jumătate vine Tung cu bușteni și unde „TUNG” prin care treci prin gaură, iar sub 20% John lovește cu laba din cer; 3 vieți, mouse, deget sau săgeți/WASD, Shift = încet, Esc = fugi). Dacă câștigi, John e dezinstalat **sigur**; dacă pierzi, mai ia 2% acces. **Curățarea profundă** cu „Exorcistul Antivirus 6.66” durează ~45 s și reușește doar uneori: 25% + jumătate din ce-i lipsește lui John până la 100% (30% la 90% acces, 25% la 100%). Dacă eșuează, John mai ia 3% acces, iar scanerul se răcește 2 minute |

Efectele sunt temporare (se refac singure după câteva secunde) și nu ating serverul. Imaginile care clipesc schimbă cel mult 3 cadre pe secundă, iar cu „reduce motion” se arată doar unul.

Din consolă: `John.tung()` îl pune pe John să-l sune pe Tung, `John.tung('bonk')` (sau `talk`, `drum`, `code`, `hit`, `wake`) îl pune pe Tung să facă ceva cât e în apel, `John.event('flip')` rulează un eveniment, `John.ask()` deschide întrebarea despre acces, `John.fight()` pornește lupta finală, `John.scan()` curățarea cu antivirus, `John.voice.load()` descarcă vocea Mihai, iar `John.voice.pick('tung')` spune ce voce folosește acum Tung.

---

Parodie făcută din drag. Nu are nicio legătură cu pbinfo.ro. Problemele și enunțurile sunt originale.
