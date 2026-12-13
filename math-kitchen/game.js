// Math Kitchen: screens, cooking, rewards and saving.
'use strict';
(() => {
  const M = MathKitchen, A = Art, app = document.getElementById('app');
  const { HEAT, STATIONS, TABLES, pick, shuffle } = M;
  const SKEYS = Object.keys(STATIONS), DISHES = Object.keys(A.DISHES), GUESTS = Object.keys(A.GUESTS);
  const ASK = ['cook', 'secret', 'fix', 'gold'];  // the parts of a dish that ask questions
  const NEED = 6;                                 // ingredients in every dish
  const WALLS = { pink: ['Pink stripes', 0], mint: ['Mint tiles', 15], lemon: ['Lemon dots', 15], sky: ['Cloudy sky', 25], rainbow: ['Rainbow', 40], night: ['Starry night', 40] };

  // ---------- special treats ----------
  const ci = (x, y, r, f, e = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${e}/>`, pa = (d, f, e = '') => `<path d="${d}" fill="${f}" ${e}/>`;
  const ln = (d, s, w) => `<path d="${d}" fill="none" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const face = (x, y) => ci(x - 11, y, 4, '#4a2391') + ci(x + 11, y, 4, '#4a2391') + ln(`M${x - 5} ${y + 6}Q${x} ${y + 11} ${x + 5} ${y + 6}`, '#4a2391', 3);
  const TREATS = [
    ['Rainbow Lollipop', ln('M60 60V114', '#fff', 8) + ln('M60 60V114', '#e3d4ff', 4) + ['#ff5e7e', '#ffa24c', '#ffe14d', '#5ed37a', '#4cb5ff', '#a374ff'].map((c, i) => ci(60, 44, 40 - i * 6.5, c)).join('') + ci(46, 26, 5, '#fff')],
    ['Starlight Cookie', pa('M60 8L75 42 112 46 84 70 92 107 60 88 28 107 36 70 8 46 45 42Z', '#f2ab1d', 'stroke="#f2ab1d" stroke-width="10" stroke-linejoin="round"') + pa('M60 18L72 48 102 51 79 71 86 98 60 83 34 98 41 71 18 51 48 48Z', '#ffe98a') + face(60, 58)],
    ['Unicorn Macaron', pa('M50 30L60 0 70 30Z', '#ffce3a') + `<rect x="14" y="28" width="92" height="36" rx="18" fill="#c4a2ff"/><rect x="18" y="60" width="84" height="14" rx="7" fill="#fff6d8"/><rect x="14" y="70" width="92" height="34" rx="17" fill="#ff9fd0"/>` + face(60, 46)],
    ['Dragon Gummy', pa('M30 34L22 8 48 24ZM90 34L98 8 72 24Z', '#5ed37a') + ci(60, 48, 34, '#7be396') + ci(26, 86, 10, '#5ed37a') + ci(94, 86, 10, '#5ed37a') + pa('M34 70H86Q98 112 82 112H38Q22 112 34 70Z', '#7be396') + pa('M50 18L60 4 70 18Z', '#ff8ac6') + ci(60, 88, 15, '#c6f7d1') + face(60, 46)],
    ['Moon Cake Pop', ln('M60 70V116', '#e3d4ff', 7) + ci(60, 44, 40, '#5b4bb5') + pa('M72 18A27 27 0 1 0 82 60 22 22 0 0 1 72 18Z', '#ffe98a') + ci(84, 32, 3, '#fff') + ci(80, 48, 2, '#fff')],
    ['Jewel Jelly', pa('M20 100Q18 40 60 18 102 40 100 100Z', '#58d6d6') + pa('M34 90Q32 52 56 34', 'none', 'stroke="#c9fbf8" stroke-width="7" stroke-linecap="round"') + `<rect x="10" y="96" width="100" height="12" rx="6" fill="#fff" stroke="#d9c2ff" stroke-width="3"/>` + ci(60, 16, 9, '#ff5fae') + face(62, 70)],
    ['Cloud Candy', pa('M46 70H74L64 116H56Z', '#fff3c4', 'stroke="#f0c64a" stroke-width="3"') + ci(38, 56, 24, '#ffb3d7') + ci(82, 56, 24, '#bfe3ff') + ci(60, 34, 28, '#e4d4ff') + ci(60, 60, 22, '#ffd0e8') + face(60, 46)],
    ['Golden Cocoa', `<path d="M86 50Q114 50 108 74 102 90 84 88" fill="none" stroke="#f2ab1d" stroke-width="9"/>` + pa('M18 38H90V92Q90 110 72 110H36Q18 110 18 92Z', '#ffd23f') + `<ellipse cx="54" cy="38" rx="36" ry="10" fill="#7b4529"/>` + ci(42, 32, 10, '#fff') + ci(62, 30, 10, '#ffd0e8') + face(54, 74)]
  ];
  const treat = i => A.svg(120, 120, TREATS[i][1], 'tr');

  // ---------- saving ----------
  const KEY = 'mathKitchen';
  const fresh = () => ({ coins: 0, served: 0, made: {}, lv: {}, stars: {}, stats: {}, miss: {}, treats: {}, secrets: {}, off: {}, own: [],
    opt: { climb: true, help: true, type: false, cmp: 'tap', tables: [], read: false, snd: true }, me: { skin: 1, hair: 1, style: 0, hat: 'chef', apron: 'pink' }, wall: 'pink', dish: 'pizza' });
  let S = fresh();
  try { const o = JSON.parse(localStorage.getItem(KEY)); if (o) S = { ...S, ...o, opt: { ...S.opt, ...o.opt }, me: { ...S.me, ...o.me } }; } catch (e) { /* start fresh */ }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* private window */ } };
  const pl = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;

  // ---------- sound ----------
  let ac;
  function tone(f, t = 0, d = .16, v = .12, type = 'triangle') {
    if (!S.opt.snd) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume();
      const o = ac.createOscillator(), g = ac.createGain(), s = ac.currentTime + t;
      o.type = type; o.frequency.value = f; g.gain.setValueAtTime(v, s); g.gain.exponentialRampToValueAtTime(.001, s + d); o.connect(g).connect(ac.destination); o.start(s); o.stop(s + d);
    } catch (e) { /* no sound here */ }
  }
  const sfx = { tap: () => tone(520, 0, .07, .06), good: () => { tone(660); tone(880, .1, .22); }, oops: () => tone(260, 0, .2, .08, 'sine'), plop: () => { tone(340, .25, .1); tone(190, .33, .16); },
    up: () => [523, 659, 784].forEach((f, i) => tone(f, i * .08)), stir: () => { tone(300, 0, .1); tone(380, .1, .1); }, win: () => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, i * .12, .3)) };
  function speak(t) { try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.rate = .9; u.lang = 'en-US'; speechSynthesis.speak(u); } catch (e) { /* no voice */ } }
  const hush = () => { try { speechSynthesis.cancel(); } catch (e) { /* no voice */ } };

  // crop each ingredient drawing to just the part that shows
  const boxes = {};
  function crop(id, i, attrs = '') {
    const k = id + i;
    if (!boxes[k]) {
      const d = document.createElement('div'); d.style.cssText = 'position:absolute;visibility:hidden;width:300px;height:220px'; d.innerHTML = `<svg viewBox="0 0 300 220" width="300" height="220"><g>${A.DISHES[id].parts[i][1]}</g></svg>`;
      document.body.append(d); const b = d.querySelector('g').getBBox(); d.remove(); boxes[k] = `${b.x - 4} ${b.y - 4} ${b.width + 8} ${b.height + 8}`;
    }
    return `<svg viewBox="${boxes[k]}" ${attrs} aria-hidden="true">${A.DISHES[id].parts[i][1]}</svg>`;
  }

  // ---------- screens ----------
  let screen = 'home', C = null, sel = null, token = 0;
  const later = (fn, ms) => { const t = token; setTimeout(() => { if (t === token) fn(); }, ms); };
  function go(name) { screen = name; token++; hush(); Lessons.close(); draw(); window.scrollTo(0, 0); }
  const draw = () => { app.innerHTML = SCREENS[screen](); };
  const bar = (title, sub, back = 'home') => `<div class="top"><button class="round" data-go="${back}" aria-label="Back">◀</button><div><h1>${title}</h1>${sub ? `<p>${sub}</p>` : ''}</div><span class="sp"></span><span class="coins">${A.coin} ${S.coins}</span></div>`;
  const chips = (act, list, cur) => `<div class="chips">${list.map(([v, t, s]) => `<button class="chip ${String(v) === String(cur) ? 'on' : ''}" aria-pressed="${String(v) === String(cur)}" data-act="${act}" data-v="${v}">${t}${s ? `<small>${s}</small>` : ''}</button>`).join('')}</div>`;
  const lvOf = st => S.lv[st] || 0;

  const SCREENS = {
    home() {
      const got = Object.keys(S.treats).length;
      const shelf = [0, 4].map(r => `<div class="row">${[0, 1, 2, 3].map(i => `<div class="${S.treats[r + i] ? '' : 'no'}" title="${S.treats[r + i] ? TREATS[r + i][0] : 'Secret treat'}">${treat(r + i)}</div>`).join('')}</div>`).join('');
      return `<div class="home"><div class="top"><a class="btn soft" href="../">◀ All games</a><span class="sp"></span><span class="coins">${A.coin} ${S.coins}</span><button class="round" data-act="snd" aria-label="Sound on or off">${A.sound(S.opt.snd)}</button></div>
        <h1>Dani's Math Kitchen</h1>
        <div class="hero wall ${S.wall}">${A.chef(S.me, 'happy')}<div class="shelf"><b>Special treats ${got}/8</b>${shelf}</div><div class="counter"></div></div>
        <div class="stations">${SKEYS.map(k => `<button class="st" data-act="station" data-v="${k}">${A.ICONS[k]()}<h2>${STATIONS[k].name}</h2><p>${STATIONS[k].skill}</p>${A.heat(lvOf(k))}</button>`).join('')}
          <button class="st mix" data-act="station" data-v="mix">${A.ICONS.mix()}<span><h2>Chef's Special</h2><p>A mix of everything!</p></span></button></div>
        ${K.gameCards()}
        <div class="foot"><button class="soft" data-go="shop">Dress-up and decorate</button><button class="soft" data-go="grown">For grown-ups</button></div></div>`;
    },

    setup() {
      const mix = sel === 'mix', st = STATIONS[sel], o = S.opt, custom = sel === 'times' && o.tables.length;
      const lev = mix
        ? `<h3>What goes in the mix?</h3>${SKEYS.map(k => `<div class="mixrow ${S.off[k] ? 'off' : ''}">${A.ICONS[k]()}<div class="nm"><b>${STATIONS[k].skill}</b>${HEAT[lvOf(k)]}: ${STATIONS[k].levels[lvOf(k)][1]}</div><button class="round" data-act="mixlv" data-v="${k},-1" aria-label="Easier">−</button><button class="round" data-act="mixlv" data-v="${k},1" aria-label="Harder">+</button><button class="chip" data-act="mixoff" data-v="${k}">${S.off[k] ? 'Out' : 'In ✓'}</button></div>`).join('')}`
        : `<h3>How spicy to start?</h3><div class="levels">${st.levels.map((l, i) => `<button class="lv ${!custom && i === lvOf(sel) ? 'on' : ''}" data-act="lv" data-v="${i}">${A.heat(i)}<b>${HEAT[i]}</b><span>${l[0]}</span><span class="ex">${l[1]}</span>${S.stars[sel + i] ? `<span class="best">${A.starIcon(1).repeat(S.stars[sel + i])}</span>` : ''}</button>`).join('')}</div>` +
          (sel === 'times' ? `<h3>Or pick your own times tables</h3><div class="chips">${Array.from({ length: 12 }, (_, i) => `<button class="chip ${o.tables.includes(i + 1) ? 'on' : ''}" data-act="table" data-v="${i + 1}">${i + 1}s</button>`).join('')}</div>` : '');
      const hasCmp = sel === 'cmp' || (mix && !S.off.cmp);
      return `<div class="page">${bar(mix ? "Chef's Special" : st.name, mix ? 'A mix of everything' : st.skill)}${lev}
        ${mix ? '' : `<div class="learn"><button class="soft" data-act="learn">${BULB} Teach me how first</button></div>`}
        <div class="opts"><div><h3>Get spicier while I cook?</h3>${chips('climb', [['true', 'Yes!', 'Harder as I get them right'], ['false', 'No thanks', 'Stay the same']], custom ? 'false' : o.climb)}</div>
        <div><h3>Helper</h3>${chips('help', [['true', 'Show me how', 'Pictures and small steps'], ['false', 'On my own', 'Help only if I miss']], o.help)}</div>
        ${sel === 'cmp' ? '' : `<div><h3>How to answer</h3>${chips('type', [['false', 'Tap it', 'Pick from 4 answers'], ['true', 'Type it', 'Number buttons']], o.type)}</div>`}
        ${hasCmp ? `<div><h3>Bigger or smaller</h3>${chips('cmp', [['tap', 'Tap the number'], ['sym', 'Use &lt; = &gt;'], ['mix', 'Both']], o.cmp)}</div>` : ''}</div>
        <h3>What are we making?</h3><div class="dishes">${DISHES.map(d => `<button class="di ${S.dish === d ? 'on' : ''}" data-act="dish" data-v="${d}">${A.dish(d, 6)}${A.DISHES[d].name}${S.made[d] ? `<small>Made ${S.made[d]}</small>` : ''}</button>`).join('')}</div>
        <div class="go"><button class="big" data-act="start">Start cooking!</button></div></div>`;
    },

    shop() {
      const good = (kind, id, name, cost, pic) => {
        const own = !cost || S.own.includes(kind + id), on = (kind === 'wall' ? S.wall : S.me[kind]) === id;
        return `<button class="good ${on ? 'on' : ''} ${!own && S.coins < cost ? 'poor' : ''}" data-act="buy" data-v="${kind},${id},${cost}">${pic}${name}<b>${on ? (kind === 'wall' ? 'On the wall' : 'Wearing it') : own ? 'Use it' : `${A.coin} ${cost}`}</b></button>`;
      };
      const dots = (act, cols, cur) => `<div class="chips">${cols.map((c, i) => `<button class="dot ${i === cur ? 'on' : ''}" style="background:${c}" data-act="${act}" data-v="${i}" aria-label="Color ${i + 1}"></button>`).join('')}</div>`;
      return `<div class="page">${bar('Dress-up and decorate', 'Earn coins by cooking')}<div class="shopgrid" style="margin-top:16px"><div class="me wall ${S.wall}">${A.chef(S.me)}</div><div>
        <h3 style="margin-top:0">Hats</h3><div class="goods">${Object.entries(A.HATS).map(([k, h]) => good('hat', k, h[0], h[1], `<svg viewBox="44 -48 112 124">${h[2]()}</svg>`)).join('')}</div>
        <h3>Aprons</h3><div class="goods">${Object.entries(A.APRONS).map(([k, a]) => good('apron', k, a[0], a[1], `<svg viewBox="54 164 92 88"><path d="M66 170Q100 184 134 170L144 250H56Z" fill="${a[2]}" stroke="#d9c2ff" stroke-width="2"/>${a[3]()}</svg>`)).join('')}</div>
        <h3>Kitchen walls</h3><div class="goods">${Object.entries(WALLS).map(([k, w]) => good('wall', k, w[0], w[1], `<div class="sw wall ${k}"></div>`)).join('')}</div>
        <h3>Hair</h3>${chips('style', A.HAIRS.map((h, i) => [i, h]), S.me.style)}<div style="height:14px"></div>${dots('hair', A.HAIR, S.me.hair)}<h3>Skin</h3>${dots('skin', A.SKIN, S.me.skin)}</div></div></div>`;
    },

    grown() {
      const cell = k => { const s = S.stats[k]; return s ? `<td><b>${Math.round(s.f / s.t * 100)}%</b><br>${s.t} tried${s.h ? `<br>${pl(s.h, 'lesson')}` : ''}</td>` : '<td>–</td>'; };
      return `<div class="page">${bar('For grown-ups', 'How practice is going')}
        <h3>Right on the first try</h3><div class="scroll"><table class="rep"><tr><th>Skill</th>${HEAT.map(h => `<th>${h}</th>`).join('')}</tr>${SKEYS.map(k => `<tr><th>${STATIONS[k].skill}</th>${HEAT.map((_, i) => cell(k + i)).join('')}</tr>`).join('')}</table></div>
        ${S.stats.timesc ? `<p style="margin-top:8px">Hand-picked times tables: ${Math.round(S.stats.timesc.f / S.stats.timesc.t * 100)}% of ${S.stats.timesc.t}</p>` : ''}
        <h3>What each level covers</h3><div class="scroll"><table class="rep"><tr><th>Skill</th>${HEAT.map(h => `<th>${h}</th>`).join('')}</tr>${SKEYS.map(k => `<tr><th>${STATIONS[k].skill}</th>${STATIONS[k].levels.map(l => `<td>${l[0]}<br>${l[1]}</td>`).join('')}</tr>`).join('')}</table></div>
        <h3>Read every question out loud</h3>${chips('read', [['true', 'On'], ['false', 'Off']], S.opt.read)}
        <h3>How it works</h3><p>A dish has 6 questions. With "Get spicier while I cook" on, two right in a row moves up one level. A miss never takes anything away. The first miss explains what likely went wrong. The second opens a picture lesson that teaches the steps and stops just before the answer, so she finishes it herself. She can also tap "Show me how" any time. At the end she fixes missed problems with new numbers, to check she understands and did not just remember the answer (times tables repeat the same fact). Any left over come back in a later dish. Questions where she used a lesson do not count as first-try in this table. Progress is saved in this browser only.</p>
        <h3>Start over</h3><button class="soft" data-act="reset">Erase all progress</button></div>`;
    },

    cook() {
      const c = C;
      return `<div class="cook ${['stir', 'done', 'treat'].includes(c.phase) ? 'end' : ''}"><section class="scene wall ${S.wall}"><div class="bubble" role="status">${c.say}</div>${A.guest(c.guest, c.mood)}<div class="counter"></div><div class="work">${workArt()}</div>${c.phase === 'stir' || c.phase === 'treat' ? `<button class="big stirbtn" data-act="stir">Stir!${c.stirs ? ` ${Math.max(0, 3 - c.stirs)} more` : ''}</button>` : ''}</section><section class="panel">${panel()}</section></div>`;
    }
  };

  // ---------- the mixing bowl ----------
  const PILE = [[92, 98], [208, 96], [150, 90], [116, 108], [186, 108], [150, 104]];
  const bowlBack = g => `<ellipse cx="150" cy="212" rx="90" ry="8" fill="#00000018"/><ellipse cx="150" cy="104" rx="128" ry="34" fill="${g ? '#e5a81c' : '#5fb9ea'}"/><ellipse cx="150" cy="106" rx="116" ry="27" fill="${g ? '#b87f0c' : '#3f93c4'}"/>`;
  const bowlFront = g => pa('M22 104A128 34 0 0 0 278 104Q272 190 196 210H104Q28 190 22 104Z', g ? '#ffd23f' : '#8fd3ff') + ln('M44 132Q54 168 84 188', '#ffffffaa', 8) + (g ? pa('M150 148L156 162 171 164 160 174 163 189 150 181 137 189 140 174 129 164 144 162Z', '#fff6cf') : [90, 130, 170, 210].map((x, i) => ci(x, 168 + (i % 3 ? 8 : 0), 7, '#fff')).join(''));

  // while she is answering: every ingredient waits on its own plate in grey, and colors in when she gets it
  const PLATES = [[43, 80], [317, 80], [43, 162], [317, 162], [95, 240], [265, 240]];
  const plateArt = (x, y, now) => `<ellipse cx="${x}" cy="${y + 4}" rx="41" ry="12" fill="#4a239122"/><ellipse cx="${x}" cy="${y}" rx="41" ry="12" fill="#fff" stroke="${now ? '#ff5fae' : '#d9c2ff'}" stroke-width="${now ? 4 : 2}"/><ellipse cx="${x}" cy="${y}" rx="29" ry="7" fill="#efe8ff"/>`;
  function tableArt() {
    const c = C, box = (x, y) => `x="${x - 37}" y="${y - 50}" width="74" height="54" preserveAspectRatio="xMidYMax meet"`;
    const foods = PLATES.map(([x, y], i) => { const got = i < c.put; return plateArt(x, y, i === c.put) + `<g class="ing ${got ? '' : 'todo'} ${got && c.drop && i === c.put - 1 ? 'color' : ''}">${crop(c.dish, i, box(x, y))}</g>`; }).join('');
    const on = c.phase === 'secret', secret = plateArt(180, 243, on) + `<g class="ing ${on ? (c.secret ? 'color' : 'wiggle') : 'todo'}">${c.secret ? A.secretIcon(c.secret, box(180, 243)) : A.mystery(box(180, 243))}</g>`;
    return A.svg(360, 260, `<g transform="translate(87 18) scale(.62)">${bowlBack()}${bowlFront()}</g>${foods}${secret}`);
  }

  // while she is stirring: everything is inside the bowl
  function bowlArt() {
    const c = C;
    const items = c.gold ? (c.put ? `<g class="drop">${pa('M150 40L164 74 200 78 173 102 181 138 150 119 119 138 127 102 100 78 136 74Z', '#ffc928', 'stroke="#ffc928" stroke-width="8" stroke-linejoin="round"')}</g>` : '')
      : `<g class="drop">${PILE.map(([x, y], i) => crop(c.dish, i, `x="${x - 48}" y="${y - 30}" width="96" height="54"`)).join('')}${c.secret ? A.secretIcon(c.secret, 'x="112" y="50" width="76" height="62"') : ''}</g>`;
    const mixd = `<g class="swirl"><ellipse cx="150" cy="106" rx="112" ry="25" fill="${c.gold ? '#ffe98a' : '#ffd9a8'}"/>${ln('M70 104Q110 84 150 104T230 104', c.gold || c.secret ? '#ff9fd0' : '#ff9f6b', 9)}${ln('M100 114Q150 124 200 112', c.gold || c.secret ? '#a374ff' : '#ffe9a8', 7)}</g>`;
    const spoon = c.phase === 'stir' || c.phase === 'treat' ? `<g transform="rotate(${[18, -8, 26, 0][c.stirs || 0]} 170 100)"><rect x="165" y="-34" width="11" height="130" rx="5" fill="#c98645"/><ellipse cx="170" cy="98" rx="18" ry="22" fill="#dc9c5b"/></g>` : '';
    return A.svg(300, 220, bowlBack(c.gold) + (c.stirs ? mixd : items) + spoon + bowlFront(c.gold));
  }
  const dishTop = id => Math.max(34, 14 + Math.min(...A.DISHES[id].parts.map((_, i) => { crop(id, i); return +boxes[id + i].split(' ')[1]; })));
  function workArt() {
    const c = C;
    if (c.phase === 'cook' || c.phase === 'secret') return tableArt();
    if (c.treat != null && c.phase === 'done') return `<div style="width:62%;margin:auto">${treat(c.treat)}</div>`;
    if (c.phase === 'done' || c.phase === 'fix') return A.dish(c.dish, 6, { gold: c.missed.length === 0, secret: c.secret, top: dishTop(c.dish) });
    return bowlArt();
  }

  // ---------- one dish from start to finish ----------
  function start() {
    const mix = sel === 'mix', custom = sel === 'times' && S.opt.tables.length > 0;
    const on = SKEYS.filter(k => !S.off[k]);
    C = { st: sel, custom, on: on.length ? on : SKEYS, up: 0, base: mix ? 0 : lvOf(sel), streak: 0, put: 0, first: 0, missed: [], secret: null, used: new Set(), phase: 'cook', dish: S.dish, guest: pick(GUESTS.filter(g => !C || g !== C.guest)), mood: 'wait', coins: 0, top: 0, gold: false };
    C.say = `Hi, Chef! May I have ${aOr(A.DISHES[C.dish].name)}, please?`;
    nextQ(); go('cook'); if (S.opt.read) speak(curStep().say);
  }
  const aOr = n => (/^(Spag|Veg|Mac)/.test(n) ? 'some ' : /^[AEIO]/.test(n) ? 'an ' : 'a ') + n.toLowerCase().replace('dragon', 'Dragon');
  const curStep = () => C.q.mode === 'plain' ? C.q.plain : C.q.steps[C.si];
  const levelFor = st => Math.min(5, (C.st === 'mix' ? lvOf(st) : C.base) + C.up);

  function nextQ() {
    const c = C; let q, st, l;
    if (c.phase === 'fix') { const m = c.missed[0]; st = m.st; l = m.l;
      // new numbers show she understands it. Times tables repeat the same fact, because those are for remembering.
      for (let i = 0; !q || (st !== 'times' && c.used.has(q.key) && i < 40); i++) q = M.build(st, st === 'times' ? m.p : M.gen(st, l, { cmp: m.p.m === 'sym' ? 'sym' : 'tap' })); }
    else {
      st = c.st === 'mix' ? pick(c.on.length > 1 ? c.on.filter(k => k !== c.lastSt) : c.on) : c.st;
      l = levelFor(st);
      const key = st + (c.custom ? 'c' : l), old = S.miss[key];
      const opt = { cmp: S.opt.cmp, tables: c.custom ? S.opt.tables : null };
      // the secret ingredient and the special treat are one level spicier (or the next times table up)
      if (c.phase === 'gold' || c.phase === 'secret') { l = c.custom ? 0 : Math.min(5, l + 1); if (c.custom) opt.tables = [Math.min(12, Math.max(...S.opt.tables) + 1)]; }
      else if (old && old.length && !c.usedOld && c.put > 0) { q = M.build(st, old.shift()); c.usedOld = true; if (!old.length) delete S.miss[key]; save(); if (c.custom && !S.opt.tables.includes(q.p.a) && !S.opt.tables.includes(q.p.b)) q = null; }
      for (let i = 0; !q || (c.used.has(q.key) && i < 40); i++) q = M.build(st, M.gen(st, l, opt));
    }
    c.used.add(q.key); c.lastSt = st;
    q.mode = S.opt.help ? 'steps' : 'plain'; q.l = c.custom ? 'c' : l;
    Object.assign(c, { q, si: 0, wrong: 0, bad: false, helped: false, reveal: false, tried: [], typed: '', hist: '', tip: '', ok: false, busy: false });
  }

  const BULB = '<svg viewBox="0 0 24 24" class="ic" aria-hidden="true"><path d="M12 2A7 7 0 0 0 8 15V17H16V15A7 7 0 0 0 12 2Z" fill="#ffc928"/><path d="M9 19H15M10 21.5H14" stroke="#8e6bff" stroke-width="2" stroke-linecap="round"/></svg>';
  function panel() {
    const c = C;
    if (c.phase === 'stir' || c.phase === 'treat') return `<div class="done"><h1>${c.phase === 'treat' ? 'The magic is in the bowl!' : 'Everything is in the bowl!'}</h1><p>Now stir it up, Chef!</p><p class="keytip">You can press the <b>space bar</b> to stir.</p></div>`;
    if (c.phase === 'done') return donePanel();
    const s = curStep(), help = c.q.mode === 'steps', v = c.ok || c.wrong ? s.visHint : s.vis;
    const typing = S.opt.type && !s.fixed;
    const ansUI = c.ok && typing ? `<div class="pad"><div class="disp" style="border-color:#46b871;background:#c9f2d5">${M.F(s.ans)}</div></div>`
      : typing ? `<div class="pad"><div class="disp ${c.shake ? 'shake' : ''}" aria-live="polite">${c.typed || '&nbsp;'}</div>${[1, 2, 3, 4, 5, '⌫', 6, 7, 8, 9, 0, '✓'].map(k => `<button class="key ${k === '✓' ? 'ok' : ''}" data-act="key" data-v="${k}" aria-label="${k === '⌫' ? 'Erase' : k === '✓' ? 'Check' : k}">${k}</button>`).join('')}</div>`
      : `<div class="answers ${s.kind || ''}">${s.choices.map(x => `<button class="ans ${c.ok && x.v === s.ans ? 'yes' : c.tried.includes(x.v) ? 'no' : !c.ok && c.reveal && x.v === s.ans ? 'glow' : ''}" data-act="ans" data-v="${x.v}" ${c.tried.includes(x.v) ? 'disabled' : ''}>${x.html}</button>`).join('')}</div>`;
    const text = s.kind === 'jar' ? 'text' : /\d (ten|hundred|thousand)/.test(s.html) ? 'wordy' : '';
    const lvl = c.phase === 'secret' ? `<b>Secret ingredient!</b> ${c.custom ? '' : A.heat(c.q.l)}` : c.phase === 'gold' ? 'Special treat question!' : c.phase === 'fix' ? `Let's fix ${c.missed.length === 1 ? 'this one' : `these ${c.missed.length}`}!` : c.custom ? 'My own tables' : `${A.heat(c.q.l)} ${HEAT[c.q.l]}`;
    return `<div class="top"><button class="round" data-go="home" aria-label="Leave the kitchen">✕</button><div class="status sp ${c.justUp ? 'up' : ''}">${lvl}</div><button class="round" data-act="say" aria-label="Read it to me">${A.sound(true)}</button></div>
      <div class="status">${c.ok ? '' : `<button class="how" data-act="teach">${BULB} Show me how</button>${c.phase === 'secret' ? '<button class="how skip" data-act="skip">Skip the secret</button>' : ''}`}</div>
      <div class="q">${c.hist ? `<div class="hist">${c.hist}</div>` : ''}${s.ask ? `<div>${s.ask}</div>` : ''}<div class="eq ${text}">${s.html}</div>${v && (help || c.wrong || c.ok) ? `<div class="vis">${A.vis(v)}</div>` : ''}</div>
      ${c.tip ? `<div class="tip ${c.ok ? 'good' : ''}" role="status">${c.tip}</div>` : ''}${ansUI}`;
  }

  // the step-by-step lesson for the question on screen
  const teachOpts = () => ({ speak, hush, auto: S.opt.snd, chef: A.chef(S.me, 'happy') });
  function teachNow() {
    const c = C; if (!c || c.ok || c.busy || !ASK.includes(c.phase)) return;
    c.helped = true; hush();
    Lessons.teach(c.q, { ...teachOpts(), step: c.q.mode === 'plain' ? null : c.si, done: () => { c.tip = 'Your turn! You can do it.'; c.wrong = Math.max(c.wrong, 1); c.say = 'I know you can do it!'; draw(); } });
  }
  // a lesson from the setup page, before she starts
  function learn() {
    const l = lvOf(sel), q = M.build(sel, M.gen(sel, l, { cmp: S.opt.cmp, tables: sel === 'times' ? S.opt.tables : null }));
    Lessons.teach(q, { ...teachOpts(), step: null, full: true, more: learn });
  }

  const YAY = ['Yum!', 'Great job, Chef!', 'You got it!', 'Perfect!', 'Delicious!'];
  function answer(v) {
    const c = C; if (!c || c.busy || c.ok || !ASK.includes(c.phase)) return;
    const s = curStep(); c.shake = false;
    if (String(v) !== String(s.ans)) {
      if (c.tried.includes(v)) return;
      c.wrong++; c.bad = true; c.tried.push(v); c.typed = ''; c.shake = true; sfx.oops();
      const lesson = c.wrong === (s.kind === 'jar' && s.choices.length === 2 ? 1 : 2);
      c.reveal = c.wrong > 2;
      c.tip = c.reveal ? `Here it is: ${s.reveal}` : Lessons.why(c.q, s, v) || `Almost! ${s.tip}`;
      c.say = c.wrong > 1 ? 'We can do it together.' : 'Good try! Look at the picture.';
      draw(); if (lesson) return teachNow(); if (S.opt.read) speak(c.tip); return;
    }
    sfx.good(); c.ok = true; c.busy = true;
    if (c.q.mode === 'steps' && c.si < c.q.steps.length - 1) {
      c.tip = s.reveal; draw();
      later(() => { c.hist = s.reveal; c.si++; Object.assign(c, { wrong: 0, reveal: false, tried: [], typed: '', tip: '', ok: false, busy: false }); draw(); if (S.opt.read) speak(curStep().say); }, 1300);
      return;
    }
    finishQ();
  }

  function finishQ() {
    const c = C, q = c.q, good = !c.bad;
    c.tip = q.show + (q.st === 'cmp' ? '' : ' ✓'); c.say = good ? pick(YAY) : 'You figured it out!'; c.mood = 'happy'; c.justUp = false;
    if (c.phase !== 'fix') { const k = q.st + q.l, s = S.stats[k] = S.stats[k] || { t: 0, f: 0 }; s.t++; if (good && !c.helped) s.f++; if (c.helped) s.h = (s.h || 0) + 1; }
    let next = nextQ, wait = 1900;
    if (c.phase === 'cook') {
      c.put++; c.drop = true; sfx.plop();
      if (good) { c.first++; if (!c.helped) c.streak++; if (q.l !== 'c') c.top = Math.max(c.top, q.l); } else { c.streak = 0; c.missed.push({ st: q.st, l: q.l, p: q.p }); }
      c.say = `${A.DISHES[c.dish].parts[c.put - 1][0]}! ${c.say}`;
      if (c.put >= NEED) next = () => { c.phase = 'secret'; nextQ(); c.say = 'Psst! Want the secret ingredient?'; sfx.up(); };
      else if (S.opt.climb && !c.custom && c.streak >= 2) {
        const can = c.st === 'mix' ? c.on.some(k => levelFor(k) < 5) : levelFor(c.st) < 5;
        c.streak = 0; if (can) next = () => { c.up++; nextQ(); c.justUp = true; c.say = 'Wow! Let\'s make it spicier!'; sfx.up(); };
      }
    } else if (c.phase === 'secret') {
      if (c.reveal) c.say = 'So close! We can try for a secret next time.';
      else { const all = Object.keys(A.SECRETS), left = all.filter(k => !S.secrets[k]); c.secret = pick(left.length ? left : all); S.secrets[c.secret] = (S.secrets[c.secret] || 0) + 1; c.say = `Wow! ${A.SECRETS[c.secret].name}!`; sfx.win(); wait = 2600; }
      next = toStir;
    } else if (c.phase === 'fix') {
      const m = c.missed.shift(); if (good) dropMissed(m); else c.missed.push(m);
      if (!c.missed.length) next = () => startGold();
    } else { c.put = 1; c.drop = true; sfx.plop(); next = () => { c.phase = 'treat'; c.stirs = 0; c.say = 'It is glowing!'; }; }
    save(); draw();
    later(() => { c.mood = 'wait'; c.drop = c.busy = false; next(); draw(); if (S.opt.read && ASK.includes(c.phase)) speak(curStep().say); }, wait);
  }

  const toStir = () => { const c = C; c.phase = 'stir'; c.stirs = 0; c.say = 'Ooh, I can smell it!'; };
  function startGold() { const c = C; c.phase = 'gold'; c.gold = true; c.put = 0; c.stirs = 0; c.treat = null; c.drop = false; nextQ(); c.say = 'One more for a special treat!'; sfx.up(); }

  function stir() {
    const c = C; if (c.busy || (c.phase !== 'stir' && c.phase !== 'treat')) return;
    c.stirs++; sfx.stir();
    if (c.stirs >= 3) { c.busy = true; draw(); later(() => { c.busy = false; c.phase === 'treat' ? giveTreat() : serve(); }, 650); } else draw();
  }

  function serve() {
    const c = C;
    c.stars = c.first >= 5 ? 3 : c.first >= 3 ? 2 : 1; c.coins = 4 + c.first + c.top + (c.secret ? 5 : 0);
    S.coins += c.coins; S.served++; S.made[c.dish] = (S.made[c.dish] || 0) + 1;
    if (c.st !== 'mix' && !c.custom) { const k = c.st + c.base; S.stars[k] = Math.max(S.stars[k] || 0, c.stars); }
    c.phase = 'done'; c.mood = 'happy'; c.say = `Mmm! Best ${A.DISHES[c.dish].name} ever!`; keepMissed(); save(); sfx.win(); draw();
  }
  // anything not fixed yet comes back in a later dish
  function keepMissed() { C.missed.forEach(m => { const k = m.st + m.l, a = S.miss[k] = S.miss[k] || []; if (!a.some(p => JSON.stringify(p) === JSON.stringify(m.p))) a.push(m.p); if (a.length > 6) a.shift(); }); }
  function dropMissed(m) { const k = m.st + m.l; if (S.miss[k]) { S.miss[k] = S.miss[k].filter(p => JSON.stringify(p) !== JSON.stringify(m.p)); if (!S.miss[k].length) delete S.miss[k]; } }

  function giveTreat() {
    const c = C, left = TREATS.map((_, i) => i).filter(i => !S.treats[i]);
    c.treat = pick(left.length ? left : TREATS.map((_, i) => i)); c.newTreat = !S.treats[c.treat];
    S.treats[c.treat] = (S.treats[c.treat] || 0) + 1; S.coins += 10; c.phase = 'done'; c.mood = 'happy'; c.say = 'A special treat! You are amazing!'; save(); sfx.win(); draw();
  }

  function donePanel() {
    const c = C, n = c.missed.length, can = c.st !== 'mix' && !c.custom;
    if (c.treat != null) return `<div class="done"><h1>${TREATS[c.treat][0]}!</h1><p>You got every one right, so you made a special treat. ${c.newTreat ? 'It is on your shelf now!' : 'You made another one!'}</p><p class="bonus">${A.coin} +10 coins</p><div class="btns">${again()}</div></div>`;
    return `<div class="done"><div class="stars">${[1, 2, 3].map(i => A.starIcon(i <= c.stars)).join('')}</div><h1>${A.DISHES[c.dish].name} is served!</h1>
      <p>${c.first} of ${NEED} right on the first try. ${A.coin} +${c.coins}</p>${c.secret ? `<p class="bonus">Secret ingredient: ${A.SECRETS[c.secret].name}!</p>` : ''}
      <div class="btns">${n ? `<p>Fix ${n === 1 ? '1 tricky one' : `${n} tricky ones`} and we can make a special treat!</p><button class="big" data-act="fix">Fix ${n === 1 ? 'it' : 'them'}!</button>` : `<p>You got them ALL right! Time for a special treat.</p><button class="big" data-act="gold">Make a special treat!</button>`}
      ${can && n >= 4 && !S.opt.help ? `<button class="soft" data-act="helpon">Try with the helper on</button>` : can && n >= 4 && c.base > 0 ? `<button class="soft" data-act="relv" data-v="${c.base - 1}">Try ${HEAT[c.base - 1]}</button>` : ''}<button class="soft" data-go="home">Back to the kitchen</button></div></div>`;
  }
  function again() {
    const c = C, up = c.st !== 'mix' && !c.custom && c.base < 5 && c.top > c.base;
    return `${up ? `<button class="big" data-act="relv" data-v="${c.base + 1}">Start at ${HEAT[c.base + 1]} next!</button>` : ''}<button class="${up ? 'soft' : 'big'}" data-act="more">Cook again</button><button class="soft" data-go="home">Back to the kitchen</button>`;
  }

  // ---------- buttons ----------
  const setOpt = k => v => { S.opt[k] = v === 'true' ? true : v === 'false' ? false : v; save(); draw(); };
  const ACT = {
    station: v => { sel = v; go('setup'); }, lv: v => { S.lv[sel] = +v; S.opt.tables = sel === 'times' ? [] : S.opt.tables; save(); draw(); },
    table: v => { const t = S.opt.tables, i = t.indexOf(+v); i < 0 ? t.push(+v) : t.splice(i, 1); save(); draw(); },
    mixlv: v => { const [k, d] = v.split(','); S.lv[k] = Math.max(0, Math.min(5, lvOf(k) + +d)); save(); draw(); },
    mixoff: v => { if (S.off[v]) delete S.off[v]; else if (Object.keys(S.off).length < 5) S.off[v] = 1; save(); draw(); },
    climb: setOpt('climb'), help: setOpt('help'), type: setOpt('type'), cmp: setOpt('cmp'), read: setOpt('read'),
    dish: v => { S.dish = v; save(); draw(); }, start, stir,
    ans: v => answer(isNaN(v) ? v : +v), key: press, say: () => speak(curStep().say), teach: teachNow, learn, skip: () => { if (C.phase === 'secret' && !C.busy) { hush(); toStir(); draw(); } },
    fix: () => { const c = C; c.phase = 'fix'; nextQ(); c.say = 'Let\'s fix it together!'; draw(); if (S.opt.read) speak(curStep().say); },
    gold: () => { startGold(); draw(); if (S.opt.read) speak(curStep().say); },
    more: () => go('setup'), relv: v => { S.lv[sel] = +v; save(); go('setup'); }, helpon: () => { S.opt.help = true; save(); go('setup'); },
    snd: () => { S.opt.snd = !S.opt.snd; save(); draw(); },
    style: v => { S.me.style = +v; save(); draw(); }, hair: v => { S.me.hair = +v; save(); draw(); }, skin: v => { S.me.skin = +v; save(); draw(); },
    buy: v => { const [k, id, cost] = v.split(','); if (+cost && !S.own.includes(k + id)) { if (S.coins < +cost) { sfx.oops(); return; } S.coins -= +cost; S.own.push(k + id); sfx.win(); } if (k === 'wall') S.wall = id; else S.me[k] = id; save(); draw(); },
    reset: (_, b) => { if (b.dataset.sure) { S = fresh(); save(); go('home'); } else { b.dataset.sure = 1; b.textContent = 'Tap again to erase everything'; } }
  };
  function press(k) {
    const c = C; if (!c || c.ok || c.busy) return; c.shake = false;
    if (k === '⌫') c.typed = c.typed.slice(0, -1); else if (k === '✓') { if (c.typed) return answer(+c.typed); } else if (c.typed.length < 6) c.typed = String(+(c.typed + k));
    draw();
  }
  app.addEventListener('click', e => {
    const b = e.target.closest('[data-go],[data-act]'); if (!b || b.disabled) return;
    if (b.dataset.act !== 'ans') sfx.tap();
    if (b.dataset.go) return go(b.dataset.go);
    const y = window.scrollY; ACT[b.dataset.act](b.dataset.v, b); if (screen !== 'cook' && b.dataset.act !== 'station' && !['more', 'relv', 'helpon', 'reset'].includes(b.dataset.act)) window.scrollTo(0, y);
  });
  document.addEventListener('keydown', e => {
    if (e.code === 'Space' && screen === 'cook' && C && ['stir', 'treat'].includes(C.phase) && !Lessons.open) { e.preventDefault(); if (!e.repeat) stir(); return; }
    if (Lessons.open || screen !== 'cook' || !C || !C.q || !S.opt.type || curStep().fixed || !ASK.includes(C.phase)) return;
    const k = e.key; if (/^\d$/.test(k)) press(k); else if (k === 'Backspace') press('⌫'); else if (k === 'Enter') press('✓'); else return; e.preventDefault();
  });
  const K = { A, M, SCREENS, ACT, sfx, speak, go, draw, later, bar, chips, lvOf, save, teachOpts, BULB, get S() { return S; }, get screen() { return screen; } };
  addKitchenGames(K);
  window.__tg = { K, get C() { return C; }, get S() { return S; }, curStep, go, draw, answer, ACT, TREATS };
  draw();
})();
