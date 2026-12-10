'use strict';
/* Verity Checker: al doilea plugin din Magazinul de pluginuri, un verificator de cod C++ care lucrează cât scrii.
   Subliniază greșelile, aprinde un bec verde lângă rând și, la clic pe bec (sau cu mouse-ul pe ce e subliniat),
   arată un comentariu scurt cu sugestia lui Verity, uneori cu reparația gata făcută. Nu vorbește, nu sună, nu cere acces.
   Analiza rulează în browser, cu reguli scrise de mână: nu e un compilator, deci prinde greșelile clasice, nu pe toate.
   Ține de cont: instalarea cere un cont, iar starea (instalat, sugestii) stă pe server, prin Pluginuri (pluginuri.js).
   Se încarcă înaintea lui app.js; toast, modal, route, user și loginModal sunt folosite doar la rulare. */

const Verity = (() => {
  const installed = () => Pluginuri.get('verity', 'on') === true;
  const tipsOn = () => Pluginuri.get('verity', 'tips', true) !== false;
  const $ = id => document.getElementById(id);
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const escH = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const md = s => escH(s).replace(/`([^`]+)`/g, '<code>$1</code>');   // `cod` în mesaje
  const words = s => new Set(s.split(/\s+/).filter(Boolean));

  /* ---------- Verity (desen original, SVG): o bilă verde care zâmbește ---------- */
  let faceN = 0;
  function face(cls = '') {
    const g = 'vrg' + (++faceN);
    return `<svg class="vr-face ${cls}" viewBox="0 0 100 100" aria-hidden="true">
      <defs><radialGradient id="${g}" cx="36%" cy="30%" r="75%"><stop offset="0" stop-color="#e4ffd2"/><stop offset=".38" stop-color="#7cf06a"/><stop offset="1" stop-color="#1b8a35"/></radialGradient></defs>
      <circle cx="50" cy="50" r="45" fill="url(#${g})" stroke="#0e4f20" stroke-width="3"/>
      <ellipse class="vr-eye" cx="37" cy="41" rx="5.5" ry="10" fill="#0a1d0e"/>
      <ellipse class="vr-eye" cx="63" cy="41" rx="5.5" ry="10" fill="#0a1d0e"/>
      <path d="M28 60 Q50 82 72 60" fill="none" stroke="#0a1d0e" stroke-width="5" stroke-linecap="round"/>
      <ellipse cx="33" cy="24" rx="11" ry="5" fill="#fff" opacity=".4" transform="rotate(-28 33 24)"/>
    </svg>`;
  }

  /* ================= analizorul ================= */
  const KW = words(`alignas alignof and and_eq asm auto bitand bitor bool break case catch char char16_t char32_t char8_t class compl concept const
    consteval constexpr constinit const_cast continue decltype default delete do double dynamic_cast else enum explicit export extern false float for
    friend goto if inline int long mutable namespace new noexcept not not_eq nullptr operator or or_eq private protected public register
    reinterpret_cast requires return short signed sizeof static static_assert static_cast struct switch template this thread_local throw true try
    typedef typeid typename union unsigned using virtual void volatile wchar_t while xor xor_eq`);
  const TYPE_KW = words('int long short char bool double float void auto unsigned signed wchar_t char16_t char32_t');
  const QUAL = words('const static constexpr inline extern register volatile mutable thread_local typename struct class enum union');
  const STD_TYPES = words(`size_t string int64_t uint64_t int32_t uint32_t int16_t uint16_t int8_t uint8_t __int128 ifstream ofstream fstream istream ostream
    stringstream istringstream ostringstream`);
  const STD_TEMPL = words(`vector pair map set multiset multimap unordered_map unordered_set unordered_multiset unordered_multimap queue stack deque
    priority_queue bitset array list tuple function greater less complex`);
  const STMT_KW = words('if for while do switch return break continue case else goto try');
  const NO_END = new Set([...TYPE_KW, ...QUAL, ...words(`return else do case default goto new delete sizeof using namespace typedef template operator throw
    virtual friend explicit public private protected and or not xor bitand bitor compl not_eq and_eq or_eq xor_eq`)]);
  const ALT_OPS = words('and or not xor bitand bitor compl not_eq and_eq or_eq xor_eq');
  const ASSIGN = words('= += -= *= /= %= &= |= ^= <<= >>=');
  const REL = words('< > <= >= == !=');
  const CTRL = words('if for while switch return catch sizeof');
  const METHODS = words('size length empty push_back pop_back push pop top front back clear begin end emplace_back c_str substr');
  const PUNCT = ['>>=', '<<=', '<=>', '->*', '...', '::', '->', '++', '--', '<<', '>>', '<=', '>=', '==', '!=', '&&', '||', '+=', '-=', '*=', '/=',
    '%=', '&=', '|=', '^=', '##'];
  const PP_DIRS = words('include define undef if ifdef ifndef else elif endif pragma error warning line');
  const HEADERS = words(`algorithm any array atomic bit bitset cassert cctype cerrno cfloat charconv chrono cinttypes climits clocale cmath compare
    complex concepts condition_variable csetjmp csignal cstdarg cstddef cstdint cstdio cstdlib cstring ctime cwchar cwctype deque exception execution
    filesystem forward_list fstream functional future initializer_list iomanip ios iosfwd iostream istream iterator limits list locale map memory
    memory_resource mutex new numbers numeric optional ostream queue random ranges ratio regex scoped_allocator set shared_mutex span sstream stack
    stdexcept streambuf string string_view system_error thread tuple type_traits typeindex typeinfo unordered_map unordered_set utility valarray
    variant vector version assert.h ctype.h errno.h float.h inttypes.h limits.h locale.h math.h setjmp.h signal.h stdarg.h stdbool.h stddef.h
    stdint.h stdio.h stdlib.h string.h time.h wchar.h wctype.h bits/stdc++.h bits/extc++.h ext/pb_ds/assoc_container.hpp ext/pb_ds/tree_policy.hpp
    unistd.h sys/time.h sys/resource.h`);
  const BAD_HEADERS = {
    'iostream.h': ['`<iostream.h>` e din C++-ul de dinainte de 1998. Azi se scrie `<iostream>`.', 'iostream'],
    'fstream.h': ['`<fstream.h>` e din C++-ul de dinainte de 1998. Azi se scrie `<fstream>`.', 'fstream'],
    'iomanip.h': ['`<iomanip.h>` e din C++-ul de dinainte de 1998. Azi se scrie `<iomanip>`.', 'iomanip'],
    'math': ['`<math>` nu există: biblioteca de matematică e `<cmath>`.', 'cmath'],
    'stdc++.h': ['Headerul complet e `<bits/stdc++.h>`, cu `bits/` în față.', 'bits/stdc++.h'],
    'bits/stdc++': ['Lipsește `.h`: headerul e `<bits/stdc++.h>`.', 'bits/stdc++.h'],
    'conio.h': ['`<conio.h>` există doar în compilatoarele vechi de Windows. Evaluatorul rulează pe Linux.', null],
    'windows.h': ['`<windows.h>` nu există pe evaluator: acolo e Linux.', null],
    'graphics.h': ['`<graphics.h>` e din Borland C++ (1991). Pe evaluator nu există.', null],
    'dos.h': ['`<dos.h>` e din MS-DOS. Evaluatorul nu e.', null],
  };
  const H_ALIAS = { 'math.h': 'cmath', 'string.h': 'cstring', 'stdio.h': 'cstdio', 'stdlib.h': 'cstdlib', 'limits.h': 'climits', 'ctype.h': 'cctype' };
  const GROUPS = {
    iostream: 'cin cout cerr clog endl',
    string: 'string getline to_string stoi stoll stod',
    algorithm: 'sort stable_sort reverse next_permutation prev_permutation min_element max_element unique count_if binary_search nth_element __gcd',
    vector: 'vector', map: 'map multimap', set: 'set multiset', queue: 'queue priority_queue', stack: 'stack', deque: 'deque', bitset: 'bitset',
    unordered_map: 'unordered_map', unordered_set: 'unordered_set', iomanip: 'setprecision setw setfill', fstream: 'ifstream ofstream fstream',
    sstream: 'stringstream istringstream ostringstream',
    cmath: 'sqrt pow floor ceil round fabs log log2 log10 exp sin cos tan atan atan2 hypot cbrt trunc',
    cstring: 'strlen strcpy strncpy strcmp strncmp strcat strchr strrchr strstr strtok memset memcpy memcmp',
    climits: 'INT_MAX INT_MIN LLONG_MAX LLONG_MIN LONG_MAX LONG_MIN UINT_MAX ULLONG_MAX',
    numeric: 'accumulate iota gcd lcm partial_sum',
  };
  const NEED = {};
  for (const [h, list] of Object.entries(GROUPS)) for (const w of list.split(' ')) NEED[w] = h;
  const IOS_LIKE = words('iostream fstream sstream istream ostream');
  const STD_ONLY = words(`cin cout cerr clog endl string vector sort swap max min pair map set multiset multimap queue stack deque priority_queue getline
    reverse fixed setprecision setw ifstream ofstream fstream unordered_map unordered_set bitset lower_bound upper_bound gcd lcm fill accumulate iota
    next_permutation prev_permutation min_element max_element unique stringstream to_string stoi stoll`);
  // variabile globale care se bat cap în cap cu biblioteca
  const C_GLOBAL = { y0: 'cmath', y1: 'cmath', yn: 'cmath', j0: 'cmath', j1: 'cmath', jn: 'cmath', exp: 'cmath', log: 'cmath', pow: 'cmath',
    sqrt: 'cmath', index: 'cstring', time: 'ctime' };
  const RENAME = { count: 'cnt', max: 'maxim', min: 'minim', next: 'urm', prev: 'ant', distance: 'dist', size: 'dim', data: 'date', begin: 'inceput',
    end: 'sfarsit', rank: 'rang', hash: 'h', left: 'st', right: 'dr', y0: 'y_0', y1: 'y_1', yn: 'y_n', j0: 'j_0', j1: 'j_1', jn: 'j_n', index: 'idx',
    fill: 'umple', find: 'cauta', swap: 'schimb', time: 'timp', exp: 'expo', log: 'lg', pow: 'putere', sqrt: 'radical', array: 'arr', list: 'lista',
    set: 'multime', map: 'harta', move: 'mutare', merge: 'interclasare', sort: 'sortare', copy: 'copie', less: 'maiMic', greater: 'maiMare',
    hex: 'hexa', dec: 'zec' };
  const STD_AMBIG_IOS = words('max min swap left right size begin end data next prev distance hex dec');
  const TYPO = ['return', 'include', 'namespace', 'using', 'while', 'double', 'float', 'long', 'short', 'char', 'bool', 'unsigned', 'signed', 'const',
    'continue', 'break', 'switch', 'default', 'struct', 'class', 'cout', 'cin', 'endl', 'main', 'printf', 'scanf', 'string', 'vector', 'length',
    'size', 'push_back', 'pop_back', 'sizeof', 'sqrt', 'sort', 'swap', 'getline', 'else', 'for', 'int', 'void', 'auto', 'true', 'false', 'freopen',
    'ifstream', 'ofstream', 'setprecision', 'fixed', 'memset', 'strlen', 'strcmp', 'strcpy', 'begin', 'insert', 'erase', 'empty', 'front', 'back',
    'first', 'second', 'make_pair', 'emplace_back', 'queue', 'stack', 'priority_queue', 'lower_bound', 'upper_bound', 'static', 'typedef',
    'template', 'if'];
  const KNOWN = new Set([...KW, ...STD_TYPES, ...STD_TEMPL, ...Object.keys(NEED), ...STD_ONLY, ...METHODS, ...words(`std main printf scanf NULL EOF
    stdin stdout stderr fopen fclose fscanf fprintf puts gets getchar putchar exit abort rand srand abs atoi atoll isdigit isalpha islower isupper
    tolower toupper isspace isalnum ios ios_base sync_with_stdio tie first second make_pair emplace insert erase find count assign resize reserve
    ends flush ws boolalpha noskipws memset INT_MAX assert sizeof nullptr fflush clock time ll ull ld rbegin rend cbegin cend crbegin crend
    sqrtl powl fabsl floorl ceill roundl llround lround llabs labs strtol strtoll stoull push_front pop_front emplace_front back_inserter
    sortare lungime maxim minim suma`)]);

  // distanța de editare (cu transpoziții de litere vecine), oprită devreme
  function osa(a, b) {
    if (Math.abs(a.length - b.length) > 1) return 9;
    const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
    for (let j = 1; j <= b.length; j++) d[0][j] = j;
    for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) {
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
    }
    return d[a.length][b.length];
  }
  const closest = (w, list, max = 1) => {
    let best = null, bd = max + 1;
    for (const x of list) { const d = osa(w, x); if (d < bd) { bd = d; best = x; } }
    return best;
  };
  const typeClass = ty => {
    if (!ty) return '';
    if (/\b(double|float)\b/.test(ty)) return 'f';
    if (/\blong\b|int64_t|size_t|__int128/.test(ty)) return 'i64';
    if (/\bchar\b/.test(ty)) return 'c';
    if (/\bbool\b/.test(ty)) return 'b';
    if (/^(unsigned |signed )?(int|short)\b|^(unsigned|signed)$|int32_t|int16_t|int8_t/.test(ty)) return 'i32';
    return '';
  };
  const parseNum = v => {
    let x = v.replace(/'/g, '');
    if (/^0[xX]/.test(x)) return parseInt(x.replace(/[uUlL]+$/, ''), 16);
    if (/^0[bB]/.test(x)) return parseInt(x.slice(2).replace(/[uUlL]+$/, ''), 2);
    x = x.replace(/[uUlLfF]+$/, '');
    if (/^0[0-7]+$/.test(x)) return parseInt(x, 8);
    const n = Number(x);
    return Number.isFinite(n) ? n : null;
  };
  const isIntLit = v => /^0[xXbB]/.test(v) || (!/[.eE]/.test(v) && !/[fF]$/.test(v));
  const is64Lit = v => /[lL]/.test((v.match(/[uUlL]+$/) || [''])[0]);
  const macroNum = s => {
    const m = String(s ?? '').trim().match(/^\(?\s*([0-9][\w.']*)\s*(?:([+-])\s*([0-9]+))?\s*\)?$/);
    if (!m) return null;
    const a = parseNum(m[1]);
    if (a === null) return null;
    return m[2] ? a + (m[2] === '+' ? 1 : -1) * Number(m[3]) : a;
  };

  function analyze(src, opts = {}) {
    const out = [];
    const add = (from, to, sev, rule, msg, hint, fix) => out.push({ from, to: Math.max(to, from + 1), sev, rule, msg, hint: hint || '', fix: fix || null });
    const fix = (label, ...edits) => ({ label, edits });
    const ins = (at, text) => ({ from: at, to: at, text });
    const rep = (a, b, text) => ({ from: a, to: b, text });

    // rândurile
    const LS = [0];
    for (let i = 0; i < src.length; i++) if (src[i] === '\n') LS.push(i + 1);
    const lineOf = idx => { let lo = 0, hi = LS.length - 1; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (LS[m] <= idx) lo = m; else hi = m - 1; } return lo; };
    const lineEnd = ln => (ln + 1 < LS.length ? LS[ln + 1] - 1 : src.length);
    const lineText = ln => src.slice(LS[ln], lineEnd(ln));
    const indentOf = ln => { let w = 0; for (let i = LS[ln]; i < src.length && (src[i] === ' ' || src[i] === '\t'); i++) w += src[i] === '\t' ? 4 : 1; return w; };
    const delLine = ln => rep(LS[ln], Math.min(src.length, lineEnd(ln) + 1), '');

    /* ---------- 1. atomii (tokenii) ---------- */
    const T = [], comments = [], strange = [];
    const n = src.length;
    let i = 0, nl = true, cond = 0;
    const push = (t, v, s, e) => { T.push({ t, v, s, e, nl, pc: cond, i: T.length }); nl = false; };
    const DQ = /[“”„‟]/, SQ = /[‘’‚‛]/, SPACE = /[  -​ 　﻿]/, DASH = /[−–—]/;
    function quoted(start, from, smart) {
      const q = smart ? (DQ.test(src[from]) ? '"' : "'") : src[from];
      const closes = c => (smart ? (q === '"' ? c === '"' || DQ.test(c) : c === "'" || SQ.test(c)) : c === q);
      let j = from + 1;
      while (j < n && !closes(src[j]) && src[j] !== '\n') j += src[j] === '\\' ? 2 : 1;
      j = Math.min(j, n);
      const closed = j < n && closes(src[j]);
      if (closed && src[j] !== q) strange.push(j);
      const e = closed ? j + 1 : j;
      push(q === '"' ? 'str' : 'chr', (src.slice(start, from) + q + src.slice(from + 1, j) + (closed ? q : '')), start, e);
      if (!closed) {
        const seg = src.slice(start, e), semi = seg.search(/;\s*$/);
        const at = semi >= 0 ? start + semi : e;
        add(start, e, 'err', 'unterminated', q === '"' ? 'Șirul de caractere nu se închide: lipsește `"` de la final.' : "Caracterul nu se închide: lipsește `'`.",
          'Ghilimelele și apostrofurile vin în pereche, pe același rând.', fix('Închide-l', ins(at, q)));
      }
      return e;
    }
    while (i < n) {
      const c = src[i];
      if (c === '\n') { nl = true; i++; continue; }
      if (c === ' ' || c === '\t' || c === '\r' || c === '\f' || c === '\v') { i++; continue; }
      if (c === '/' && src[i + 1] === '/') { let j = src.indexOf('\n', i); if (j < 0) j = n; comments.push({ s: i, e: j }); i = j; continue; }
      if (c === '/' && src[i + 1] === '*') {
        let j = src.indexOf('*/', i + 2);
        if (j < 0) { add(i, i + 2, 'err', 'comment', 'Comentariul `/*` nu se închide niciodată: tot ce urmează după el e ignorat.', 'Închide-l cu `*/`.'); j = n; } else j += 2;
        comments.push({ s: i, e: j });
        if (src.slice(i, j).includes('\n')) nl = true;
        i = j; continue;
      }
      if (c === '#' && nl) {   // directivă de preprocesor: tot rândul, cu continuările lui
        let j = i;
        while (j < n && src[j] !== '\n') j += src[j] === '\\' && src[j + 1] === '\n' ? 2 : 1;
        const v = src.slice(i, j), d = (v.match(/^#\s*(\w+)/) || [])[1] || '';
        if (d === 'endif') cond = Math.max(0, cond - 1);
        push('pp', v, i, j);
        if (/^if/.test(d)) cond++;
        i = j; continue;
      }
      if (/[A-Za-z_]/.test(c)) {
        let j = i + 1;
        while (j < n && /\w/.test(src[j])) j++;
        const w = src.slice(i, j);
        if (src[j] === '"' && /^(u8|u|U|L)?R$/.test(w)) {   // R"(...)"
          const p = src.indexOf('(', j), delim = p < 0 ? '' : src.slice(j + 1, p);
          let e = p < 0 ? -1 : src.indexOf(')' + delim + '"', p);
          e = e < 0 ? n : e + delim.length + 2;
          push('str', src.slice(i, e), i, e); i = e; continue;
        }
        if ((src[j] === '"' || src[j] === "'") && /^(u8|u|U|L)$/.test(w)) { i = quoted(i, j, false); continue; }
        push('id', w, i, j); i = j; continue;
      }
      if (/[0-9]/.test(c) || (c === '.' && /[0-9]/.test(src[i + 1] || ''))) {
        let j = i + 1;
        const hex = /^0[xX]/.test(src.slice(i, i + 2));
        while (j < n) {
          const d = src[j];
          if (/[\w.]/.test(d) || (d === "'" && /\w/.test(src[j + 1] || ''))) j++;
          else if ((d === '+' || d === '-') && (hex ? /[pP]/ : /[eE]/).test(src[j - 1])) j++;
          else break;
        }
        push('num', src.slice(i, j), i, j); i = j; continue;
      }
      if (c === '"' || c === "'") { i = quoted(i, i, false); continue; }
      if (SPACE.test(c)) { strange.push(i); i++; continue; }
      if (DQ.test(c) || SQ.test(c)) { strange.push(i); i = quoted(i, i, true); continue; }
      if (DASH.test(c)) { strange.push(i); push('op', '-', i, i + 1); i++; continue; }
      const cp = src.codePointAt(i);
      if (cp > 127) {
        const len = cp > 0xffff ? 2 : 1, ch = src.slice(i, i + len);
        add(i, i + len, 'err', 'char', `Caracterul \`${ch}\` nu are ce căuta în cod.`, 'Diacriticele și simbolurile speciale merg doar în comentarii și între ghilimele.',
          /\p{L}/u.test(ch) ? null : fix('Șterge-l', rep(i, i + len, '')));
        i += len; continue;
      }
      const p = PUNCT.find(x => src.startsWith(x, i)) || c;
      push('op', p, i, i + p.length); i += p.length;
    }
    // caracterele „de Word”, grupate pe rânduri, cu reparația pentru tot rândul
    if (strange.length) {
      const byLine = new Map();
      for (const p of strange) { const ln = lineOf(p); (byLine.get(ln) || byLine.set(ln, []).get(ln)).push(p); }
      const norm = ch => (DQ.test(ch) ? '"' : SQ.test(ch) ? "'" : DASH.test(ch) ? '-' : /[​﻿]/.test(ch) ? '' : ' ');
      byLine.forEach(ps => {
        const ch = src[ps[0]];
        const msg = DQ.test(ch) || SQ.test(ch) ? 'Ghilimele „de Word”: C++ înțelege doar ghilimelele drepte `"` și apostroful `\'`.'
          : DASH.test(ch) ? 'Liniuță tipografică (`–`) în loc de minus (`-`).' : 'Spațiu invizibil, copiat probabil de pe un site: compilatorul se împiedică de el.';
        add(ps[0], ps[0] + 1, 'err', 'word-chars', msg, ps.length > 1 ? `Sunt ${ps.length} pe rândul ăsta.` : 'Scrie caracterul din nou, de la tastatură.',
          fix('Repară rândul', ...ps.map(p => rep(p, p + 1, norm(src[p])))));
      });
    }
    const isOp = (t, v) => !!t && t.t === 'op' && t.v === v;
    const isId = (t, v) => !!t && t.t === 'id' && (v === undefined || t.v === v);

    /* ---------- 2. perechile de paranteze ---------- */
    let bracketTrouble = false;
    {
      const PAIR = { ')': '(', ']': '[', '}': '{' }, NAME = { '(': 'Paranteza', '[': 'Paranteza', '{': 'Acolada' };
      const stack = [], lost = [];
      for (const t of T) {
        if (t.t !== 'op') continue;
        if (t.v === '(' || t.v === '[' || t.v === '{') { stack.push(t.i); continue; }
        const want = PAIR[t.v];
        if (!want) continue;
        let d = stack.length - 1;
        while (d >= 0 && T[stack[d]].v !== want) d--;
        if (d < 0) {
          bracketTrouble = true;
          add(t.s, t.e, 'err', 'extra-close', t.v === '}' ? 'Acolada `}` e în plus: nu închide nimic.' : `${t.v === ')' ? 'Paranteza' : 'Paranteza'} \`${t.v}\` e în plus.`,
            t.v === '}' ? 'Poate ai închis deja blocul mai sus.' : 'Numără parantezele: fiecare `(` are o singură `)`.', fix('Șterge-o', rep(t.s, t.e, '')));
          continue;
        }
        while (stack.length - 1 > d) lost.push(stack.pop());
        const o = stack.pop(); T[o].m = t.i; t.m = o;
      }
      const eof = stack.slice();
      for (const o of lost) {
        bracketTrouble = true;
        const t = T[o];
        let f = null;
        if (t.v === '(') {   // if (a > b {  →  pune ) înainte de {
          const ln = lineOf(t.s), le = lineEnd(ln);
          const br = T.find(x => x.i > o && x.s < le && isOp(x, '{'));
          const semi = [...T].reverse().find(x => x.i > o && x.s < le && isOp(x, ';'));
          if (br) f = fix('Închide paranteza', ins(br.s, ') '));
          else if (semi) f = fix('Închide paranteza', ins(semi.s, ')'));
        }
        add(t.s, t.e, 'err', 'unclosed', `${NAME[t.v]} \`${t.v}\` nu se închide.`, t.v === '{' ? 'Lipsește o `}`.' : `Pune \`${t.v === '(' ? ')' : ']'}\` unde se termină expresia.`, f);
      }
      if (eof.length) {
        bracketTrouble = true;
        const braces = eof.filter(o => T[o].v === '{');
        // acolada care și-a pierdut perechea: o pereche în care } e mai puțin indentată decât rândul cu {
        const sus = T.filter(t => isOp(t, '{') && t.m !== undefined && indentOf(lineOf(T[t.m].s)) < indentOf(lineOf(t.s))).reverse();
        const pick = sus.slice(0, braces.length).map(t => t.i);
        for (const o of eof.filter(x => T[x].v !== '{')) add(T[o].s, T[o].e, 'err', 'unclosed', `Paranteza \`${T[o].v}\` nu se închide.`, `Pune \`${T[o].v === '(' ? ')' : ']'}\` unde se termină expresia.`);
        if (braces.length) {
          if (pick.length) pick.forEach(o => add(T[o].s, T[o].e, 'err', 'unclosed', 'Acolada `{` de aici nu se închide: după indentare, blocul ei se termină mai jos, dar `}`-ul lipsește.', 'Pune `}` acolo unde se termină blocul.'));
          else {
            const o = braces[braces.length - 1];
            add(T[o].s, T[o].e, 'err', 'unclosed', 'Acolada `{` nu se închide.', braces.length === 1 ? 'Lipsește o `}` la final.' : `Lipsesc ${braces.length} acolade \`}\`.`,
              braces.length === 1 ? fix('Pune } la final', ins(src.length, (src.endsWith('\n') ? '' : '\n') + '}\n')) : null);
          }
        }
      }
    }
    const jump = (j, z) => { const t = T[j]; if (t && t.t === 'op' && (t.v === '(' || t.v === '[' || t.v === '{') && t.m !== undefined && t.m < z) return t.m + 1; return j + 1; };
    const closeOf = (k, b) => { const m = T[k].m; return m !== undefined && m < b ? m : b; };
    const skipAngle = (j, z) => {
      let d = 0;
      for (; j < z; j++) {
        const t = T[j];
        if (t.t === 'op') {
          if (t.v === '<') d++;
          else if (t.v === '>') d--;
          else if (t.v === '>>') d -= 2;
          else if ((t.v === '(' || t.v === '[') && t.m !== undefined && t.m < z) j = t.m;
          else if (t.v === ';' || t.v === '{' || t.v === '}') return j;
        }
        if (d <= 0) return j + 1;
      }
      return j;
    };
    // paranteza ( în care stă fiecare atom (pentru „e argument de funcție?”)
    const PP = new Int32Array(T.length).fill(-1);
    { const st = []; for (const t of T) { PP[t.i] = st.length ? st[st.length - 1] : -1; if (isOp(t, '(')) st.push(t.i); else if (isOp(t, ')') && st.length) st.pop(); } }

    /* ---------- 3. preprocesor, tipuri, macro-uri ---------- */
    const userTypes = new Set(), alias = new Map(), macros = new Map(), inc = new Set(), usingNames = new Set();
    let usingStd = false, lastInc = -1;
    for (const t of T) {
      if (t.t !== 'pp') continue;
      const raw = t.v.replace(/\/\*.*?\*\//g, ' ').replace(/\/\/.*$/s, '').trimEnd();
      const m = raw.match(/^#\s*(\w*)\s*([\s\S]*)$/);
      if (!m) continue;
      const dir = m[1], rest = m[2];
      const dirAt = t.s + t.v.indexOf(dir);
      if (!dir) continue;
      if (!PP_DIRS.has(dir)) {
        const c = closest(dir, PP_DIRS, 2);
        add(dirAt, dirAt + dir.length, 'err', 'pp-dir', `Directiva \`#${dir}\` nu există.${c ? ` Ai vrut \`#${c}\`?` : ''}`, c ? '' : 'Directivele obișnuite sunt `#include` și `#define`.',
          c ? fix(`Scrie #${c}`, rep(dirAt, dirAt + dir.length, c)) : null);
        continue;
      }
      if (dir === 'include') {
        lastInc = t.i;
        const h = rest.match(/^<\s*([^>]*?)\s*>|^"([^"]*)"/);
        if (!h) {
          const bare = rest.match(/^[\w./+]+/);
          add(t.s, t.e, 'err', 'include-form', 'Numele headerului se scrie între `< >`, de exemplu `#include <iostream>`.', '',
            bare ? fix(`Scrie <${bare[0]}>`, rep(t.s + t.v.indexOf(bare[0]), t.s + t.v.indexOf(bare[0]) + bare[0].length, `<${bare[0]}>`)) : null);
          continue;
        }
        const name = (h[1] ?? h[2]).trim(), quotedInc = h[2] !== undefined;
        const nAt = t.s + t.v.indexOf(name, t.v.indexOf('include') + 7);
        inc.add(H_ALIAS[name] || name);
        const after = rest.slice(h[0].length).trim();
        if (after === ';') {
          const p = t.s + t.v.lastIndexOf(';');
          add(p, p + 1, 'tip', 'include-semi', '`#include` nu se termină cu `;`.', 'Directivele de preprocesor n-au nevoie de punct și virgulă.', fix('Șterge ;', rep(p, p + 1, '')));
        }
        if (BAD_HEADERS[name]) {
          const [msg, good] = BAD_HEADERS[name];
          if (good) inc.add(good);
          add(nAt, nAt + name.length, 'err', 'header', msg, good ? '' : 'Șterge rândul: un program de concurs nu are nevoie de el.',
            good ? fix(`Scrie <${good}>`, rep(nAt, nAt + name.length, good)) : fix('Șterge rândul', delLine(lineOf(t.s))));
        } else if (!HEADERS.has(name)) {
          const c = quotedInc ? null : closest(name, HEADERS, 2);
          if (c) inc.add(H_ALIAS[c] || c);
          add(nAt, nAt + name.length, 'err', 'header', quotedInc ? `Fișierul \`${name}\` nu există pe evaluator: acolo ajunge doar sursa ta.` : `Headerul \`<${name}>\` nu există.${c ? ` Ai vrut \`<${c}>\`?` : ''}`,
            quotedInc ? 'Pune tot codul într-un singur fișier.' : c ? '' : 'Dacă nu știi ce header îți trebuie, `<bits/stdc++.h>` le aduce pe toate.',
            c ? fix(`Scrie <${c}>`, rep(nAt, nAt + name.length, c)) : null);
        }
      }
      if (dir === 'define') {
        const dm = rest.match(/^(\w+)(\()?\s*([\s\S]*)$/);
        if (!dm) continue;
        const name = dm[1], fnLike = !!dm[2], val = dm[3].trim();
        macros.set(name, fnLike ? null : val);
        if (!fnLike && /^(?:(?:unsigned|signed|long|short|int|char|double|float|bool)\b\s*)+$/.test(val)) { userTypes.add(name); alias.set(name, val.replace(/\s+/g, ' ')); }
        else if (!fnLike && (STD_TYPES.has(val) || /^(std::)?(vector|pair|map|set)\s*</.test(val))) userTypes.add(name);
        if (!fnLike && /^[^;{}]+;$/.test(val)) {
          const p = t.s + raw.lastIndexOf(';');
          add(p, p + 1, 'warn', 'define-semi', `\`;\`-ul intră în macro: oriunde scrii \`${name}\`, compilatorul vede \`${val}\`.`, `Scrie \`#define ${name} ${val.slice(0, -1).trim()}\`, fără \`;\`.`, fix('Șterge ;', rep(p, p + 1, '')));
        }
        if (KW.has(name) && name !== 'int' && name !== 'long') {
          const p = t.s + t.v.indexOf(name, t.v.indexOf('define') + 6);
          add(p, p + name.length, 'warn', 'define-kw', `Redefinești cuvântul cheie \`${name}\`: de aici încolo, peste tot în program, \`${name}\` înseamnă \`${val || 'nimic'}\`.`, 'Șterge rândul. Nimic bun nu iese de aici.', fix('Șterge rândul', delLine(lineOf(t.s))));
        }
      }
    }
    for (const t of T) {
      if (t.t !== 'id') continue;
      const k = t.i;
      if (/^(struct|class|union|enum)$/.test(t.v)) { let j = k + 1; if (isId(T[j], 'class') || isId(T[j], 'struct')) j++; if (isId(T[j]) && !KW.has(T[j].v)) userTypes.add(T[j].v); }
      else if (t.v === 'typedef') {
        let j = k + 1, last = null;
        while (j < T.length && !isOp(T[j], ';')) { if (isId(T[j]) && !KW.has(T[j].v)) last = T[j]; j = isOp(T[j], '{') ? jump(j, T.length) : j + 1; }
        if (last) { userTypes.add(last.v); alias.set(last.v, T.slice(k + 1, last.i).map(x => x.v).join(' ')); }
      } else if (t.v === 'using') {
        if (isId(T[k + 1]) && isOp(T[k + 2], '=')) {
          userTypes.add(T[k + 1].v);
          let j = k + 3; while (j < T.length && !isOp(T[j], ';')) j++;
          alias.set(T[k + 1].v, T.slice(k + 3, j).map(x => x.v).join(' '));
        }
        if (isId(T[k + 1], 'namespace') && isId(T[k + 2], 'std')) usingStd = true;
        if (isId(T[k + 1], 'std') && isOp(T[k + 2], '::') && isId(T[k + 3])) usingNames.add(T[k + 3].v);
      } else if (t.v === 'template' && isOp(T[k + 1], '<')) {
        const z = skipAngle(k + 1, T.length);
        for (let j = k + 2; j < z; j++) if ((isId(T[j], 'typename') || isId(T[j], 'class')) && isId(T[j + 1])) userTypes.add(T[j + 1].v);
      }
    }
    const resolveType = name => { let x = name; for (let g = 0; g < 3 && alias.has(x); g++) x = alias.get(x); return x; };
    const hasBits = inc.has('bits/stdc++.h') || inc.has('bits/extc++.h');

    /* ---------- 4. instrucțiunile, blocurile, declarațiile ---------- */
    const scopes = [];
    const mkScope = (parent, kind, s) => {
      const sc = { id: scopes.length, parent, kind, s, e: T.length, depth: parent ? parent.depth + 1 : 0, loop: !!parent?.loop || /^(for|while|do)$/.test(kind),
        fn: parent?.fn || null, global: kind === 'global' || (kind === 'namespace' && !!parent?.global) };
      scopes.push(sc);
      return sc;
    };
    const syms = [], byName = new Map(), fns = [], loops = [], stmts = [], switches = [];
    const declared = new Set([...userTypes, ...macros.keys()]);
    const addSym = o => { syms.push(o); declared.add(o.name); (byName.get(o.name) || byName.set(o.name, []).get(o.name)).push(o); return o; };
    const within = (sc, anc) => { for (let x = sc; x; x = x.parent) if (x === anc) return true; return false; };
    function lookup(name, k, sc) {
      let best = null;
      for (const s of byName.get(name) || []) {
        if (s.scope.kind === 'struct') continue;
        if (s.k > k && !s.scope.global) continue;
        if (!within(sc, s.scope)) continue;
        if (!best || s.scope.depth > best.scope.depth || (s.scope === best.scope && s.k > best.k && s.k < k)) best = s;
      }
      return best;
    }
    function parseType(j, end) {
      const start = j;
      let ws = [], user = null, cst = false, stat = false;
      while (j < end) {
        const t = T[j];
        if (isId(t, 'std') && isOp(T[j + 1], '::')) { j += 2; continue; }
        if (!t || t.t !== 'id') break;
        if (QUAL.has(t.v)) { if (t.v === 'const' || t.v === 'constexpr') cst = true; if (t.v === 'static') stat = true; j++; continue; }
        if (TYPE_KW.has(t.v)) { ws.push(t.v); j++; continue; }
        if (!ws.length && !user && (STD_TYPES.has(t.v) || STD_TEMPL.has(t.v) || userTypes.has(t.v))) {
          user = t.v; j++;
          if (isOp(T[j], '<')) j = skipAngle(j, end);
          while (isOp(T[j], '::') && isId(T[j + 1])) j += 2;
          continue;
        }
        break;
      }
      if (!ws.length && !user) return null;
      while (isId(T[j], 'const')) { cst = true; j++; }
      const type = user ? resolveType(user) : ws.join(' ');
      return { type, cls: typeClass(type), cst, stat, start, end: j };
    }
    const looksLikeParams = (p, q) => q === p + 1 || !!parseType(p + 1, q) || isId(T[p + 1], 'void');
    function params(p, q, sc) {
      let a = p + 1;
      for (let j = p + 1; j <= q; j = j < q ? jump(j, q) : j + 1) {
        if (j < q && !isOp(T[j], ',')) continue;
        const ty = parseType(a, j);
        if (ty) {
          let x = ty.end;
          while (isOp(T[x], '*') || isOp(T[x], '&') || isOp(T[x], '&&') || isId(T[x], 'const')) x++;
          if (isId(T[x]) && x < j && !KW.has(T[x].v)) {
            const dims = [];
            let y = x + 1;
            while (isOp(T[y], '[') && T[y].m !== undefined) { dims.push([y + 1, T[y].m]); y = T[y].m + 1; }
            addSym({ name: T[x].v, type: ty.type, cls: ty.cls, cst: ty.cst, dims, init: true, param: true, k: x, scope: sc, global: false });
          }
        }
        a = j + 1;
      }
    }
    function fnHeader(s, k) {
      let j = s, ret = null, voidTok = -1;
      if (isId(T[j], 'main') && isOp(T[j + 1], '(')) { /* main fără tip */ } else {
        const ty = parseType(j, k);
        if (!ty) return null;
        ret = ty;
        for (let x = ty.start; x < ty.end; x++) if (isId(T[x], 'void')) voidTok = x;
        j = ty.end;
        while (isOp(T[j], '*') || isOp(T[j], '&') || isOp(T[j], '&&')) j++;
      }
      if (!isId(T[j]) || (KW.has(T[j].v) && T[j].v !== 'operator')) return null;
      let nameTok = j++;
      while (isOp(T[j], '::') && isId(T[j + 1])) { nameTok = j + 1; j += 2; }
      if (T[nameTok].v === 'operator') while (j < k && !isOp(T[j], '(')) j++;
      if (T[nameTok].v === 'operator' && isOp(T[j], '(') && isOp(T[j + 1], ')') && isOp(T[j + 2], '(')) j += 2;   // operator()
      if (!isOp(T[j], '(') || T[j].m === undefined || T[j].m >= k) return null;
      const p = j, q = T[j].m;
      for (let x = q + 1; x < k; x++) if (isOp(T[x], '=')) return null;
      return { name: T[nameTok].v, k: nameTok, ret: ret ? ret.type : null, voidTok, p, q };
    }
    function isLambda(s, k) {
      for (let j = s; j < k; j = jump(j, k)) {
        if (!isOp(T[j], '[') || T[j].m === undefined) continue;
        const pv = T[j - 1], nx = T[T[j].m + 1];
        if ((j === s || isOp(pv, '=') || isOp(pv, '(') || isOp(pv, ',') || isId(pv, 'return')) && (isOp(nx, '(') || isOp(nx, '{') || isId(nx, 'mutable'))) return j;
      }
      return -1;
    }
    function braceKind(s, k) {
      const prev = T[k - 1];
      if (k === s || !prev) return 'block';
      if (prev.t === 'op' && /^(=|,|\(|\[|\{|\?|<<|==|!=|\+|-|\*|\/|&&|\|\|)$/.test(prev.v)) return 'init';
      if (isId(prev, 'return')) return 'init';
      let sawParen = false;
      for (let j = s; j < k; j = jump(j, k)) {
        if (isOp(T[j], '(')) sawParen = true;
        if (!sawParen && isId(T[j]) && /^(struct|class|union|enum)$/.test(T[j].v)) return T[j].v === 'enum' ? 'enum' : 'record';
      }
      if (isLambda(s, k) >= 0) return 'lambda';
      if (isOp(prev, ')') || isOp(prev, '}') || (isId(prev) && /^(const|noexcept|override|final|mutable)$/.test(prev.v))) return fnHeader(s, k) ? 'func' : 'block';
      if (prev.t === 'id' || isOp(prev, '>')) return 'init';
      return 'block';
    }
    const macroHead = (s, k) => isId(T[s]) && isOp(T[s + 1], '(') && T[s + 1].m === k - 1 && (macros.has(T[s].v) || /^[A-Z_][A-Z0-9_]+$/.test(T[s].v));
    const headLike = (s, k) => macroHead(s, k) || (k - s === 1 && isId(T[s]) && (macros.has(T[s].v) || /^[A-Z_][A-Z0-9_]+$/.test(T[s].v) || (isId(T[k]) && !KW.has(T[k].v))));
    const endsStmt = (A, B) => {
      if (!A) return false;
      if (A.t === 'num' || A.t === 'str' || A.t === 'chr') return true;
      if (A.t === 'id') {
        if (A.v === 'return') return !B || isOp(B, '}');
        return !NO_END.has(A.v);
      }
      return A.t === 'op' && (A.v === ')' || A.v === ']' || A.v === '++' || A.v === '--' || (A.v === '}' && !!A.closes));
    };
    const startsStmt = B => !!B && B.t === 'id' && !ALT_OPS.has(B.v);
    function missingSemi(kA) {
      const A = T[kA];
      if (A.closes === 'record') add(A.s, A.e, 'err', 'semi', 'După `}`-ul unui `struct` trebuie `;`.', 'Fără el, compilatorul crede că ce urmează face parte din declarație.', fix('Pune ;', ins(A.e, ';')));
      else add(A.s, A.e, 'err', 'semi', 'Lipsește `;` la sfârșitul instrucțiunii.', 'Compilatorul o să se plângă abia la rândul următor, ca să te încurce.', fix('Pune ;', ins(A.e, ';')));
    }
    const outside = k => add(T[k].s, T[k].e, 'err', 'outside', `\`${T[k].v}\` în afara oricărei funcții: codul care face ceva stă într-o funcție (de obicei în \`main\`).`, 'Verifică acoladele: poate ai închis `main` prea devreme.');

    function parseBlock(a, b, sc) { let k = a; while (k < b) { const nk = parseStmt(k, b, sc); k = nk > k ? nk : k + 1; } }
    function parseStmt(k, b, sc) {
      if (k >= b) return b;
      const t = T[k];
      if (t.t === 'pp') return k + 1;
      if (t.t === 'op') {
        if (t.v === ';') return k + 1;
        if (t.v === '{') {
          const e = closeOf(k, b);
          let inner;
          if (sc.global || sc.kind === 'namespace') {
            if (isOp(T[k - 1], ';') && isOp(T[k - 2], ')')) add(T[k - 1].s, T[k - 1].e, 'err', 'proto-semi', '`;` între antetul funcției și acoladă: funcția rămâne fără corp.', 'Șterge `;`-ul de după paranteză.', fix('Șterge ;', rep(T[k - 1].s, T[k - 1].e, '')));
            else add(t.s, t.e, 'err', 'outside', 'Bloc `{ }` în afara oricărei funcții.', 'Codul trebuie să stea într-o funcție, de obicei în `main`.');
            inner = mkScope(sc, 'fn', k); inner.global = false; inner.fn = { name: '?', ret: null };
          } else inner = mkScope(sc, 'block', k);
          parseBlock(k + 1, e, inner); inner.e = e;
          return e + 1;
        }
        if (t.v === '}' || t.v === ')' || t.v === ']') return k + 1;
      }
      if (t.t === 'id') {
        const v = t.v;
        if (v === 'if' || v === 'for' || v === 'while' || v === 'switch') { if (sc.global) outside(k); return parseCtrl(k, b, sc); }
        if (v === 'do') return parseDo(k, b, sc);
        if (v === 'else') {
          add(t.s, t.e, 'err', 'else', '`else` fără `if` înaintea lui.', 'Dacă `if`-ul are mai multe instrucțiuni, pune-le între acolade `{ }`: altfel, `else` rămâne orfan.');
          return parseStmt(k + 1, b, sc);
        }
        if (v === 'case') { let j = k + 1; while (j < b && !isOp(T[j], ':') && !isOp(T[j], ';')) j = jump(j, b); return isOp(T[j], ':') ? j + 1 : j; }
        if ((v === 'default' || v === 'public' || v === 'private' || v === 'protected') && isOp(T[k + 1], ':')) return k + 2;
        if (v === 'template' && isOp(T[k + 1], '<')) return parseStmt(skipAngle(k + 1, b), b, sc);
        if (v === 'namespace' && isId(T[k + 1]) && isOp(T[k + 2], '{')) {
          const e = closeOf(k + 2, b), inner = mkScope(sc, 'namespace', k);
          parseBlock(k + 3, e, inner); inner.e = e;
          return e + 1;
        }
        if (v === 'try') {
          let e = parseStmt(k + 1, b, sc);
          while (isId(T[e], 'catch') && isOp(T[e + 1], '(')) { const q = closeOf(e + 1, b); e = parseStmt(q + 1, b, sc); }
          return e;
        }
        if ((v === 'return' || v === 'break' || v === 'continue') && sc.global) outside(k);
        if (isOp(T[k + 1], ':') && !KW.has(v) && !sc.global && sc.kind !== 'struct') return k + 2;   // etichetă
      }
      return parseGeneric(k, b, sc);
    }
    function parseCtrl(k, b, sc) {
      const kw = T[k].v, p = k + 1;
      if (!isOp(T[p], '(')) {
        add(T[k].s, T[k].e, 'err', 'ctrl-paren', `După \`${kw}\` trebuie o condiție între paranteze: \`${kw} (...)\`.`, '');
        return parseStmt(p, b, sc);
      }
      const q = T[p].m;
      if (q === undefined || q >= b) return b;
      const sc2 = mkScope(sc, kw, k);
      let parts = null;
      if (kw === 'for') parts = forHeader(p, q, sc2);
      else { condChecks(p + 1, q); if (kw === 'while') loopTips(p + 1, q); if (q > p + 1) stmts.push({ s: p + 1, e: q, sc: sc2, semi: -1, head: true }); }
      if (isOp(T[q + 1], ';') && kw !== 'switch') {
        add(T[q + 1].s, T[q + 1].e, 'warn', 'empty-body', kw === 'if' ? 'Punctul și virgula de după `if (...)` e tot corpul lui: ce urmează se execută oricum, indiferent de condiție.'
          : `Punctul și virgula de după \`${kw} (...)\` e tot corpul buclei: ce urmează se execută o singură dată, după buclă.`,
          'Dacă e intenționat, scrie `{}` ca să se vadă.', fix('Șterge ;', rep(T[q + 1].s, T[q + 1].e, '')));
      }
      const bs = q + 1, be = parseStmt(bs, b, sc2);
      sc2.e = be;
      if (kw === 'for' || kw === 'while') loops.push({ kw, k, p, q, bs, be, scope: sc2, parts });
      if (kw === 'switch') switches.push({ bs, be });
      if (kw === 'if' && isId(T[be], 'else')) {
        if (isOp(T[be + 1], '(')) add(T[be].s, T[be].e, 'warn', 'else-cond', '`else` nu are condiție: ce e în paranteză se execută ca o instrucțiune obișnuită.', 'Ai vrut `else if (...)`?', fix('Scrie else if', ins(T[be].e, ' if')));
        const sc3 = mkScope(sc, 'else', be), e2 = parseStmt(be + 1, b, sc3);
        sc3.e = e2;
        return e2;
      }
      return be;
    }
    function parseDo(k, b, sc) {
      const sc2 = mkScope(sc, 'do', k), e1 = parseStmt(k + 1, b, sc2);
      sc2.e = e1;
      if (isId(T[e1], 'while') && isOp(T[e1 + 1], '(')) {
        const p = e1 + 1, q = T[p].m;
        if (q === undefined || q >= b) return b;
        condChecks(p + 1, q);
        if (q > p + 1) stmts.push({ s: p + 1, e: q, sc: sc2, semi: -1, head: true });
        loops.push({ kw: 'do', k: e1, p, q, bs: k + 1, be: e1, scope: sc2 });
        if (isOp(T[q + 1], ';')) return q + 2;
        missingSemi(q);
        return q + 1;
      }
      add(T[k].s, T[k].e, 'err', 'do', '`do { ... }` trebuie să se termine cu `while (condiție);`.', '');
      return e1;
    }
    function forHeader(p, q, sc) {
      const top = [];
      for (let j = p + 1; j < q; j = jump(j, q)) top.push(j);
      const semis = top.filter(j => isOp(T[j], ';')), colon = top.find(j => isOp(T[j], ':'));
      if (colon !== undefined && !semis.length) { parseDecl(p + 1, colon, sc); return null; }
      if (semis.length !== 2) {
        const commas = top.filter(j => isOp(T[j], ','));
        if (!semis.length && commas.length === 2) {
          add(T[commas[0]].s, T[commas[1]].e, 'err', 'for-commas', 'În `for`, cele trei părți se despart cu `;`, nu cu `,`.', 'Forma corectă: `for (int i = 0; i < n; i++)`.',
            fix('Pune ;', rep(T[commas[0]].s, T[commas[0]].e, ';'), rep(T[commas[1]].s, T[commas[1]].e, ';')));
        } else add(T[p].s, T[q].e, 'err', 'for-parts', `\`for\` are nevoie de exact două \`;\` în paranteză (aici ${semis.length === 1 ? 'e unul' : `sunt ${semis.length}`}).`, 'Forma: `for (inițializare; condiție; pas)`. Oricare parte poate lipsi, dar `;`-urile rămân.');
        return null;
      }
      const [s1, s2] = semis;
      if (s1 > p + 1) { if (!parseDecl(p + 1, s1, sc)) stmts.push({ s: p + 1, e: s1, sc, semi: s1 }); }
      condChecks(s1 + 1, s2);
      loopTips(s1 + 1, s2);
      if (s2 > s1 + 1) stmts.push({ s: s1 + 1, e: s2, sc, semi: -1, head: true });
      if (q > s2 + 1) stmts.push({ s: s2 + 1, e: q, sc, semi: -1, head: true });
      return { init: [p + 1, s1], cond: [s1 + 1, s2], step: [s2 + 1, q] };
    }
    function parseGeneric(s, b, sc) {
      let k = s;
      const end = (e, semi) => { if (e > s) analyzeStmt(s, e, sc, semi); };
      while (k < b) {
        const t = T[k];
        if (isOp(t, ';')) { end(k, k); return k + 1; }
        if (k > s) {
          const A = T[k - 1];
          if (t.t === 'pp') { if (endsStmt(A, t) && !headLike(s, k)) missingSemi(k - 1); end(k, -1); return k; }
          if (t.t === 'id' && STMT_KW.has(t.v)) { if (endsStmt(A, t) && !headLike(s, k)) missingSemi(k - 1); end(k, -1); return k; }
          if (t.nl && endsStmt(A, t) && startsStmt(t) && !headLike(s, k)) { missingSemi(k - 1); end(k, -1); return k; }
        }
        if (isOp(t, '(') || isOp(t, '[')) { k = jump(k, b); continue; }
        if (isOp(t, '{')) {
          const e = closeOf(k, b), kind = braceKind(s, k);
          if (kind === 'func') { defineFn(s, k, e, sc); return e + 1; }
          if (kind === 'block') {
            end(k, -1);
            const inner = mkScope(sc, 'block', k);
            if (isId(T[s]) && isOp(T[s + 1], '(') && T[s + 1].m !== undefined && T[s + 1].m < k && looksLikeParams(s + 1, T[s + 1].m)) params(s + 1, T[s + 1].m, inner);
            parseBlock(k + 1, e, inner); inner.e = e;
            return e + 1;
          }
          if (kind === 'lambda') {
            const inner = mkScope(sc, 'lambda', k), lb = isLambda(s, k);
            inner.fn = { name: 'lambda', lambda: true };
            const lp = T[T[lb].m + 1];
            if (isOp(lp, '(') && lp.m !== undefined) params(lp.i, lp.m, inner);
            parseBlock(k + 1, e, inner); inner.e = e;
            if (T[e]) T[e].closes = 'lambda';
            k = e + 1; continue;
          }
          if (kind === 'record') {
            const inner = mkScope(sc, 'struct', k);
            parseBlock(k + 1, e, inner); inner.e = e;
            if (T[e]) T[e].closes = 'record';
            k = e + 1; continue;
          }
          if (kind === 'enum') {
            for (let j = k + 1; j < e; j = jump(j, e)) if (isId(T[j]) && (isOp(T[j + 1], ',') || isOp(T[j + 1], '=') || j + 1 === e)) addSym({ name: T[j].v, type: 'int', cls: 'i32', cst: true, enumerator: true, dims: [], init: true, k: j, scope: sc, global: sc.global });
            if (T[e]) T[e].closes = 'record';
            k = e + 1; continue;
          }
          k = e + 1; continue;   // inițializare cu acolade
        }
        if (isOp(t, '}')) { end(k, -1); return k + 1; }
        k++;
      }
      if (k > s && endsStmt(T[k - 1], T[b]) && !headLike(s, k)) missingSemi(k - 1);
      end(k, -1);
      return b;
    }
    function defineFn(s, k, e, sc) {
      const h = fnHeader(s, k), fsc = mkScope(sc, 'fn', k);
      fsc.global = false;
      fsc.fn = { name: h.name, ret: h.ret, k: h.k, voidTok: h.voidTok, open: k, close: e };
      fns.push(fsc.fn);
      declared.add(h.name);
      params(h.p, h.q, fsc);
      parseBlock(k + 1, e, fsc);
      fsc.e = e;
    }
    function skipExpr(a, e) { let j = a; while (j < e && !isOp(T[j], ',')) j = jump(j, e); return j; }
    function parseDecl(s, e, sc) {
      if (isId(T[s]) && /^(return|using|typedef|delete|throw|goto|break|continue|case|template|friend|operator|new)$/.test(T[s].v)) return false;
      const ty = parseType(s, e);
      if (!ty) return false;
      let j = ty.end;
      if (j >= e) return true;
      if (ty.type === 'auto' && (isOp(T[j], '[') || ((isOp(T[j], '&') || isOp(T[j], '&&')) && isOp(T[j + 1], '[')))) {   // auto [a, b] = ...
        const o = isOp(T[j], '[') ? j : j + 1;
        for (let x = o + 1; x < (T[o].m ?? e); x++) if (isId(T[x])) addSym({ name: T[x].v, type: '', cls: '', dims: [], init: true, k: x, scope: sc, global: sc.global });
        return true;
      }
      let first = true, count = 0;
      const made = [];
      while (j < e) {
        let ptr = false, ref = false;
        while (isOp(T[j], '*') || isOp(T[j], '&') || isOp(T[j], '&&') || isId(T[j], 'const')) { if (T[j].v === '*') ptr = true; if (T[j].v[0] === '&') ref = true; j++; }
        if (!isId(T[j]) || KW.has(T[j].v)) break;
        const nameTok = j++;
        if (isOp(T[j], '(')) {
          const q = T[j].m ?? e;
          if (first && looksLikeParams(j, q)) { declared.add(T[nameTok].v); return true; }   // prototip
          made.push(addSym({ name: T[nameTok].v, type: ty.type, cls: ty.cls, cst: ty.cst, stat: ty.stat, ptr, ref, dims: [], init: true, k: nameTok, typeTok: ty.start, scope: sc, global: sc.global, field: sc.kind === 'struct' }));
          j = q + 1;
        } else {
          const dims = [];
          while (isOp(T[j], '[')) { const q = T[j].m ?? e; dims.push([j + 1, q]); j = q + 1; }
          let init = false, initRange = null;
          const dimEnd = j;
          if (isOp(T[j], '=')) { init = true; const a = j + 1; j = skipExpr(a, e); initRange = [a, j]; }
          else if (isOp(T[j], '{')) { init = true; j = (T[j].m ?? e) + 1; }
          else if (isOp(T[j], ':')) { init = true; j = e; }
          const sy = addSym({ name: T[nameTok].v, type: ty.type, cls: ty.cls, cst: ty.cst, stat: ty.stat, ptr, ref, dims, init, initRange, k: nameTok, dimEnd,
            typeTok: ty.start, typeEnd: ty.end, stmtS: s, scope: sc, global: sc.global, field: sc.kind === 'struct' });
          if (initRange && ty.cst && !dims.length) sy.val = evalConst(initRange[0], initRange[1], sc);
          made.push(sy);
        }
        first = false; count++;
        if (isOp(T[j], ',')) { j++; continue; }
        break;
      }
      made.forEach(x => { x.single = count === 1; });
      return true;
    }
    function analyzeStmt(s, e, sc, semi) {
      const decl = parseDecl(s, e, sc);
      stmts.push({ s, e, sc, semi, decl });
      if (sc.global && !decl) {
        const t0 = T[s];
        if (isId(t0) && (/^(cin|cout|cerr|printf|scanf|freopen|puts)$/.test(t0.v) || (T[s + 1] && T[s + 1].t === 'op' && (ASSIGN.has(T[s + 1].v) || T[s + 1].v === '++' || T[s + 1].v === '--'))))
          add(t0.s, T[e - 1].e, 'err', 'outside', 'Instrucțiunea asta e în afara oricărei funcții: codul care face ceva stă într-o funcție (de obicei în `main`).', 'Verifică acoladele: poate ai închis `main` prea devreme.');
      }
    }
    function evalConst(a, z, sc) {
      let j = a;
      const peek = () => (j < z ? T[j] : null);
      const prim = () => {
        const t = peek();
        if (!t) throw 0;
        if (t.t === 'num') { j++; const v = parseNum(t.v); if (v === null) throw 0; return v; }
        if (isOp(t, '(')) {
          const m = t.m;
          if (m === undefined || m >= z) throw 0;
          if (m > j + 1 && T.slice(j + 1, m).every(x => x.t === 'id' && (TYPE_KW.has(x.v) || alias.has(x.v)))) { j = m + 1; return prim(); }   // (int)
          j++; const v = sum(); if (!isOp(peek(), ')')) throw 0; j++; return v;
        }
        if (isOp(t, '-')) { j++; return -prim(); }
        if (isOp(t, '+')) { j++; return prim(); }
        if (t.t === 'id') {
          j++;
          if (macros.has(t.v)) { const v = macroNum(macros.get(t.v)); if (v === null) throw 0; return v; }
          const sy = lookup(t.v, t.i, sc || scopes[0]);
          if (sy && sy.cst && typeof sy.val === 'number') return sy.val;
          throw 0;
        }
        throw 0;
      };
      const mul = () => {
        let v = prim();
        for (;;) {
          const t = peek();
          if (isOp(t, '*')) { j++; v *= prim(); } else if (isOp(t, '/')) { j++; const d = prim(); if (!d) throw 0; v = Math.trunc(v / d); }
          else if (isOp(t, '%')) { j++; const d = prim(); if (!d) throw 0; v %= d; } else return v;
        }
      };
      const sum = () => { let v = mul(); for (;;) { const t = peek(); if (isOp(t, '+')) { j++; v += mul(); } else if (isOp(t, '-')) { j++; v -= mul(); } else return v; } };
      try { const v = sum(); return j === z ? v : null; } catch { return null; }
    }
    function splitArgs(p) {   // argumentele dintre ( și ), ca intervale [a, z)
      const q = T[p].m;
      if (q === undefined) return [];
      const r = [];
      let a = p + 1;
      for (let j = p + 1; j < q; j = jump(j, q)) if (isOp(T[j], ',')) { r.push([a, j]); a = j + 1; }
      if (q > p + 1) r.push([a, q]);
      return r;
    }

    // condițiile din if / while / for
    function condChecks(a, z) {
      if (z <= a || parseType(a, z)) return;
      const top = [];
      for (let j = a; j < z; j = jump(j, z)) top.push(j);
      const eq = top.find(j => isOp(T[j], '='));
      if (eq !== undefined) {
        add(T[eq].s, T[eq].e, 'warn', 'assign-cond', 'Aici atribui (`=`), nu compari (`==`): condiția e adevărată pentru orice valoare nenulă.', 'Pentru comparație se scrie `==`.',
          fix('Schimbă în ==', rep(T[eq].s, T[eq].e, '==')));
      }
      const segs = [[]];
      for (const j of top) { if (T[j].t === 'op' && /^(&&|\|\||,|\?|:)$/.test(T[j].v)) segs.push([]); else segs[segs.length - 1].push(j); }
      for (const sg of segs) {
        if (!sg.length || sg.some(j => T[j].t === 'id' && (TYPE_KW.has(T[j].v) || /_cast$/.test(T[j].v) || STD_TEMPL.has(T[j].v)))) continue;
        const rel = sg.filter(j => T[j].t === 'op' && REL.has(T[j].v));
        if (rel.length >= 2) {
          add(T[sg[0]].s, T[sg[sg.length - 1]].e, 'warn', 'chain', 'Comparația în lanț nu face ce pare: `a < b < c` compară întâi `a < b` (adică 0 sau 1) cu `c`.', 'Scrie două comparații legate cu `&&`: `a < b && b < c`.');
          break;
        }
      }
      // x == 1 || 2
      const ors = [[]];
      for (const j of top) { if (isOp(T[j], '||')) ors.push([]); else ors[ors.length - 1].push(j); }
      for (let x = 1; x < ors.length; x++) {
        const part = ors[x], prev = ors[x - 1];
        if (part.length !== 1) continue;
        const lit = T[part[0]];
        if (!((lit.t === 'num' && parseNum(lit.v) !== 0) || lit.t === 'chr')) continue;
        const eqAt = prev.findIndex(j => isOp(T[j], '=='));
        const lhs = eqAt === 1 && isId(T[prev[0]]) ? T[prev[0]].v : null;
        add(lit.s, lit.e, 'warn', 'or-const', `\`|| ${lit.v}\` e mereu adevărat: în C++, orice valoare nenulă înseamnă „adevărat”.`, lhs ? `Repetă variabila: \`${lhs} == ${T[prev[2]]?.v ?? '...'} || ${lhs} == ${lit.v}\`.` : 'Repetă comparația întreagă după `||`.',
          lhs ? fix(`Scrie ${lhs} == ${lit.v}`, ins(lit.s, `${lhs} == `)) : null);
      }
    }
    function loopTips(a, z) {
      for (let j = a; j < z; j++) {
        if (isId(T[j], 'strlen') && isOp(T[j + 1], '(')) add(T[j].s, T[j].e, 'tip', 'strlen-loop', '`strlen` numără toate caracterele la fiecare pas: bucla devine O(n²).', 'Calculează lungimea o dată, înainte de buclă: `int n = strlen(s);`.');
        if (isId(T[j], 'sqrt') && isOp(T[j + 1], '(')) add(T[j].s, T[j].e, 'tip', 'sqrt-loop', '`sqrt` se recalculează la fiecare pas și lucrează cu numere reale (rotunjiri).', 'Scrie condiția fără radical: `d * d <= n`.');
      }
    }

    parseBlock(0, T.length, mkScope(null, 'global', 0));

    /* ---------- 5. verificările pe instrucțiuni ---------- */
    const fieldNames = new Set(syms.filter(x => x.field).map(x => x.name));
    const userFns = new Set(fns.map(f => f.name));
    const streamOf = (j, sc) => {
      const t = T[j];
      if (!isId(t) || isOp(T[j - 1], '.') || isOp(T[j - 1], '->')) return '';
      if (t.v === 'cin') return 'in';
      if (t.v === 'cout' || t.v === 'cerr' || t.v === 'clog') return 'out';
      const sy = lookup(t.v, j, sc);
      if (!sy || sy.dims.length) return '';
      if (/^(ifstream|istream|istringstream)$/.test(sy.type)) return 'in';
      if (/^(ofstream|ostream|ostringstream)$/.test(sy.type)) return 'out';
      return '';
    };
    function operand(j, dir, sc) {   // tipul operandului care se termină (dir -1) sau începe (dir +1) la j
      const t = T[j];
      if (!t) return null;
      if (t.t === 'num') return { cls: isIntLit(t.v) ? (is64Lit(t.v) ? 'i64' : 'i32') : 'f', start: j, lit: true };
      if (dir < 0 && isOp(t, ']')) {
        let o = t.m;
        if (o === undefined) return null;
        while (isOp(T[o - 1], ']') && T[o - 1].m !== undefined) o = T[o - 1].m;
        const base = T[o - 1];
        if (!isId(base)) return null;
        const sy = lookup(base.v, o - 1, sc);
        return sy && sy.dims.length ? { cls: sy.cls, start: o - 1 } : null;
      }
      if (isId(t)) {
        if (dir < 0 && (isOp(T[j - 1], '.') || isOp(T[j - 1], '->'))) return null;
        if (dir > 0 && isOp(T[j + 1], '(')) return null;
        const sy = lookup(t.v, j, sc);
        if (!sy) return null;
        if (dir > 0 && isOp(T[j + 1], '[')) return sy.dims.length ? { cls: sy.cls, start: j } : null;
        return sy.dims.length || sy.ptr ? null : { cls: sy.cls, start: j };
      }
      return null;
    }
    function promoted(start, sc, kinds) {   // e deja ceva de tip mare în lanțul de înmulțiri/împărțiri din stânga?
      let j = start - 1;
      while (j >= 0 && (isOp(T[j], '*') || isOp(T[j], '/'))) {
        const L = operand(j - 1, -1, sc);
        if (isOp(T[j - 1], ')')) {
          const o = T[j - 1].m;
          if (o !== undefined && T.slice(o + 1, j - 1).every(x => x.t === 'id' && (TYPE_KW.has(x.v) || alias.has(x.v)))) {
            return kinds.includes(typeClass(T.slice(o + 1, j - 1).map(x => resolveType(x.v)).join(' ')));
          }
          return true;   // ceva între paranteze: nu știm, nu ne băgăm
        }
        if (!L) return true;
        if (kinds.includes(L.cls)) return true;
        j = L.start - 1;
      }
      if (isOp(T[j], ')')) {   // (long long)a * b
        const o = T[j].m;
        if (o !== undefined && o + 1 < j && T.slice(o + 1, j).every(x => x.t === 'id' && (TYPE_KW.has(x.v) || alias.has(x.v)))) return kinds.includes(typeClass(T.slice(o + 1, j).map(x => resolveType(x.v)).join(' ')));
      }
      return false;
    }
    function exprChecks(target, a, z, sc) {
      const cls = target.cls;
      if (z <= a) return;
      // valoare prea mare pentru tip
      let lit = null, neg = false;
      if (z - a === 1 && T[a].t === 'num') lit = T[a];
      else if (z - a === 2 && isOp(T[a], '-') && T[a + 1].t === 'num') { lit = T[a + 1]; neg = true; }
      if (lit && (cls === 'i32' || cls === 'i64')) {
        let big = false, huge = false;
        if (isIntLit(lit.v)) {
          try {
            const v = BigInt(lit.v.replace(/'/g, '').replace(/[uUlL]+$/, '').replace(/^0([0-7]+)$/, '0o$1'));
            const lim = /unsigned/.test(target.type) ? 4294967295n : 2147483647n;
            big = v > lim + (neg ? 1n : 0n);
            huge = v > 9223372036854775807n + (neg ? 1n : 0n);
          } catch { /* număr ciudat */ }
        } else { const v = parseNum(lit.v); big = v !== null && Math.abs(v) > 2147483647; huge = v !== null && Math.abs(v) > 9.2e18; }
        if (huge) add(lit.s, lit.e, 'err', 'too-big', 'Numărul ăsta nu încape nici în `long long` (maximul e cam 9,2 · 10¹⁸).', 'Dacă e un rezultat mare, îl ții modulo ceva, sau ca șir de cifre.');
        else if (big && cls === 'i32') {
          const tt = target.typeTok !== undefined ? T.slice(target.typeTok, target.typeEnd).find(x => isId(x, 'int')) : null;
          add(lit.s, lit.e, 'warn', 'too-big', `Valoarea nu încape în \`${target.type}\` (maximul e 2.147.483.647): rămâne din ea ceva fără sens.`, 'Folosește `long long`.',
            tt && target.single ? fix('Fă-o long long', rep(tt.s, tt.e, 'long long')) : null);
        }
      }
      if (cls === 'i32' || cls === 'i64') {
        for (let j = a; j < z; j++) if (isId(T[j], 'pow') && isOp(T[j + 1], '(')) {
          add(T[j].s, T[j].e, 'tip', 'pow-int', '`pow` lucrează cu numere reale: `pow(10, 2)` poate ieși 99,9999…, adică 99 într-un întreg.', 'Pentru puteri întregi, înmulțește într-un `for` (sau rotunjește: `llround(pow(...))`).');
          break;
        }
      }
      // doar operatorii care dau valoarea însăși: nu cei din indici [..] sau din argumentele unei funcții
      const value = [];
      for (let j = a; j < z;) {
        const t = T[j];
        if ((isOp(t, '[') || isOp(t, '{') || isOp(t, '(')) && t.m !== undefined && t.m < z) {
          const pv = T[j - 1], call = isOp(t, '(') && j > a && pv && ((pv.t === 'id' && !KW.has(pv.v)) || isOp(pv, ']') || isOp(pv, ')') || isOp(pv, '>'));
          if (!isOp(t, '(') || call) { j = t.m + 1; continue; }
        }
        value.push(j++);
      }
      if (cls === 'i64') {
        for (const j of value) {
          if (j <= a || j >= z - 1 || !isOp(T[j], '*')) continue;
          const L = operand(j - 1, -1, sc), R = operand(j + 1, 1, sc);
          if (!L || !R || L.lit || R.lit || L.cls !== 'i32' || R.cls !== 'i32' || promoted(L.start, sc, ['i64', 'f'])) continue;
          const ln = T[L.start].v, rn = T[R.start].v;
          add(T[L.start].s, T[j + 1].e, 'tip', 'int-mul', `\`${ln} * ${rn}\` se calculează în \`int\`, deci poate depăși 2 miliarde înainte să ajungă în \`long long\`.`, `Scrie \`1LL * ${ln} * ${rn}\`.`,
            fix('Pune 1LL *', ins(T[L.start].s, '1LL * ')));
          break;
        }
      }
      if (cls === 'f') {
        for (const j of value) {
          if (j <= a || j >= z - 1 || !isOp(T[j], '/')) continue;
          const L = operand(j - 1, -1, sc), R = operand(j + 1, 1, sc);
          if (!L || !R || !/^i(32|64)$/.test(L.cls) || !/^i(32|64)$/.test(R.cls) || promoted(L.start, sc, ['f'])) continue;
          add(T[L.start].s, T[R.start].e, 'tip', 'int-div', 'Împărțire între numere întregi: `7 / 2` dă `3`, nu `3.5`, chiar dacă rezultatul ajunge într-un `double`.', `Scrie \`(double)${T[L.start].v} / ${T[R.start].v}\`.`,
            fix('Pune (double)', ins(T[L.start].s, '(double)')));
          break;
        }
      }
    }
    const oneChar = v => v.startsWith('"') && /^(\\(x[0-9a-fA-F]+|[0-7]{1,3}|.)|[^\\"])$/.test(v.slice(1, -1)) && v.endsWith('"');
    function charish(end, sc) {   // ce e în stânga lui ==: un caracter? ('char' sigur, 'elem' necunoscut, '' nu)
      const t = T[end];
      if (isOp(t, ']')) {
        let o = t.m, groups = 1;
        if (o === undefined) return '';
        while (isOp(T[o - 1], ']') && T[o - 1].m !== undefined) { o = T[o - 1].m; groups++; }
        const base = T[o - 1];
        if (!isId(base)) return '';
        const sy = lookup(base.v, o - 1, sc);
        if (!sy) return 'elem';
        if (sy.type === 'string' && groups === sy.dims.length + 1) return 'char';
        if (sy.cls === 'c' && groups === sy.dims.length) return 'char';
        if (sy.cls && sy.cls !== 'c' && groups === sy.dims.length && sy.type !== 'string') return 'elem';
        return '';
      }
      if (isId(t) && !isOp(T[end - 1], '.') && !isOp(T[end - 1], '->')) { const sy = lookup(t.v, end, sc); return sy && sy.cls === 'c' && !sy.dims.length && !sy.ptr ? 'char' : ''; }
      return '';
    }
    const strFix = lit => fix(`Scrie '${lit.v.slice(1, -1)}'`, rep(lit.s, lit.e, `'${lit.v.slice(1, -1).replace(/^'$/, "\\'")}'`));
    const textOf = (v, fmt) => {
      let x = v.replace(/^[uUL8R]*"/, '').replace(/"$/, '').replace(/\\[ntr0\\"']/g, ' ');
      if (fmt) x = x.replace(/%[-+ #0]*\d*(\.\d+)?(hh|h|ll|l|L|z|j|t|I64)?[a-zA-Z%]/g, ' ');
      return x.trim();
    };
    const PROMPT = /(introdu|introduce|tastea|dati |dați |da-mi|citeste|citește|scrieti|scrieți|enter |input|give me)/i;
    function delStmtEdit(s, semi, e) {
      const a = T[s].s, z = semi >= 0 ? T[semi].e : T[e - 1].e;
      const la = lineOf(a), lz = lineOf(z - 1);
      if (!src.slice(LS[la], a).trim() && !src.slice(z, lineEnd(lz)).trim()) return rep(LS[la], Math.min(src.length, lineEnd(lz) + 1), '');
      return rep(a, z, '');
    }
    let endlTold = false;
    for (const S of stmts) {
      const { s, e, sc, semi } = S;
      const dir0 = S.head ? '' : streamOf(s, sc);
      // săgețile întoarse și virgula din citire / afișare
      for (let j = s; j < e; j++) {
        const d = streamOf(j, sc);
        if (!d) continue;
        const bad = d === 'in' ? '<<' : '>>';
        if (isOp(T[j + 1], bad)) {
          const edits = [];
          for (let x = j + 1; x < e; x = jump(x, e)) if (isOp(T[x], bad)) edits.push(rep(T[x].s, T[x].e, d === 'in' ? '>>' : '<<'));
          add(T[j].s, T[j + 1].e, 'err', 'stream-dir', d === 'in' ? `\`${T[j].v}\` citește cu \`>>\`: datele curg din \`${T[j].v}\` spre variabile.` : `\`${T[j].v}\` afișează cu \`<<\`: datele curg spre \`${T[j].v}\`.`,
            d === 'in' ? `Scrie \`${T[j].v} >> x;\`.` : `Scrie \`${T[j].v} << x;\`.`, fix('Întoarce săgețile', ...edits));
        }
      }
      if (dir0) {
        for (let j = s; j < e; j = jump(j, e)) {
          if (!isOp(T[j], ',')) continue;
          const nx = T[j + 1], name = isId(nx) ? `\`${nx.v}\`` : 'ce urmează';
          add(T[j].s, (nx || T[j]).e, 'warn', 'stream-comma', dir0 === 'in' ? `Virgula nu citește: ${name} rămâne fără valoare.` : `Virgula nu afișează: ${name} nu apare deloc.`,
            dir0 === 'in' ? 'Leagă citirile cu `>>`: `cin >> a >> b;`.' : 'Leagă afișările cu `<<`: `cout << a << b;`.', fix(dir0 === 'in' ? 'Pune >>' : 'Pune <<', rep(T[j].s, T[j].e, dir0 === 'in' ? ' >>' : ' <<')));
          break;
        }
      }
      // x == 5;  (o comparație care nu face nimic)
      if (isId(T[s]) && !S.decl && !S.head) {
        let j = s + 1;
        while (isOp(T[j], '[') && T[j].m !== undefined && T[j].m < e) j = T[j].m + 1;
        if (isOp(T[j], '==')) add(T[j].s, T[j].e, 'warn', 'eq-stmt', 'Comparația asta nu face nimic: rezultatul ei se aruncă.', 'Ca să dai o valoare, folosește `=`.', fix('Schimbă în =', rep(T[j].s, T[j].e, '=')));
      }
      for (let j = s; j < e; j++) {
        const t = T[j];
        // .size fără paranteze
        if ((isOp(t, '.') || isOp(t, '->')) && isId(T[j + 1]) && METHODS.has(T[j + 1].v) && !isOp(T[j + 2], '(') && !fieldNames.has(T[j + 1].v)) {
          const m = T[j + 1];
          add(m.s, m.e, 'err', 'method-parens', `\`${m.v}\` e o funcție: îi trebuie paranteze, \`${m.v}()\`.`, '', fix(`Scrie ${m.v}()`, ins(m.e, '()')));
        }
        // caracter comparat cu un șir
        if (t.t === 'op' && (t.v === '==' || t.v === '!=' || t.v === '=')) {
          const R = T[j + 1], L = T[j - 1];
          if (R && R.t === 'str' && oneChar(R.v) && !isOp(T[j + 2], '+')) {
            const c = charish(j - 1, sc);
            if (c === 'char' || (c === 'elem' && t.v !== '=')) add(R.s, R.e, 'err', 'char-str', t.v === '=' ? 'Un caracter primește o valoare între apostrofuri, nu între ghilimele.' : 'Compari un caracter cu un șir de caractere. Pentru un singur caracter se folosesc apostrofuri.', `Scrie \`'${R.v.slice(1, -1)}'\`.`, strFix(R));
          }
          if (L && L.t === 'str' && oneChar(L.v) && t.v !== '=' && isId(R) && isOp(T[j + 2], '[') && T[j + 2].m !== undefined) {
            let z = T[j + 2].m;
            while (isOp(T[z + 1], '[') && T[z + 1].m !== undefined) z = T[z + 1].m;
            if (charish(z, sc) === 'char') add(L.s, L.e, 'err', 'char-str', 'Compari un caracter cu un șir de caractere. Pentru un singur caracter se folosesc apostrofuri.', `Scrie \`'${L.v.slice(1, -1)}'\`.`, strFix(L));
          }
        }
        // system("pause"), getch()
        if (isId(t, 'system') && isOp(T[j + 1], '(') && T[j + 2]?.t === 'str' && /pause|cls/i.test(T[j + 2].v)) {
          const pause = /pause/i.test(T[j + 2].v);
          add(t.s, (T[T[j + 1].m] || t).e, 'warn', 'system', pause ? '`system("pause")` așteaptă o tastă pe care evaluatorul n-o apasă niciodată.' : '`system("cls")` n-are ce curăța pe evaluator.',
            'Șterge rândul: programul tău nu trebuie să aștepte pe nimeni.', j === s ? fix('Șterge rândul', delStmtEdit(s, semi, e)) : null);
        }
        if (isId(t) && /^(getch|_getch|getche|clrscr)$/.test(t.v) && isOp(T[j + 1], '(') && !declared.has(t.v)) {
          add(t.s, t.e, 'err', 'conio', `\`${t.v}()\` vine din \`<conio.h>\`, care nu există pe evaluator.`, 'Șterge rândul.', j === s ? fix('Șterge rândul', delStmtEdit(s, semi, e)) : null);
        }
        // memset cu o valoare care nu e 0 sau -1
        if (isId(t, 'memset') && isOp(T[j + 1], '(')) {
          const args = splitArgs(j + 1);
          if (args.length === 3 && isId(T[args[0][0]])) {
            const base = T[args[0][0]], sy = lookup(base.v, base.i, sc), [a1, z1] = args[1];
            let val = null;
            if (z1 - a1 === 1 && T[a1].t === 'num') val = parseNum(T[a1].v);
            else if (z1 - a1 === 2 && isOp(T[a1], '-') && T[a1 + 1].t === 'num') val = -parseNum(T[a1 + 1].v);
            if (sy && sy.dims.length && /^(i32|i64|f)$/.test(sy.cls) && val !== null && ![0, -1, 63, 127, 128, 255, 0x3f3f3f3f, 0x7f7f7f7f].includes(val)) {
              const b = val & 255, as = (b * 16843009) | 0;
              add(T[a1].s, T[z1 - 1].e, 'warn', 'memset', `\`memset\` umple octet cu octet: cu ${val}, ${sy.cls === 'i32' ? `fiecare element devine ${as}` : 'elementele devin cu totul altceva'}, nu ${val}.`,
                `Pentru o valoare oarecare folosește \`fill(${base.v}, ${base.v} + n, ${val});\`.`);
            }
          }
        }
        // endl în bucle
        if (!endlTold && sc.loop && isId(t, 'endl') && !macros.has('endl') && !isOp(T[j - 1], '.')) {
          endlTold = true;
          add(t.s, t.e, 'tip', 'endl', '`endl` golește bufferul la fiecare rând: la ieșiri mari, programul devine mult mai lent.', "Scrie `'\\n'` în loc de `endl`.", fix("Scrie '\\n'", rep(isOp(T[j - 1], '::') && isId(T[j - 2], 'std') ? T[j - 2].s : t.s, t.e, "'\\n'")));
        }
        // scanf / printf
        if (isId(t) && /^(scanf|printf|fscanf|fprintf)$/.test(t.v) && isOp(T[j + 1], '(')) ioCheck(j, sc);
      }
      // textul afișat
      if (dir0 === 'out' || (isId(T[s], 'printf') && isOp(T[s + 1], '('))) {
        const isPf = dir0 !== 'out';
        for (let j = s; j < e; j++) {
          if (T[j].t !== 'str') continue;
          if (!isPf && !isOp(T[j - 1], '<<')) continue;
          if (isPf && j !== s + 2) continue;
          const txt = textOf(T[j].v, isPf);
          if (!/[a-zăâîșțşţ]/.test(txt)) continue;
          const prompt = PROMPT.test(txt + ' ');
          if (!prompt && txt.split(/\s+/).length < 2 && !/[:=]$/.test(txt)) continue;
          const only = !isPf && j === s + 2 && (isOp(T[j + 1], ';') || j + 1 === e);
          add(T[j].s, T[j].e, prompt ? 'warn' : 'tip', 'out-text', prompt ? 'Evaluatorul nu e om: nu trebuie rugat să introducă date. Mesajul ăsta ajunge în ieșire și îți strică testul.'
            : 'Evaluatorul compară exact ce afișezi: dacă enunțul nu cere textul ăsta, testul pică.', prompt ? 'Citește direct, fără mesaje.' : 'Afișează doar rezultatul, în formatul din exemplu.',
            isPf ? null : only ? fix('Șterge mesajul', delStmtEdit(s, semi, e)) : fix('Șterge textul', rep(T[j - 1].s, T[j].e, '')));
          break;
        }
      }
      // atribuiri: x = ...
      if (!S.decl && !S.head && isId(T[s])) {
        let j = s + 1;
        while (isOp(T[j], '[') && T[j].m !== undefined && T[j].m < e) j = T[j].m + 1;
        if (T[j] && T[j].t === 'op' && ASSIGN.has(T[j].v) && j < e) {
          const sy = lookup(T[s].v, s, sc);
          if (sy && (j === s + 1 ? !sy.dims.length : sy.dims.length)) exprChecks({ cls: sy.cls, type: sy.type }, j + 1, e, sc);
        }
      }
    }
    for (const sy of syms) if (sy.initRange) {
      const S = stmts.find(x => x.s <= sy.k && sy.k < x.e) || { sc: sy.scope };
      if (!sy.dims.length && !sy.ptr) exprChecks(sy, sy.initRange[0], sy.initRange[1], S.sc);
      const [a, z] = sy.initRange;
      if (sy.cls === 'c' && !sy.dims.length && !sy.ptr && z - a === 1 && T[a].t === 'str' && oneChar(T[a].v))
        add(T[a].s, T[a].e, 'err', 'char-str', 'Un caracter primește o valoare între apostrofuri, nu între ghilimele.', `Scrie \`'${T[a].v.slice(1, -1)}'\`.`, strFix(T[a]));
    }
    function ioCheck(j, sc) {
      const name = T[j].v, isScan = /scanf/.test(name), args = splitArgs(j + 1);
      const fi = name[0] === 'f' ? 1 : 0;
      if (args.length <= fi) return;
      const fa = args[fi];
      if (fa[1] - fa[0] !== 1 || T[fa[0]].t !== 'str') return;
      const ft = T[fa[0]], re = /%([-+ #0]*)(\*|\d+)?(?:\.(\*|\d+))?(hh|h|ll|l|L|z|j|t|I64)?([diouxXeEfFgGaAcspn%])/g;
      let m, ai = fi + 1;
      while ((m = re.exec(ft.v))) {
        if (m[5] === '%') continue;
        if (m[2] === '*' || m[3] === '*') { if (!isScan) return; continue; }   // %*d: citit și aruncat
        const arg = args[ai++];
        if (!arg) return;
        const conv = m[5], len = m[4] || '', specAt = ft.s + m.index, spec = m[0];
        let [a, z] = arg, amp = false;
        if (isOp(T[a], '&')) { amp = true; a++; }
        if (!isId(T[a])) continue;
        const sy = lookup(T[a].v, a, sc);
        if (!sy || sy.ptr || !sy.cls) continue;
        let idx = 0, x = a + 1;
        while (isOp(T[x], '[') && T[x].m !== undefined && T[x].m < z) { idx++; x = T[x].m + 1; }
        if (x !== z) continue;   // o expresie: nu ne băgăm
        const elem = idx === sy.dims.length;   // un element, nu un vector
        if (!elem) continue;
        const numeric = /[diouxXeEfFgGaAc]/.test(conv);
        if (isScan && numeric && !amp) {
          add(T[a].s, T[z - 1].e, 'warn', 'scanf-amp', `Lipsește \`&\`: \`scanf\` are nevoie de adresa lui \`${T[a].v}\`, adică \`&${T[a].v}\`.`, 'Fără `&`, scrie la o adresă la întâmplare (și programul pică).', fix('Pune &', ins(T[a].s, '&')));
          continue;
        }
        const want = sy.cls === 'i64' ? 'lld' : sy.cls === 'f' ? (isScan ? (/float/.test(sy.type) ? 'f' : 'lf') : 'f') : sy.cls === 'c' ? 'c' : 'd';
        const got = len + conv;
        const fam = c => (/^(lld|lli|llu|I64d)$/.test(c) ? 'i64' : /^(d|i|u|x|X|o|hd|hhd)$/.test(c) ? 'i32' : /^(f|lf|e|g|Lf|le|lg)$/.test(c) ? 'f' : /^c$/.test(c) ? 'c' : '?');
        const ok = fam(got) === (sy.cls === 'b' ? 'i32' : sy.cls) || (sy.cls === 'c' && fam(got) === 'i32' && !isScan) || (!isScan && sy.cls === 'f' && /^(f|lf|e|g)$/.test(got)) || (sy.cls === 'i32' && fam(got) === 'c' && !isScan);
        const exact = isScan && sy.cls === 'f' && got !== want && fam(got) === 'f';
        if ((!ok || exact) && fam(got) !== '?') {
          const newSpec = spec.replace(/(hh|h|ll|l|L|z|j|t|I64)?[a-zA-Z]$/, want);
          add(specAt, specAt + spec.length, 'warn', 'format', `\`${T[a].v}\` e \`${sy.type}\`, dar \`${spec}\` ${isScan ? 'citește' : 'afișează'} ${{ i32: 'un int', i64: 'un long long', f: /f$/.test(got) && !/lf/.test(got) && isScan ? 'un float' : 'un număr real', c: 'un caracter' }[fam(got)]}.`,
            `Pentru \`${sy.type}\` se folosește \`%${want}\`.`, fix(`Scrie %${want}`, rep(specAt, specAt + spec.length, newSpec)));
        }
      }
    }

    /* ---------- 6. buclele ---------- */
    function modified(a, z) {
      const set = new Set();
      for (let j = a; j < z; j++) {
        const t = T[j];
        if (!isId(t) || isOp(T[j - 1], '.') || isOp(T[j - 1], '->')) continue;
        let after = j + 1;
        while (isOp(T[after], '[') && T[after].m !== undefined) after = T[after].m + 1;
        const nx = T[after], pv = T[j - 1];
        if (nx && nx.t === 'op' && (ASSIGN.has(nx.v) || nx.v === '++' || nx.v === '--' || nx.v === '.' || nx.v === '->')) set.add(t.v);
        if (pv && pv.t === 'op' && (pv.v === '++' || pv.v === '--' || pv.v === '>>' || pv.v === '&')) set.add(t.v);
        const pp = PP[j];
        if (pp > 0 && isId(T[pp - 1]) && !CTRL.has(T[pp - 1].v)) set.add(t.v);
      }
      return set;
    }
    const hasExit = (a, z) => T.slice(a, z).some(t => isId(t) && /^(break|return|goto|throw|exit|abort)$/.test(t.v));
    const callsUser = (a, z) => T.slice(a, z).some(t => isId(t) && userFns.has(t.v) && isOp(T[t.i + 1], '('));
    function stepOf(a, z) {
      if (z - a === 2 && isId(T[a]) && (isOp(T[a + 1], '++') || isOp(T[a + 1], '--'))) return { v: T[a].v, tok: a, dir: T[a + 1].v === '++' ? 1 : -1, flip: rep(T[a + 1].s, T[a + 1].e, T[a + 1].v === '++' ? '--' : '++') };
      if (z - a === 2 && isId(T[a + 1]) && (isOp(T[a], '++') || isOp(T[a], '--'))) return { v: T[a + 1].v, tok: a + 1, dir: T[a].v === '++' ? 1 : -1, flip: rep(T[a].s, T[a].e, T[a].v === '++' ? '--' : '++') };
      if (z - a >= 3 && isId(T[a]) && T[a + 1].t === 'op' && /^(\+=|-=|\*=|\/=|<<=|>>=)$/.test(T[a + 1].v)) {
        const v = T[a + 1].v, neg = z - a === 3 && T[a + 2].t === 'num' ? parseNum(T[a + 2].v) < 0 : false;
        const dir = (/^(\+=|\*=|<<=)$/.test(v) ? 1 : -1) * (neg ? -1 : 1);
        const flipTo = { '+=': '-=', '-=': '+=', '*=': '/=', '/=': '*=', '<<=': '>>=', '>>=': '<<=' }[v];
        return { v: T[a].v, tok: a, dir, flip: rep(T[a + 1].s, T[a + 1].e, flipTo) };
      }
      if (z - a >= 5 && isId(T[a]) && isOp(T[a + 1], '=') && isId(T[a + 2], T[a].v) && (isOp(T[a + 3], '+') || isOp(T[a + 3], '-')) && z - a === 5 && T[a + 4].t === 'num') return { v: T[a].v, tok: a, dir: T[a + 3].v === '+' ? 1 : -1 };
      return null;
    }
    for (const L of loops) {
      if (L.kw === 'for' && L.parts) {
        const [ca, cz] = L.parts.cond, [sa, sz] = L.parts.step;
        if (cz - ca < 3 || !isId(T[ca]) || !(T[ca + 1].t === 'op' && /^(<|<=|>|>=|!=)$/.test(T[ca + 1].v))) continue;
        const V = T[ca].v, op = T[ca + 1].v, step = stepOf(sa, sz);
        if (!step) continue;
        const body = modified(L.bs, L.be);
        if (step.v !== V) {
          if (!body.has(V) && !modified(ca, cz).has(V) && !callsUser(L.bs, L.be)) {
            add(T[step.tok].s, T[step.tok].e, 'warn', 'for-var', `Condiția e despre \`${V}\`, dar pasul modifică \`${step.v}\`: \`${V}\` nu se schimbă, deci bucla nu se mai oprește.`,
              `Probabil voiai \`${V}\` în loc de \`${step.v}\` (o scăpare clasică la bucle imbricate).`, fix(`Schimbă în ${V}`, rep(T[step.tok].s, T[step.tok].e, V)));
          }
          continue;
        }
        if (!body.has(V) && ((/^</.test(op) && step.dir < 0) || (/^>/.test(op) && step.dir > 0))) {
          add(T[sa].s, T[sz - 1].e, 'warn', 'for-dir', step.dir < 0 ? `\`${V}\` scade, dar condiția \`${V} ${op} ...\` așteaptă să crească: bucla nu se mai oprește (sau nici nu pornește).`
            : `\`${V}\` crește, dar condiția \`${V} ${op} ...\` așteaptă să scadă: bucla nu se mai oprește (sau nici nu pornește).`,
            step.dir < 0 ? `Probabil voiai \`${V}++\`.` : `Probabil voiai \`${V}--\`.`, step.flip ? fix('Întoarce pasul', step.flip) : null);
        }
        if ((op === '<=' || op === '<') && !body.has(V)) {
          const bound = evalConst(ca + 2, cz, L.scope);
          if (bound === null) continue;
          const maxI = op === '<=' ? bound : bound - 1;
          const told = new Set();
          for (let j = L.bs; j < L.be; j++) {
            if (!isId(T[j]) || !isOp(T[j + 1], '[') || told.has(T[j].v) || isOp(T[j - 1], '.')) continue;
            const sy = lookup(T[j].v, j, L.scope);
            if (!sy || !sy.dims.length) continue;
            let p = j + 1, d = 0;
            while (isOp(T[p], '[') && T[p].m !== undefined && d < sy.dims.length) {
              if (T[p].m === p + 2 && isId(T[p + 1], V)) {
                const [da, dz] = sy.dims[d], D = evalConst(da, dz, sy.scope);
                if (D !== null && maxI >= D) {
                  told.add(T[j].v);
                  const lit = dz - da === 1 && T[da].t === 'num';
                  add(T[j].s, T[T[p].m].e, 'warn', 'bounds', `\`${V}\` ajunge până la ${maxI}, dar \`${T[j].v}\` are doar ${D} elemente pe poziția asta: indicii merg de la 0 la ${D - 1}.`,
                    `Declară \`${T[j].v}\` cu cel puțin ${maxI + 1} elemente (în concursuri se pune de obicei puțin mai mult decât maximul).`,
                    lit ? fix(`Mărește la [${maxI + 1}]`, rep(T[da].s, T[da].e, String(maxI + 1))) : null);
                }
              }
              p = T[p].m + 1; d++;
            }
          }
        }
      }
      if (L.kw === 'while' || L.kw === 'do') {
        const a = L.p + 1, z = L.q;
        const ct = T.slice(a, z);
        const under = [T[L.k].s, T[L.q].e];
        if (ct.length === 1 && (ct[0].v === '1' || ct[0].v === 'true')) {
          if (!hasExit(L.bs, L.be)) add(under[0], under[1], 'warn', 'while-true', `Bucla \`${L.kw === 'do' ? 'do ... while' : 'while'} (${ct[0].v})\` nu are niciun \`break\` sau \`return\`: nu se oprește niciodată.`, 'Pune un `break` când ai terminat.');
          continue;
        }
        if (ct.some((t, x) => (t.t === 'op' && (t.v === '>>' || t.v === '<<' || t.v === '.' || t.v === '->' || t.v === '++' || t.v === '--' || ASSIGN.has(t.v) || t.v === '*')) || (isId(t) && isOp(ct[x + 1], '(')))) continue;
        const names = new Set();
        let unknown = false;
        for (const t of ct) {
          if (!isId(t) || KW.has(t.v)) continue;
          const sy = lookup(t.v, t.i, L.scope);
          if (sy && !sy.cst) names.add(t.v);
          else if (!sy && !macros.has(t.v)) unknown = true;
        }
        if (unknown || !names.size || hasExit(L.bs, L.be) || callsUser(L.bs, L.be)) continue;
        const mods = modified(L.bs, L.be);
        if ([...names].some(x => mods.has(x))) continue;
        const list = [...names], first = list[0];
        const digits = T.slice(L.bs, L.be).some((t, x, arr) => isId(t, first) && isOp(arr[x + 1], '%') && arr[x + 2]?.v === '10');
        add(under[0], under[1], 'warn', 'while-stuck', `Nimic din condiție nu se schimbă în buclă: ${list.map(x => `\`${x}\``).join(', ')} ${list.length > 1 ? 'rămân' : 'rămâne'} la fel, deci bucla nu se mai oprește.`,
          digits ? `Ai uitat \`${first} /= 10;\`?` : `Modifică \`${first}\` în corpul buclei.`);
      }
    }
    // switch fără break
    for (const sw of switches) {
      const body = sw.bs;
      if (!isOp(T[body], '{') || T[body].m === undefined) continue;
      const z = T[body].m, labels = [];
      for (let j = body + 1; j < z; j = jump(j, z)) if (isId(T[j], 'case') || (isId(T[j], 'default') && isOp(T[j + 1], ':'))) labels.push(j);
      for (let x = 0; x + 1 < labels.length; x++) {
        const from = labels[x], to = labels[x + 1];
        let c = from + 1;
        while (c < to && !isOp(T[c], ':')) c++;
        if (to - (c + 1) <= 0) continue;
        if (T.slice(c + 1, to).some(t => isId(t) && /^(break|return|continue|goto|throw|exit|fallthrough)$/.test(t.v))) continue;
        const prevLn = lineOf(T[to - 1].s);
        add(T[to].s, T[to].e, 'warn', 'fallthrough', 'Cazul de deasupra nu se termină cu `break`: execuția „cade” și în cazul ăsta.', 'Pune `break;` la finalul cazului de deasupra (dacă nu e intenționat).',
          T[to].nl ? fix('Pune break;', ins(LS[lineOf(T[to].s)], ' '.repeat(indentOf(prevLn)) + 'break;\n')) : null);
      }
    }

    /* ---------- 7. funcțiile ---------- */
    const mains = fns.filter(f => f.name === 'main');
    if (!mains.length && !bracketTrouble && T.some(t => t.t === 'id') && !T.some(t => t.t === 'id' && /^m[a-z]{2}n$/i.test(t.v) && osa(t.v.toLowerCase(), 'main') <= 1)) {
      const t0 = T.find(t => t.t !== 'pp') || T[0];
      add(t0.s, t0.e, 'err', 'no-main', 'Nu există funcția `main`: programul n-are de unde să pornească.', 'Orice program C++ începe cu `int main() { ... }`.');
    }
    for (const f of mains) {
      if (f.ret === null) add(T[f.k].s, T[f.k].e, 'err', 'main-type', '`main` are nevoie de tip: `int main()`.', '', fix('Scrie int main', ins(T[f.k].s, 'int ')));
      else if (f.ret === 'void' && f.voidTok >= 0) add(T[f.voidTok].s, T[f.k].e, 'err', 'void-main', '`void main()` nu e C++ standard: g++ îl refuză.', 'Scrie `int main()`.', fix('Schimbă în int main', rep(T[f.voidTok].s, T[f.voidTok].e, 'int')));
    }
    for (const f of fns) {
      if (f.name === 'main' || !f.ret) continue;
      const body = T.slice(f.open + 1, f.close);
      if (body.some((t, x) => isOp(t, ']') && isOp(body[x + 1], '('))) continue;   // are lambda-uri: nu ne băgăm
      if (f.ret !== 'void' && f.ret !== 'auto' && !body.some(t => isId(t) && /^(return|throw|exit|abort|assert)$/.test(t.v)))
        add(T[f.k].s, T[f.k].e, 'warn', 'no-return', `Funcția \`${f.name}\` promite un rezultat (\`${f.ret}\`), dar n-are niciun \`return\`: rezultatul e la întâmplare.`, 'Adaugă `return ...;` sau fă-o `void` dacă nu întoarce nimic.');
      if (f.ret === 'void') for (const t of body) if (isId(t, 'return') && !isOp(T[t.i + 1], ';')) {
        add(t.s, t.e, 'err', 'void-return', `Funcția \`${f.name}\` e \`void\`: \`return\` nu poate întoarce o valoare.`, 'Scrie doar `return;` sau schimbă tipul funcției.');
        break;
      }
    }

    /* ---------- 8. variabilele ---------- */
    const seen = new Map();
    for (const sy of syms) {
      if (sy.enumerator) continue;
      const key = sy.scope.id + ':' + sy.name, prev = seen.get(key);
      if (!prev) { seen.set(key, sy); continue; }
      const canFix = sy.single && sy.typeTok !== undefined && sy.stmtS === sy.typeTok;
      add(T[sy.k].s, T[sy.k].e, 'err', 'redeclared', `\`${sy.name}\` e deja declarat mai sus, în același bloc (rândul ${lineOf(T[prev.k].s) + 1}).`, 'Ca să refolosești variabila, scrie fără tip: `x = ...`. Altfel, alege alt nume.',
        canFix ? fix('Refolosește variabila', rep(T[sy.typeTok].s, T[sy.k].s, '')) : null);
    }
    const iosIn = [...inc].some(x => IOS_LIKE.has(x) || x === 'string' || x === 'vector' || x === 'algorithm');
    for (const sy of syms) {
      // nume globale care se ciocnesc cu biblioteca
      if (sy.global && !sy.enumerator) {
        const cH = C_GLOBAL[sy.name];
        const clash = cH && (hasBits || inc.has(cH)) ? `\`${sy.name}\` e deja o funcție din \`<${cH}>\`: o variabilă globală cu același nume nu compilează.`
          : RENAME[sy.name] && usingStd && (hasBits || (STD_AMBIG_IOS.has(sy.name) && iosIn)) ? `Cu \`using namespace std\`, numele \`${sy.name}\` e deja luat (\`std::${sy.name}\`): compilatorul nu știe la care te referi.` : null;
        if (clash) {
          let nn = RENAME[sy.name] || sy.name + '_';
          while (declared.has(nn)) nn += '_';
          const edits = T.filter(t => isId(t, sy.name) && !isOp(T[t.i - 1], '.') && !isOp(T[t.i - 1], '->') && !isOp(T[t.i - 1], '::')).map(t => rep(t.s, t.e, nn));
          add(T[sy.k].s, T[sy.k].e, 'err', 'name-clash', clash, `Redenumește-o, de exemplu \`${nn}\`.`, fix(`Redenumește în ${nn}`, ...edits));
        }
      }
      // vectori: dimensiuni care nu sunt constante
      for (const [da, dz] of sy.dims) {
        if (dz <= da || sy.param) continue;
        const ids = T.slice(da, dz).filter(t => isId(t) && !KW.has(t.v) && !macros.has(t.v));
        const vars = ids.map(t => ({ t, s: lookup(t.v, t.i, sy.scope) })).filter(x => x.s && !x.s.cst && !x.s.enumerator);
        if (!vars.length) continue;
        if (sy.global || sy.scope.kind === 'struct') {
          add(T[da].s, T[dz - 1].e, 'err', 'global-vla', `Dimensiunea unui vector ${sy.global ? 'global' : 'dintr-un struct'} trebuie să fie o constantă, nu \`${vars[0].t.v}\`.`, 'Pune valoarea maximă din enunț, de exemplu `int v[100005];` (sau `const int NMAX = 100005;`).');
          continue;
        }
        const nv = vars[0].s;
        if (nv.init || nv.param) continue;
        const firstWrite = T.find(t => t.i > nv.k && isId(t, nv.name) && (isOp(T[t.i - 1], '>>') || isOp(T[t.i - 1], '&') || (T[t.i + 1] && T[t.i + 1].t === 'op' && ASSIGN.has(T[t.i + 1].v))));
        if (!firstWrite || firstWrite.i > sy.k) {
          add(T[da].s, T[dz - 1].e, 'warn', 'vla-early', `\`${sy.name}\` are \`${nv.name}\` elemente, dar \`${nv.name}\` încă n-are valoare aici${firstWrite ? `: o citești abia la rândul ${lineOf(firstWrite.s) + 1}` : ''}.`,
            'Declară vectorul după citire sau, mai sigur, cu dimensiunea maximă din enunț.');
        }
      }
      // variabile locale folosite înainte să primească o valoare
      if (sy.global || sy.stat || sy.param || sy.init || sy.field || sy.ptr || sy.ref || !sy.scope.fn || !/^(i32|i64|f|c|b)$/.test(sy.cls) || sy.scope.kind === 'struct') continue;
      const z = sy.scope.e;
      for (let k = (sy.dimEnd ?? sy.k + 1); k < z; k++) {
        const t = T[k];
        if (!isId(t, sy.name) || isOp(T[k - 1], '.') || isOp(T[k - 1], '->') || isOp(T[k - 1], '::')) continue;
        let after = k + 1;
        if (sy.dims.length) {
          if (!isOp(T[after], '[')) break;   // vectorul întreg, dat unei funcții: nu știm
          while (isOp(T[after], '[') && T[after].m !== undefined) after = T[after].m + 1;
        }
        const pv = T[k - 1], nx = T[after];
        let bad = false;
        if (pv && pv.t === 'op' && (pv.v === '++' || pv.v === '--')) bad = true;
        else if (pv && pv.t === 'op' && (pv.v === '>>' || pv.v === '&')) break;
        else if (nx && nx.t === 'op' && (nx.v === '++' || nx.v === '--' || (ASSIGN.has(nx.v) && nx.v !== '='))) bad = true;
        else if (isOp(nx, '=')) {
          let x = after + 1;
          while (x < T.length && !isOp(T[x], ';') && !isOp(T[x], ',')) { if (isId(T[x], sy.name) && !isOp(T[x - 1], '.')) { bad = true; break; } x = jump(x, T.length); }
          if (!bad) break;
        } else if (isOp(pv, '<<')) {
          const S = stmts.find(st => st.s <= k && k < st.e);
          if (S && streamOf(S.s, S.sc) === 'out') bad = true; else break;
        } else break;
        if (bad) {
          const arr = sy.dims.length > 0;
          const at = arr ? (sy.dimEnd !== undefined ? T[sy.dimEnd - 1].e : T[sy.k].e) : T[sy.k].e;
          add(t.s, (arr ? T[after - 1] : t).e, 'warn', 'uninit', arr ? `Vectorul local \`${sy.name}\` nu pornește cu zerouri: doar vectorii globali sunt inițializați cu 0.`
            : `\`${sy.name}\` n-are încă nicio valoare: într-o funcție, variabilele pornesc cu ce era în memorie.`,
            arr ? `Scrie \`${sy.type} ${sy.name}[...] = {};\` sau declară-l global.` : `Scrie \`${sy.type} ${sy.name} = 0;\` la declarare (rândul ${lineOf(T[sy.k].s) + 1}).`,
            fix(arr ? 'Pune = {}' : 'Pune = 0', ins(at, arr ? ' = {}' : ' = 0')));
        }
        break;
      }
    }

    /* ---------- 9. numele: std, include-uri, greșeli de tastare ---------- */
    const after = () => (lastInc >= 0 ? Math.min(src.length, lineEnd(lineOf(T[lastInc].s)) + 1) : 0);
    const nlFix = at => (at === src.length && src.length && !src.endsWith('\n') ? '\n' : '');
    if (!usingStd) {
      const done = new Set();
      for (const t of T) {
        if (t.t !== 'id' || !STD_ONLY.has(t.v) || done.has(t.v)) continue;
        const pv = T[t.i - 1];
        if (isOp(pv, '::') || isOp(pv, '.') || isOp(pv, '->') || declared.has(t.v) || usingNames.has(t.v)) continue;
        done.add(t.v);
        const at = after();
        add(t.s, t.e, 'err', 'std', `\`${t.v}\` stă în \`std\`: fără \`using namespace std;\`, compilatorul nu-l găsește.`, `Scrie \`std::${t.v}\` sau pune \`using namespace std;\` după \`#include\`-uri.`,
          fix('Pune using namespace std;', ins(at, nlFix(at) + 'using namespace std;\n')));
      }
    }
    if (!hasBits) {
      const CXX = [...inc].some(x => !/\.h$/.test(x) && !/^c[a-z]+$/.test(x) && HEADERS.has(x));
      const provided = name => {
        const h = NEED[name];
        if (inc.has(h)) return true;
        if ((h === 'string' || name === 'endl') && [...inc].some(x => IOS_LIKE.has(x))) return true;
        if (h === 'deque' && (inc.has('queue') || inc.has('stack'))) return true;
        if (h === 'vector' && inc.has('queue')) return true;
        if (h === 'algorithm' && name === 'lower_bound' && CXX) return true;
        return false;
      };
      const done = new Set();
      for (const t of T) {
        if (t.t !== 'id' || done.has(t.v) || !NEED[t.v]) continue;
        const pv = T[t.i - 1];
        if (isOp(pv, '.') || isOp(pv, '->') || declared.has(t.v)) continue;
        if (isOp(pv, '::') && !isId(T[t.i - 2], 'std')) continue;
        if (provided(t.v)) continue;
        done.add(t.v);
        const h = NEED[t.v], at = after();
        add(t.s, t.e, 'err', 'include', `\`${t.v}\` e definit în \`<${h}>\`, pe care nu l-ai inclus.`, `Adaugă \`#include <${h}>\` (sau \`#include <bits/stdc++.h>\`, care le aduce pe toate).`,
          fix(`Adaugă #include <${h}>`, ins(at, nlFix(at) + `#include <${h}>\n`)));
      }
    }
    {
      const freq = new Map();
      for (const t of T) if (t.t === 'id') freq.set(t.v, (freq.get(t.v) || 0) + 1);
      // tot ce pare declarat, chiar dacă analiza de mai sus a ratat ceva
      for (const t of T) {
        if (t.t !== 'id') continue;
        const pv = T[t.i - 1], pv2 = T[t.i - 2];
        const typeish = x => !!x && ((x.t === 'id' && (TYPE_KW.has(x.v) || userTypes.has(x.v) || STD_TYPES.has(x.v) || STD_TEMPL.has(x.v) || /^(struct|class|enum|union|typename|define|goto)$/.test(x.v))) || isOp(x, '>'));
        if (typeish(pv) || ((isOp(pv, '*') || isOp(pv, '&') || isOp(pv, ',')) && typeish(pv2)) || isOp(T[t.i + 1], ':') && !isOp(T[t.i + 1], '::')) declared.add(t.v);
      }
      const done = new Set();
      for (const t of T) {
        if (t.t !== 'id' || declared.has(t.v) || KNOWN.has(t.v) || done.has(t.v) || (freq.get(t.v) || 0) > 3 || /^[A-Z0-9_]{2,}$/.test(t.v)) continue;
        const member = isOp(T[t.i - 1], '.') || isOp(T[t.i - 1], '->');
        if (member && fieldNames.has(t.v)) continue;
        const w = t.v;
        let hit = null;
        for (const x of member ? [...METHODS, 'first', 'second', 'insert', 'erase', 'find', 'count'] : TYPO) {
          if (x === w) { hit = null; break; }
          if (w.toLowerCase() === x && w.length >= 2) { hit = x; break; }
          if (!hit && w.length >= 4 && x.length >= 4 && osa(w, x) === 1) hit = x;
          if (!hit && w.length === 3 && x.length === 3 && w !== x && [...w].sort().join('') === [...x].sort().join('') && osa(w, x) === 1) hit = x;
        }
        if (!hit) continue;
        done.add(w);
        for (const u of T) if (isId(u, w)) add(u.s, u.e, 'err', 'typo', `\`${w}\`? Probabil ai vrut \`${hit}\`.`, w.toLowerCase() === hit ? 'În C++ contează literele mari și mici.' : '', fix(`Scrie ${hit}`, rep(u.s, u.e, hit)));
      }
    }

    /* ---------- 10. fișierele problemei ---------- */
    if (typeof opts.fisier === 'string') {
      const fis = opts.fisier;
      const lits = T.filter(t => t.t === 'str' && /^"[\w.\-]+\.(in|out|txt|inp)"$/i.test(t.v) && !t.pc);
      const uses = names => T.filter(t => t.t === 'id' && names.includes(t.v) && !t.pc && !isOp(T[t.i - 1], '.') && !isOp(T[t.i - 1], '->') && !declared.has(t.v));
      const fre = T.filter(t => isId(t, 'freopen') && isOp(T[t.i + 1], '(') && !t.pc).map(t => { const a = splitArgs(t.i + 1); return { t, std: a[2] && isId(T[a[2][0]]) ? T[a[2][0]].v : '' }; });
      const litDir = L => {
        for (let j = L.i - 1; j >= Math.max(0, L.i - 8); j--) {
          const t = T[j];
          if (isOp(t, ';') || isOp(t, '{') || isOp(t, '}')) break;
          if (isId(t, 'ifstream') || isId(t, 'istream')) return 'in';
          if (isId(t, 'ofstream') || isId(t, 'ostream')) return 'out';
          if (isId(t)) { const sy = lookup(t.v, j, scopes[0]); if (sy && /^(ifstream|istream)$/.test(sy.type)) return 'in'; if (sy && /^(ofstream|ostream)$/.test(sy.type)) return 'out'; }
        }
        const nx = T.slice(L.i + 1, L.i + 6);
        if (nx.some(t => isId(t, 'stdin'))) return 'in';
        if (nx.some(t => isId(t, 'stdout'))) return 'out';
        const mode = nx.find(t => t.t === 'str');
        if (mode) return /[wa]/.test(mode.v) ? 'out' : 'in';
        return /\.out"$/i.test(L.v) ? 'out' : 'in';
      };
      if (fis) {
        const want = { in: fis + '.in', out: fis + '.out' };
        for (const L of lits) {
          const name = L.v.slice(1, -1), d = litDir(L);
          if (name !== want[d]) add(L.s, L.e, 'err', 'file-name', `Fișierul ${d === 'in' ? 'de intrare' : 'de ieșire'} al problemei se numește \`${want[d]}\`, nu \`${name}\`.`, 'Evaluatorul pune datele doar în fișierul cu numele din enunț.', fix(`Scrie ${want[d]}`, rep(L.s + 1, L.e - 1, want[d])));
        }
        const main = mains[0], at = main ? T[main.open].e : null;
        const kin = uses(['cin', 'scanf', 'getchar', 'gets'])[0], kout = uses(['cout', 'printf', 'puts', 'putchar'])[0];
        if (kin && !fre.some(f => f.std === 'stdin')) add(kin.s, kin.e, 'err', 'file-in', `Problema citește din fișierul \`${want.in}\`, nu de la tastatură.`, `Pune la începutul lui \`main\`: \`freopen("${want.in}", "r", stdin);\` (sau folosește \`ifstream fin("${want.in}");\`).`,
          at !== null ? fix('Adaugă freopen', ins(at, `\n    freopen("${want.in}", "r", stdin);`)) : null);
        if (kout && !fre.some(f => f.std === 'stdout')) add(kout.s, kout.e, 'err', 'file-out', `Rezultatul se scrie în fișierul \`${want.out}\`, nu pe ecran.`, `Pune la începutul lui \`main\`: \`freopen("${want.out}", "w", stdout);\` (sau folosește \`ofstream fout("${want.out}");\`).`,
          at !== null ? fix('Adaugă freopen', ins(at, `\n    freopen("${want.out}", "w", stdout);`)) : null);
      } else {
        for (const L of lits) {
          const S = stmts.find(st => st.s <= L.i && L.i < st.e);
          const isFre = S && isId(T[S.s], 'freopen');
          add(L.s, L.e, 'err', 'file-none', `Problema asta citește de la tastatură și scrie pe ecran: fișierul \`${L.v.slice(1, -1)}\` nu există pe evaluator.`, 'Folosește `cin` și `cout` (sau `scanf` și `printf`), fără fișiere.',
            isFre ? fix('Șterge rândul', delStmtEdit(S.s, S.semi, S.e)) : null);
        }
      }
    }

    /* ---------- 11. liniile lui John ---------- */
    const johnAt = [...comments.filter(c => src.slice(c.s, c.e).includes('\u{1F436}')).map(c => c.s),
      ...T.filter(t => t.t === 'pp' && /(\/\/|\/\*).*\u{1F436}/u.test(t.v)).map(t => t.s)];
    for (const at of johnAt) {
      const ln = lineOf(at), txt = lineText(ln);
      add(LS[ln] + (txt.length - txt.trimStart().length), lineEnd(ln), 'tip', 'john', 'Rândul ăsta e scris de John, nu de tine.', 'Liniile „ajutătoare” ale lui John nu ajută. Verity recomandă ștergerea.', fix('Șterge rândul lui John', delLine(ln)));
    }
    // chars like 'ab'
    for (const t of T) {
      if (t.t !== 'chr' || !t.v.endsWith("'")) continue;
      const body = t.v.replace(/^(u8|u|U|L)?'/, '').slice(0, -1);
      if (body === '') add(t.s, t.e, 'err', 'empty-char', "Caracterul gol `''` nu există.", "Pentru spațiu scrie `' '`.");
      else if (!/^(\\(x[0-9a-fA-F]+|[0-7]{1,3}|u[0-9a-fA-F]{4}|.)|[^\\])$/u.test(body))
        add(t.s, t.e, 'warn', 'multichar', 'Între apostrofuri încape un singur caracter. Pentru text se folosesc ghilimele.', `Scrie \`"${body}"\`.`, fix('Pune ghilimele', rep(t.s, t.e, '"' + body.replace(/"/g, '\\"') + '"')));
    }

    // ordinea, dublurile, limita
    const RANK = { err: 0, warn: 1, tip: 2 };
    const res = [], keys = new Set();
    const broken = out.filter(x => x.rule === 'unterminated' || x.rule === 'comment');
    for (const it of out.sort((a, b) => a.from - b.from || RANK[a.sev] - RANK[b.sev])) {
      const key = it.rule + ':' + it.from;
      if (keys.has(key) || !src.length) continue;
      if (broken.length && it !== broken.find(b => b === it) && (/^(unclosed|extra-close|no-main)$/.test(it.rule) || broken.some(b => it.from >= b.from && it.from < Math.max(b.to, lineEnd(lineOf(b.from)))))) continue;
      keys.add(key);
      it.from = Math.max(0, Math.min(it.from, src.length - 1));
      it.to = Math.max(it.from + 1, Math.min(it.to, src.length));
      res.push(it);
    }
    return res.slice(0, 80);
  }

  /* ================= în editor: sublinieri, becuri, comentariul lui Verity ================= */
  const ICON = { err: 'bi-x-circle-fill', warn: 'bi-exclamation-triangle-fill', tip: 'bi-lightbulb-fill' };
  const RANK = { err: 0, warn: 1, tip: 2 };
  const plural = (n, one, many) => (n === 1 ? `1 ${one}` : `${n} ${n % 100 >= 20 || (n && n % 100 === 0) ? 'de ' : ''}${many}`);
  let pop = null, popCm = null, popLine = -1, pinned = false, hoverT = 0, leaveT = 0, globalsOn = false;

  function hidePop() {
    clearTimeout(leaveT);
    pop?.remove();
    pop = null; popCm = null; popLine = -1; pinned = false;
  }
  const leaveSoon = () => { clearTimeout(leaveT); leaveT = setTimeout(() => { if (!pinned) hidePop(); }, 260); };
  function globals() {
    if (globalsOn) return;
    globalsOn = true;
    document.addEventListener('mousedown', e => { if (pop && !e.target.closest('.vr-pop, .vr-bulb, .vr-stat')) hidePop(); }, true);
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && pop) { const cm = popCm; hidePop(); cm?.focus(); } }, true);
    addEventListener('resize', hidePop);
    addEventListener('scroll', () => { if (pop) hidePop(); }, { passive: true });
    addEventListener('hashchange', hidePop);
  }
  function showPop(cm, line, pin) {
    const st = cm.state.verity;
    if (!st) return;
    const list = st.issues.filter(x => x.line === line).sort((a, b) => RANK[a.sev] - RANK[b.sev]);
    hidePop();
    if (!list.length) return;
    pinned = !!pin; popCm = cm; popLine = line;
    pop = document.createElement('div');
    pop.className = 'vr-pop';
    pop.setAttribute('role', 'dialog');
    pop.setAttribute('aria-label', 'Comentariul lui Verity');
    pop.innerHTML = `<div class="vr-pop-h">${face('vr-xs')}<b>Verity</b><span class="vr-ln">rândul ${line + 1}</span><button type="button" class="vr-x" aria-label="Închide"><i class="bi bi-x-lg"></i></button></div>`
      + list.map(it => `<div class="vr-it vr-${it.sev}">
        <div class="vr-msg"><i class="bi ${ICON[it.sev]}"></i><span>${md(it.msg)}</span></div>
        ${it.hint ? `<div class="vr-hint"><i class="bi bi-lightbulb"></i><span>${md(it.hint)}</span></div>` : ''}
        ${it.fix ? `<button type="button" class="vr-fix" data-i="${st.issues.indexOf(it)}"><i class="bi bi-magic"></i> ${escH(it.fix.label)}</button>` : ''}</div>`).join('');
    document.body.appendChild(pop);
    pop.querySelector('.vr-x').onclick = () => { hidePop(); cm.focus(); };
    pop.querySelectorAll('.vr-fix').forEach(b => b.onclick = () => applyFix(cm, st.issues[+b.dataset.i]));
    pop.addEventListener('mouseenter', () => clearTimeout(leaveT));
    pop.addEventListener('mouseleave', () => { if (!pinned) leaveSoon(); });
    const c = cm.charCoords(cm.posFromIndex(list[0].from), 'window');
    const w = pop.offsetWidth, h = pop.offsetHeight;
    const x = Math.min(Math.max(8, c.left - 14), innerWidth - w - 8);
    let y = c.bottom + 6;
    if (y + h > innerHeight - 8) y = Math.max(8, c.top - h - 6);
    pop.style.left = x + 'px';
    pop.style.top = y + 'px';
  }
  function applyFix(cm, it) {
    const st = cm.state.verity;
    if (!it?.fix || cm.getValue() !== st.text) { hidePop(); run(cm); return; }
    const edits = [...it.fix.edits].sort((a, b) => b.from - a.from);
    cm.operation(() => edits.forEach(ed => cm.replaceRange(ed.text, cm.posFromIndex(ed.from), cm.posFromIndex(ed.to), '+verity')));
    hidePop();
    cm.focus();
    clearTimeout(st.timer);
    run(cm);
  }
  function next(cm, dir = 1) {
    const st = cm.state.verity;
    if (!st?.issues.length) { cm.focus(); return; }
    const cur = cm.indexFromPos(cm.getCursor()), list = [...st.issues].sort((a, b) => a.from - b.from);
    const it = dir > 0 ? list.find(x => x.from > cur) || list[0] : [...list].reverse().find(x => x.from < cur) || list[list.length - 1];
    const p = cm.posFromIndex(it.from);
    cm.setCursor(p);
    cm.scrollIntoView(p, 80);
    cm.focus();
    showPop(cm, it.line, true);
  }
  function hover(cm, e) {
    const st = cm.state.verity;
    if (!st?.issues.length) return;
    if (!e.target.closest('.vr-u')) { clearTimeout(hoverT); if (pop && !pinned && popCm === cm) leaveSoon(); return; }
    const idx = cm.indexFromPos(cm.coordsChar({ left: e.clientX, top: e.clientY }, 'window'));
    const it = st.issues.find(x => idx >= x.from && idx <= x.to);
    if (!it) return;
    clearTimeout(leaveT);
    if (pop && popCm === cm && popLine === it.line) return;
    clearTimeout(hoverT);
    hoverT = setTimeout(() => showPop(cm, it.line, false), 300);
  }
  function status(st) {
    if (!st.stat) return;
    const c = { err: 0, warn: 0, tip: 0 };
    st.issues.forEach(x => c[x.sev]++);
    const n = st.issues.length;
    st.stat.className = 'vr-stat' + (c.err ? ' has-err' : c.warn ? ' has-warn' : n ? ' has-tip' : ' ok');
    st.stat.innerHTML = n
      ? `${face('vr-xs')}<span class="vr-c vr-err"><i class="bi ${ICON.err}"></i>${c.err}</span><span class="vr-c vr-warn"><i class="bi ${ICON.warn}"></i>${c.warn}</span>${c.tip ? `<span class="vr-c vr-tip"><i class="bi ${ICON.tip}"></i>${c.tip}</span>` : ''}`
      : `${face('vr-xs')}<span>Verity: nimic de comentat</span>`;
    st.stat.title = n ? `Verity: ${plural(c.err, 'eroare', 'erori')}, ${plural(c.warn, 'avertisment', 'avertismente')}, ${plural(c.tip, 'sugestie', 'sugestii')}. Clic (sau F8) pentru următoarea.` : 'Verity n-a găsit nimic. Deocamdată.';
  }
  function run(cm) {
    const st = cm.state.verity;
    if (!st) return;
    const text = cm.getValue();
    let list;
    try { list = analyze(text, { fisier: st.o.fisier }); } catch (e) { console.warn('Verity s-a împiedicat:', e); list = []; }
    if (!st.o.demo && !tipsOn()) list = list.filter(x => x.sev !== 'tip');
    st.text = text;
    cm.operation(() => {
      st.marks.forEach(m => m.clear());
      st.marks = [];
      cm.clearGutter('vr-gutter');
      const lines = new Map();
      for (const it of list) {
        const a = cm.posFromIndex(it.from), b = cm.posFromIndex(it.to);
        it.line = a.line;
        st.marks.push(cm.markText(a, b, { className: `vr-u vr-${it.sev}` }));
        const cur = lines.get(a.line);
        if (!cur || RANK[it.sev] < RANK[cur.sev]) lines.set(a.line, it);
      }
      lines.forEach((it, line) => {
        const el = document.createElement('div');
        el.className = `vr-bulb vr-${it.sev}`;
        el.title = 'Verity are ceva de zis (Ctrl+.)';
        el.innerHTML = '<i class="bi bi-lightbulb-fill"></i>';
        cm.setGutterMarker(line, 'vr-gutter', el);
      });
    });
    st.issues = list;
    status(st);
    if (pop && popCm === cm) showPop(cm, popLine, pinned);
  }
  function attach(cm, o = {}) {
    if (cm.state.verity) return cm.state.verity;
    globals();
    const st = cm.state.verity = { o, marks: [], issues: [], text: '', timer: 0, stat: null };
    const g = cm.getOption('gutters') || [];
    cm.setOption('gutters', ['vr-gutter', ...g.filter(x => x !== 'vr-gutter')]);
    const wrap = cm.getWrapperElement();
    wrap.classList.add('vr-on');
    cm.on('changes', () => { clearTimeout(st.timer); st.timer = setTimeout(() => run(cm), 450); if (pop && popCm === cm) hidePop(); });
    cm.on('gutterClick', (cm, line, gutter) => {
      if (gutter !== 'vr-gutter') return;
      if (pop && popCm === cm && popLine === line && pinned) hidePop(); else showPop(cm, line, true);
    });
    cm.on('scroll', () => { if (pop && popCm === cm) hidePop(); });
    wrap.addEventListener('mousemove', e => hover(cm, e));
    wrap.addEventListener('mouseleave', () => { clearTimeout(hoverT); if (pop && !pinned && popCm === cm) leaveSoon(); });
    const open = cm => { const line = cm.getCursor().line; if (st.issues.some(x => x.line === line)) showPop(cm, line, true); else next(cm, 1); };
    cm.addKeyMap({ 'Ctrl-.': open, 'Cmd-.': open, F8: cm => next(cm, 1), 'Shift-F8': cm => next(cm, -1) });
    const bar = o.status || (wrap.closest('#edwrap') ? $('edstatus') : null);
    if (bar) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'vr-stat';
      b.onclick = () => next(cm, 1);
      bar.prepend(b);
      st.stat = b;
    }
    run(cm);
    return st;
  }
  const hookEditor = (cm, o) => {   // starea contului poate fi încă pe drum: așteaptă-o
    if (!window.CodeMirror) return;
    Pluginuri.ready().then(() => { if (installed() && !cm.state.verity && document.body.contains(cm.getWrapperElement())) attach(cm, { fisier: o?.fisier }); });
  };

  /* ================= Magazinul de pluginuri: cardul lui Verity ================= */
  const REVIEWS = [
    ['Prof. Belzebut', 5, 'Mi-a găsit un `;` lipsă în soluția oficială. L-am lăsat acolo. E mai educativ așa.'],
    ['Talking John Dog', 1, 'Îmi subliniază toate liniile ajutătoare. Toate. 🐶'],
    ['anonim (nu vrei să știi)', 5, 'Nu zice nimic. Doar aprinde un bec. Mi-e mai frică de el decât de John.'],
  ];
  const DEMO = `#include <iostream>
using namespace std;

int main()
{
    int n, s;
    cin >> n
    for (int i = 1; i <= n; i++)
        s += i;
    if (s = 10)
        cout << "Suma este: " << s;
    return 0;
}
`;
  function card() {
    const on = installed();
    return `<div class="card ev-card vr-card mb-4" id="vrcard">
      <div class="card-body d-flex gap-4 flex-wrap">
        <div class="vr-icon">${face()}</div>
        <div class="flex-grow-1" style="min-width:260px">
          <div class="d-flex align-items-center gap-2 flex-wrap"><h2 class="h4 m-0 fw-bold">Verity Checker</h2>
            <span class="badge vr-badge"><i class="bi bi-patch-check-fill"></i> Verificat de Verity</span></div>
          <div class="small text-body-secondary mb-2">Verity (pe cont propriu) · <i class="bi bi-star-fill vr-star"></i> 4,9 (3 recenzii, toate citite) · 0,3 MB</div>
          <p class="mb-2">Îți citește codul C++ cât scrii. Subliniază greșelile și aprinde un bec verde lângă rând: dai clic pe el și afli, pe scurt, ce e greșit și cum se repară. Pe unele le repară el, dacă îl lași.</p>
          <p class="small text-body-secondary">Nu vorbește. Nu sună. Nu cere acces. Doar vede tot.</p>
          <div class="small mb-3"><b>Permisiuni cerute:</b> <span class="badge cat">codul tău</span> <span class="badge cat">greșelile tale</span></div>
          ${on ? `<div class="d-flex gap-2 flex-wrap align-items-center"><span class="badge vr-badge"><i class="bi bi-check2"></i> Instalat</span>
              <span class="small">Activ în editorul de la fiecare problemă.</span></div>
            <div class="form-check form-switch mt-3"><input class="form-check-input" type="checkbox" role="switch" id="vrtips" ${tipsOn() ? 'checked' : ''}>
              <label class="form-check-label" for="vrtips">Arată și sugestiile, nu doar erorile și avertismentele</label></div>
            <div class="small text-body-secondary mt-1"><kbd>Ctrl</kbd>+<kbd>.</kbd> deschide becul de pe rândul curent · <kbd>F8</kbd> sare la următoarea problemă</div>
            <button class="btn btn-outline-verity btn-sm mt-3" id="vruninst"><i class="bi bi-trash"></i> Dezinstalează</button>`
          : `${Pluginuri.account() ? '' : '<div class="small text-body-secondary mb-2"><i class="bi bi-person-lock"></i> Pluginurile țin de cont: semnează pactul ca să-l instalezi.</div>'}
            <button class="btn btn-verity" id="vrdl"><i class="bi bi-download"></i> Descarcă</button>
            <div class="progress vr-progress mt-3 d-none" id="vrbarw" style="height:8px"><div class="progress-bar" id="vrbar" style="width:0"></div></div>
            <div class="small text-body-secondary mt-1" id="vrlbl"></div>`}
        </div>
      </div>
      <div class="card-body vr-demo">
        <div class="d-flex align-items-baseline gap-2 flex-wrap mb-2"><span class="ev-section">Încearcă-l</span>
          <span class="small text-body-secondary">Treci cu mouse-ul peste ce e subliniat sau dă clic pe un bec.</span></div>
        <div class="vr-demo-wrap"><textarea id="vrdemo" spellcheck="false" aria-label="Cod de încercat"></textarea></div>
        <div class="ed-status vr-demo-st" id="vrdemost"></div>
        <div class="vr-reviews mt-3">${REVIEWS.map(([u, s, t]) => `<div class="vr-rev small"><b>${escH(u)}</b> <span class="vr-star">${'★'.repeat(s)}${'☆'.repeat(5 - s)}</span><div>${md(t)}</div></div>`).join('')}</div>
      </div>
    </div>`;
  }
  function store() {
    const root = $('app');
    if (!root || $('vrcard')) return;
    const anchor = root.querySelector('.ev-feature');
    if (anchor) anchor.insertAdjacentHTML('afterend', card());
    else (root.querySelector('.container') || root).insertAdjacentHTML('beforeend', card());
    const demo = $('vrdemo');
    if (demo && window.CodeMirror) {
      demo.value = DEMO;
      const cm = CodeMirror.fromTextArea(demo, {
        mode: 'text/x-c++src', theme: 'iad', lineNumbers: true, indentUnit: 4, tabSize: 4, indentWithTabs: false, smartIndent: true,
        matchBrackets: true, autoCloseBrackets: true, styleActiveLine: true, gutters: ['CodeMirror-linenumbers'], spellcheck: false,
        extraKeys: { Tab: cm => cm.execCommand('insertSoftTab') },
      });
      attach(cm, { demo: true, status: $('vrdemost') });
    } else demo?.closest('.vr-demo')?.classList.add('d-none');
    $('vrdl')?.addEventListener('click', download);
    $('vrtips')?.addEventListener('change', e => {
      Pluginuri.set('verity', 'tips', e.target.checked);
      if (typeof toast === 'function') toast(e.target.checked ? 'Verity îți arată și sugestiile.' : 'Doar erori și avertismente. Sugestiile și le ține pentru el.');
    });
    $('vruninst')?.addEventListener('click', uninstallDialog);
  }
  async function download() {
    if (!Pluginuri.account()) {   // fără cont nu se instalează nimic
      if (typeof loginModal === 'function') loginModal(async () => { await Pluginuri.ready(); if (typeof route === 'function') await route(); $('vrdl')?.click(); });
      return;
    }
    if (!Pluginuri.usable()) { if (typeof toast === 'function') toast('Nu pot ajunge la contul tău acum. Verity așteaptă, tu mai încearcă.'); return; }
    const btn = $('vrdl'), barw = $('vrbarw'), bar = $('vrbar'), lbl = $('vrlbl');
    btn.disabled = true;
    barw.classList.remove('d-none');
    for (const [p, t] of [[22, 'Se descarcă... 0,07 MB'], [51, 'Se descarcă... 0,15 MB'], [83, 'Se descarcă... 0,25 MB'], [100, 'Se descarcă... 0,3 MB'], [100, 'Verity își verifică propria instalare... nicio greșeală.']]) {
      if (!bar.isConnected) return;
      bar.style.width = p + '%';
      lbl.textContent = t;
      await sleep(340);
    }
    await sleep(450);
    Pluginuri.set('verity', 'on', true);
    if (typeof toast === 'function') toast('Verity Checker e instalat. Becul se aprinde în editor, la fiecare problemă.');
    if ((location.hash || '').startsWith('#/pluginuri') && typeof route === 'function') route();
  }
  function uninstallDialog() {
    if (typeof modal !== 'function') return;
    const m = modal(`<div class="modal-header"><h5 class="modal-title ev-title">Dezinstalare</h5><button type="button" class="btn-close" data-bs-dismiss="modal"></button></div>
      <div class="modal-body text-center"><div class="vr-icon mx-auto mb-3">${face()}</div>
        <p class="mb-1">Dezinstalezi Verity Checker?</p><p class="small text-body-secondary mb-0">Greșelile rămân. Doar nu le mai vezi.</p></div>
      <div class="modal-footer"><button class="btn btn-secondary" data-bs-dismiss="modal">Rămâne</button><button class="btn btn-outline-verity" id="vrgo">Dezinstalează</button></div>`);
    m.el.querySelector('#vrgo').onclick = () => {
      Pluginuri.clear('verity');
      m.close();
      if (typeof toast === 'function') toast('Verity Checker a fost dezinstalat. Greșelile tale sunt din nou un secret.');
      if (typeof route === 'function') route();
    };
  }

  return { installed, analyze, editor: hookEditor, store, attach };
})();
