// Math Kitchen: the three extra kitchen games (Dinner Rush, Match-Up, Line Up).
'use strict';
function addKitchenGames(K) {
  const { A, M, SCREENS, ACT, sfx, speak, go, draw, later, bar, chips, lvOf, save } = K;
  const { HEAT, STATIONS, pick, shuffle, R, F } = M, SKEYS = Object.keys(STATIONS);
  const GAMES = {
    rush: { name: 'Dinner Rush', sub: 'Serve as many guests as you can', how: 'Each right answer serves a guest. The clock waits while you look at a hint.' },
    match: { name: 'Match-Up', sub: 'Find the problem and its answer', how: 'Tap a problem, then tap its answer.' },
    line: { name: 'Line Up', sub: 'Put the jars in order', how: 'Tap the jars in order to put them on the shelf.' }
  };
  let g = 'rush', G = null, timer = 0;
  const opt = () => (K.S.games = { skill: { rush: 'mix', match: 'times' }, time: 120, hide: 'false', jars: 4, best: {}, ...K.S.games });
  const num = n => `<text x="32" y="46" text-anchor="middle" font-size="${n > 999 ? 15 : 21}" font-weight="700" fill="#4a2391">${F(n)}</text>`;
  const jar = (n, i) => A.svg(64, 74, `<rect x="12" y="3" width="40" height="13" rx="5" fill="#ff8ac6"/><rect x="5" y="14" width="54" height="57" rx="13" fill="${['#ffd9a0', '#c6f3dc', '#ffc8e3', '#cfe6ff', '#e4d4ff'][i % 5]}" stroke="#fff" stroke-width="3"/><rect x="5" y="27" width="54" height="28" fill="#fff"/>${num(n)}`);

  K.gameIcon = {
    rush: () => A.svg(120, 80, '<circle cx="60" cy="44" r="32" fill="#ff8ac6"/><circle cx="60" cy="44" r="25" fill="#fff"/><path d="M60 44V27M60 44L72 50" stroke="#4a2391" stroke-width="5" stroke-linecap="round"/><rect x="54" y="3" width="12" height="11" rx="3" fill="#ff8ac6"/><path d="M8 34H20M4 46H18M10 58H22" stroke="#c4a2ff" stroke-width="5" stroke-linecap="round"/>'),
    match: () => A.svg(120, 80, '<rect x="12" y="10" width="44" height="60" rx="9" fill="#a583f0" transform="rotate(-6 34 40)"/><rect x="64" y="10" width="44" height="60" rx="9" fill="#ffd23f" transform="rotate(6 86 40)"/><text x="34" y="48" text-anchor="middle" font-size="20" font-weight="700" fill="#fff" transform="rotate(-6 34 40)">2×3</text><text x="86" y="50" text-anchor="middle" font-size="27" font-weight="700" fill="#4a2391" transform="rotate(6 86 40)">6</text>'),
    line: () => A.svg(120, 80, [[6, 34, 28], [44, 24, 38], [82, 12, 50]].map(([x, y, h], i) => `<rect x="${x + 5}" y="${y - 6}" width="22" height="9" rx="3" fill="#ff8ac6"/><rect x="${x}" y="${y}" width="32" height="${h}" rx="8" fill="${['#ffd9a0', '#a5e6c6', '#cfe6ff'][i]}"/><text x="${x + 16}" y="${y + h / 2 + 7}" text-anchor="middle" font-size="19" font-weight="700" fill="#4a2391">${i + 1}</text>`).join('') + '<rect x="0" y="62" width="120" height="9" rx="4" fill="#b98bff"/>')
  };
  K.gameCards = () => `<h2 class="sec">Kitchen games</h2><div class="stations games">${Object.keys(GAMES).map(k => `<button class="st" data-act="gopen" data-v="${k}">${K.gameIcon[k]()}<h2>${GAMES[k].name}</h2><p>${GAMES[k].sub}</p></button>`).join('')}</div>`;

  const howBtn = what => `<div class="learn"><button class="how" data-act="gteach">${K.BULB} Show me how${what ? ` to do ${what}` : ''}</button></div>`;
  K.why = Lessons.why;
  const skillOf = () => g === 'line' ? 'cmp' : opt().skill[g];
  const bestKey = () => g + skillOf() + (g === 'rush' ? opt().time : '');

  SCREENS.gsetup = () => {
    const o = opt(), sk = skillOf(), skills = SKEYS.filter(k => g !== 'match' || k !== 'cmp');
    return `<div class="page">${bar(GAMES[g].name, GAMES[g].how)}
      ${g === 'line' ? '' : `<h3>Which skill?</h3>${chips('gskill', [['mix', 'A mix!'], ...skills.map(k => [k, STATIONS[k].skill])], sk)}`}
      ${sk === 'mix' ? '<p style="margin-top:12px">Each skill uses the spice level you picked for it.</p>' : `<h3>How spicy?</h3><div class="levels">${STATIONS[sk].levels.map((l, i) => `<button class="lv ${i === lvOf(sk) ? 'on' : ''}" data-act="glv" data-v="${i}">${A.heat(i)}<b>${HEAT[i]}</b><span>${g === 'line' && i === 5 ? 'Mixed sizes' : l[0]}</span>${g === 'line' ? '' : `<span class="ex">${l[1]}</span>`}</button>`).join('')}</div>`}
      ${g === 'rush' ? `<h3>How long?</h3>${chips('gtime', [[60, '1 minute'], [120, '2 minutes'], [0, 'No clock', '10 guests, take your time']], o.time)}` : ''}
      ${g === 'match' ? `<h3>Cards</h3>${chips('ghide', [['false', 'Face up', 'Just match them'], ['true', 'Face down', 'Memory game']], o.hide)}` : ''}
      ${g === 'line' ? `<h3>How many jars?</h3>${chips('gjars', [[3, '3 jars'], [4, '4 jars'], [5, '5 jars']], o.jars)}` : ''}
      <div class="go"><button class="big" data-act="gstart">Play!</button></div></div>`;
  };

  const question = avoid => {
    let sk = skillOf(), q, i = 0;
    const pool = g === 'match' ? SKEYS.filter(k => k !== 'cmp') : SKEYS;
    do { const k = sk === 'mix' ? pick(pool) : sk; q = M.build(k, M.gen(k, lvOf(k), { cmp: K.S.opt.cmp })); } while (avoid && avoid(q) && i++ < 200);
    return q;
  };

  // ---------- Dinner Rush ----------
  function rushNext() {
    G.q = question(q => q.key === G.last); G.last = G.q.key; G.tried = []; G.ok = false; G.mood = 'wait'; G.tip = '';
    G.guest = pick(Object.keys(A.GUESTS).filter(x => x !== G.guest)); G.dish = pick(Object.keys(A.DISHES));
  }
  function rushView() {
    const s = G.q.plain;
    return `<div class="cook"><section class="scene wall ${K.S.wall}"><div class="bubble" role="status">${G.ok ? pick(['Thank you!', 'Yum, thanks!', 'So fast!']) : `${A.DISHES[G.dish].name}, please!`}</div>${A.guest(G.guest, G.mood)}<div class="counter"></div><div class="work">${G.ok ? A.dish(G.dish, 6, { gold: !G.tried.length }) : `<div class="ghost">${A.dish(G.dish, 6)}</div>`}</div></section>
      <section class="panel"><div class="top"><button class="round" data-go="home" aria-label="Leave the game">✕</button><div class="sp clock"><i id="clock" style="width:${G.total ? G.left / G.total * 100 : G.served * 10}%"></i></div><span class="coins">${G.served} served</span><button class="round" data-act="gsay" aria-label="Read it to me">${A.sound(true)}</button></div>
      <div class="q">${s.ask ? `<div>${s.ask}</div>` : ''}<div class="eq ${s.kind === 'jar' ? 'text' : ''}">${s.html}</div>${G.tried.length && s.visHint ? `<div class="vis">${A.vis(s.visHint)}</div>` : ''}</div>
      ${G.tip ? `<div class="tip ${G.ok ? 'good' : ''}" role="status">${G.tip}</div>` : ''}${G.tried.length && !G.ok ? howBtn() : ''}
      <div class="answers ${s.kind || ''}">${s.choices.map(x => `<button class="ans ${G.ok && x.v === s.ans ? 'yes' : G.tried.includes(x.v) ? 'no' : !G.ok && G.tried.length > 2 && x.v === s.ans ? 'glow' : ''}" data-act="gans" data-v="${x.v}" ${G.tried.includes(x.v) ? 'disabled' : ''}>${x.html}</button>`).join('')}</div></section></div>`;
  }
  function rushAns(v) {
    if (G.ok || G.over) return; const s = G.q.plain;
    if (String(s.ans) !== v) { G.tried.push(isNaN(v) ? v : +v); G.tip = G.tried.length > 2 ? `Here it is: ${s.reveal}` : K.why(G.q, s, isNaN(v) ? v : +v) || s.tip; sfx.oops(); return draw(); }
    G.ok = true; G.served++; if (!G.tried.length) G.first++; G.mood = 'happy'; G.tip = G.q.show; sfx.good(); draw();
    later(() => { if (G.total ? G.left <= 0 : G.served >= 10) return finish(G.served, Math.min(15, G.served)); rushNext(); draw(); }, G.tried.length ? 1500 : 800);
  }
  function tick() {
    if (K.screen !== 'game' || !G || g !== 'rush' || G.over) { clearInterval(timer); return; }
    const now = Date.now(), dt = Math.min(.5, (now - G.t) / 1000); G.t = now;
    if (!G.total || G.tried.length || G.ok) return;
    G.left -= dt; const c = document.getElementById('clock'); if (c) c.style.width = Math.max(0, G.left / G.total * 100) + '%';
    if (G.left <= 0) finish(G.served, Math.min(15, G.served));
  }

  // ---------- Match-Up ----------
  function matchStart() {
    const used = new Set(), cards = [];
    for (let i = 0; i < 6; i++) {
      const q = question(x => used.has(x.plain.ans)); used.add(q.plain.ans);
      const text = q.show.split(' = ')[0];
      const prob = q.st === 'ten' ? `${q.p.a} + ${q.p.b}` : q.st === 'sub' ? `${q.p.a} − ${q.p.b}` : text;
      cards.push({ id: i, t: prob, kind: 'p', ans: q.plain.ans, q }, { id: i, t: F(q.plain.ans), kind: 'a', ans: q.plain.ans });
    }
    Object.assign(G, { cards: shuffle(cards), open: [], got: 0, tries: 0, tip: '' });
  }
  function matchView() {
    const hide = opt().hide === 'true';
    return `<div class="page play">${bar('Match-Up', 'Tap a problem and its answer')}<div class="cards">${G.cards.map((c, i) => { const up = !hide || c.done || G.open.includes(i); return `<button class="mc ${c.kind} ${up ? 'up' : ''} ${c.done ? 'done' : ''} ${G.open.includes(i) ? 'sel' : ''} ${G.bad && G.open.includes(i) ? 'bad' : ''}" data-act="gcard" data-v="${i}" ${c.done ? 'disabled' : ''} aria-label="${up ? c.t : 'Hidden card'}">${up ? c.t : A.svg(80, 60, '<path d="M10 46A30 30 0 0 1 70 46Z" fill="#fff"/><rect x="5" y="46" width="70" height="7" rx="3" fill="#ffd23f"/><circle cx="40" cy="13" r="5" fill="#ffd23f"/>')}</button>`; }).join('')}</div><div class="tip ${G.good ? 'good' : ''}" role="status">${G.tip || 'Find all 6 pairs!'}</div>${G.learn ? howBtn(G.learn.show.split(' = ')[0].replace(/ − .* − .*/, ` − ${G.learn.p.b}`)) : ''}</div>`;
  }
  function matchTap(i) {
    const c = G.cards[i]; if (G.wait || c.done) return;
    if (G.open.includes(i)) { if (opt().hide !== 'true') { G.open = []; draw(); } return; }
    G.good = G.bad = false; G.open.push(i); G.tip = '';
    if (G.open.length === 2) {
      const [a, b] = G.open.map(x => G.cards[x]); G.tries++;
      if (a.id === b.id) { a.done = b.done = true; G.open = []; G.got++; G.good = true; const p = a.kind === 'p' ? a : b; G.tip = `${p.t} = ${F(p.ans)}`; G.learn = null; sfx.good(); if (G.got === 6) { G.wait = true; later(() => finish(G.tries, 8), 1500); } }
      else { G.wait = G.bad = true; sfx.oops(); const p = a.kind === 'p' ? a : b; G.learn = p.kind === 'p' ? p.q : null; G.tip = a.kind === b.kind ? `Pick one problem and one answer.` : `${p.t} is not ${p === a ? b.t : a.t}. Try again!`; later(() => { G.wait = G.bad = false; G.open = []; draw(); }, 1300); }
    }
    draw();
  }

  // ---------- Line Up ----------
  function lineNext() {
    const l = lvOf('cmp'), n = opt().jars, s = new Set(), base = R(1, 9);
    while (s.size < n) {
      let x;
      if (l === 0) x = R(10, 99);
      else if (l === 1) x = pick([base * 10 + R(0, 9), R(1, 9) * 10 + base]);
      else if (l < 5) { const lo = 10 ** l; x = Math.random() < .6 ? base * lo + pick([R(0, 9), R(0, 99), R(0, lo - 1)]) : R(lo, lo * 10 - 1); }
      else { const lo = 10 ** R(2, 4); x = base * lo + pick([0, R(0, 9), R(0, lo - 1)]); }
      s.add(x);
    }
    G.nums = shuffle([...s]); G.up = Math.random() < .6; G.placed = []; G.tip = ''; G.miss = false;
    G.order = [...G.nums].sort((a, b) => G.up ? a - b : b - a);
  }
  function lineView() {
    const n = G.nums.length, full = G.placed.length === n;
    return `<div class="page play">${bar('Line Up', `Round ${G.round} of 5`)}<p class="eq text" style="text-align:center;margin:10px 0">Start with the <span class="word ${G.up ? 'small' : 'big'}">${G.up ? 'SMALLEST' : 'BIGGEST'}</span></p>
      <div class="jars">${G.nums.map((x, i) => `<button class="jarb ${G.placed.includes(x) ? 'gone' : ''}" data-act="gjar" data-v="${x}" ${G.placed.includes(x) ? 'disabled' : ''} aria-label="${x}">${jar(x, i)}</button>`).join('')}</div>
      <div class="shelf2">${Array.from({ length: n }, (_, i) => `<div>${G.placed[i] != null ? jar(G.placed[i], G.nums.indexOf(G.placed[i])) : ''}</div>`).join(`<b>${G.up ? '&lt;' : '&gt;'}</b>`)}</div>
      ${G.vis ? `<div class="vis" style="margin-top:12px">${A.vis(G.vis)}</div>` : ''}<div class="tip ${full ? 'good' : ''}" role="status">${G.tip || (G.up ? 'Which jar is the smallest?' : 'Which jar is the biggest?')}</div>${G.learn ? howBtn() : ''}</div>`;
  }
  function lineTap(v) {
    if (G.wait) return; const x = +v, want = G.order[G.placed.length], word = G.up ? 'smaller' : 'bigger'; G.vis = null;
    if (x !== want) {
      if (!G.miss) G.slips++; G.miss = true; sfx.oops();
      const b = M.build('cmp', { n: [x, want], m: 'big' }); G.vis = b.plain.visHint; G.learn = M.build('cmp', { n: [x, want], m: G.up ? 'small' : 'big' });
      G.tip = `One of the jars left is ${word} than ${F(x)}. ${b.plain.tip}`; return draw();
    }
    G.learn = null; G.placed.push(x); sfx.good();
    if (G.placed.length === G.nums.length) {
      G.tip = 'All lined up!'; G.wait = true; sfx.up();
      later(() => { G.wait = false; if (G.round >= 5) return finish(5 - G.slips, 10 - G.slips); G.round++; lineNext(); draw(); }, 1700);
    } else G.tip = G.up ? 'Now the next smallest.' : 'Now the next biggest.';
    draw();
  }

  // ---------- starting and finishing ----------
  function finish(score, coins) {
    if (G.over) return; const o = opt(), k = bestKey(), old = o.best[k];
    G.over = true; G.score = score; G.coins = coins; G.rec = old != null && (g === 'match' ? score < old : score > old);
    o.best[k] = old == null ? score : g === 'match' ? Math.min(old, score) : Math.max(old, score); G.bestNow = o.best[k];
    K.S.coins += coins; save(); sfx.win(); draw();
  }
  function overView() {
    const best = G.bestNow;
    const line = g === 'rush' && !G.score ? 'The clock ran out. Want to try again, or play with no clock?' : g === 'rush' ? `You served ${G.score} ${G.score === 1 ? 'guest' : 'guests'}, and ${G.first} on the first try!` : g === 'match' ? `You found all 6 pairs in ${G.score} tries!` : G.score === 5 ? 'All 5 shelves were perfect!' : `You lined up all 5 shelves, and ${G.score} with no slips!`;
    const bestLine = g === 'rush' && (!opt().time || !best) ? '' : G.rec ? 'That is a new best!' : `Your best: ${best}${g === 'match' ? ' tries' : ''}`;
    return `<div class="page" style="min-height:100vh;display:flex;flex-direction:column"><div class="done"><div class="endchef">${A.chef(K.S.me, 'happy')}</div><h1>Great cooking, Chef!</h1><p>${line}</p>${bestLine ? `<p>${bestLine}</p>` : ''}<p class="bonus">${A.coin} +${G.coins} coins</p><div class="btns"><button class="big" data-act="gstart">Play again</button><button class="soft" data-go="gsetup">Change the level</button><button class="soft" data-go="home">Back to the kitchen</button></div></div></div>`;
  }
  SCREENS.game = () => G.over ? overView() : g === 'rush' ? rushView() : g === 'match' ? matchView() : lineView();

  Object.assign(ACT, {
    gopen: v => { g = v; opt(); go('gsetup'); },
    gskill: v => { opt().skill[g] = v; save(); draw(); }, glv: v => { K.S.lv[skillOf()] = +v; save(); draw(); },
    gtime: v => { opt().time = +v; save(); draw(); }, ghide: v => { opt().hide = v; save(); draw(); }, gjars: v => { opt().jars = +v; save(); draw(); },
    gstart: () => {
      const t = opt().time; G = { served: 0, first: 0, total: t, left: t, t: Date.now(), round: 1, slips: 0 };
      if (g === 'rush') rushNext(); else if (g === 'match') matchStart(); else lineNext();
      go('game'); clearInterval(timer); if (g === 'rush') timer = setInterval(tick, 100);
    },
    gans: rushAns, gcard: v => matchTap(+v), gjar: lineTap, gteach: () => { const q = g === 'rush' ? G.q : G.learn; if (q && !G.ok) Lessons.teach(q, { ...K.teachOpts(), step: null }); }, gsay: () => speak(G.q.plain.say)
  });
  K.game = () => G;
}
