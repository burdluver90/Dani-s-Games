// Math Kitchen: all the question making lives here.
// gen(station, level, opts) makes a small "params" object, build(station, params) turns it into a question.
// A question is { key, show, say, steps:[{ html, say, ans, choices, tip, reveal, vis, visHint }], plain:{...same as a step} }
'use strict';
const MathKitchen = (() => {
  const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const pick = a => a[R(0, a.length - 1)];
  const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = R(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const F = n => n >= 1000 ? n.toLocaleString('en-US') : String(n);
  const BOX = '<span class="blank">?</span>';
  const pl = (n, w) => `${F(n)} ${w}${n === 1 ? '' : 's'}`;

  const HEAT = ['Sweet', 'Mild', 'Zesty', 'Spicy', 'Super Hot', 'Dragon Fire'];

  const STATIONS = {
    cmp: { name: 'The Market', skill: 'Bigger and smaller', levels: [
      ['2-digit numbers', '47 or 82'], ['Tricky 2-digit', '47 or 74'], ['3-digit numbers', '385 or 358'],
      ['4-digit numbers', '2,610 or 2,160'], ['5-digit numbers', '41,070 or 40,170'], ['Three at once', '905, 950 or 1,005']] },
    ten: { name: 'Egg Cartons', skill: 'Add by making a ten', levels: [
      ['Little numbers', '9 + 5'], ['Almost a ten', '29 + 4'], ['Any 2-digit + 1-digit', '67 + 8'],
      ['2-digit + 2-digit', '38 + 25'], ['Past one hundred', '97 + 8'], ['3-digit numbers', '298 + 5']] },
    sub: { name: 'Cookie Trays', skill: 'Take away', levels: [
      ['Up to 10', '9 − 4'], ['Teen numbers', '14 − 6'], ['Take away tens', '47 − 20'],
      ['Jump back past a ten', '42 − 5'], ['2-digit − 2-digit', '58 − 23'], ['Break open a ten', '52 − 27']] },
    zero: { name: 'Flour Sacks', skill: 'Numbers with extra zeros', levels: [
      ['Adding tens', '10 + 20'], ['Adding hundreds', '100 + 200'], ['Taking away', '500 − 300'],
      ['Thousands', '2,000 + 3,000'], ['Trade up', '80 + 50'], ['Mixed sizes', '450 + 200']] },
    multi: { name: 'Soup Pot', skill: 'More than one step', levels: [
      ['Three numbers with a ten', '4 + 10 + 1'], ['Find the ten', '7 + 5 + 3'], ['Plus and minus', '10 + 5 − 3'],
      ['Bigger numbers', '20 + 30 + 4'], ['Four numbers', '2 + 10 + 5 + 3'], ['Times, then more', '2 × 5 + 3']] },
    times: { name: 'Muffin Tins', skill: 'Times tables', levels: [
      ['1s, 2s and 10s', '2 × 6'], ['5s', '5 × 4'], ['3s and 4s', '3 × 7'],
      ['6s and 7s', '6 × 8'], ['8s and 9s', '9 × 7'], ['11s and 12s', '12 × 5']] }
  };
  const TABLES = [[1, 2, 10], [5], [3, 4], [6, 7], [8, 9], [11, 12]];

  // ---------- making the numbers ----------
  function nearPair(d) {
    const lo = 10 ** (d - 1), hi = 10 ** d - 1;
    for (;;) {
      const a = R(lo, hi), s = String(a).split('');
      let b;
      const k = Math.random();
      if (k < .3) b = R(lo, hi);
      else if (k < .65) { const keep = R(1, d - 1); b = +(s.slice(0, keep).join('') + Array.from({ length: d - keep }, () => R(0, 9)).join('')); }
      else if (k < .88) { const i = R(0, d - 2); [s[i], s[i + 1]] = [s[i + 1], s[i]]; b = +s.join(''); }
      else b = R(Math.floor(lo * .9), lo - 1);           // one digit shorter, like 98 and 102
      if (b !== a && b >= lo / 10) return Math.random() < .5 ? [a, b] : [b, a];
    }
  }
  const GEN = {
    cmp(l, o) {
      const st = o.cmp || 'tap', sym = st === 'sym' || (st === 'mix' && Math.random() < .5);
      const m = sym ? 'sym' : pick(['big', 'small']);
      if (l === 5) {
        const d = R(3, 5); let n;
        do { const [a, b] = nearPair(d), [c] = nearPair(d); n = [a, b, c]; } while (new Set(n).size < 3);
        return { n: shuffle(n), m: pick(['big', 'small']) };
      }
      let a, b;
      if (l === 0) { do { a = R(10, 99); b = R(10, 99); } while (Math.floor(a / 10) === Math.floor(b / 10)); }
      else if (l === 1) {
        const t = R(1, 9); let u;
        if (Math.random() < .5) { do u = R(1, 9); while (u === t); a = t * 10 + u; b = u * 10 + t; }
        else { a = t * 10 + R(0, 9); do b = t * 10 + R(0, 9); while (b === a); }
      } else [a, b] = nearPair(l + 1);
      if (sym && Math.random() < .12) b = a;
      return { n: [a, b], m };
    },
    ten(l) {
      let a, b;
      if (l === 0) { a = R(7, 9); b = R(11 - a, 9); }
      else if (l === 1) { const u = R(8, 9); a = R(1, 8) * 10 + u; b = R(11 - u, 9); }
      else if (l === 2) { const u = R(6, 9); a = R(1, 8) * 10 + u; b = R(11 - u, 9); }
      else if (l === 3) do { a = R(1, 7) * 10 + R(7, 9); b = R(11, 79); } while (a % 10 + b % 10 <= 10 || a + b >= 100);
      else if (l === 4) {
        if (Math.random() < .5) { const u = R(6, 9); a = 90 + u; b = R(11 - u, 9); }
        else do { a = R(5, 8) * 10 + R(7, 9); b = R(21, 79); } while (a % 10 + b % 10 <= 10 || a + b <= 100);
      } else { const u = R(7, 9); a = R(1, 8) * 100 + (Math.random() < .5 ? 90 : R(0, 8) * 10) + u; b = R(11 - u, 9); }
      return { a, b };
    },
    sub(l) {
      let a, b;
      if (l === 0) { a = R(3, 10); b = R(1, a - 1); }
      else if (l === 1) { a = R(11, 17); b = R(a % 10 + 1, 9); }
      else if (l === 2) { a = R(2, 9) * 10 + R(0, 9); b = R(1, Math.floor(a / 10) - (a % 10 ? 0 : 1)) * 10; }
      else if (l === 3) { const u = R(1, 7); a = R(2, 9) * 10 + u; b = R(u + 1, 9); }
      else if (l === 4) { const t = R(2, 9), u = R(1, 9); a = t * 10 + u; b = R(1, t - 1) * 10 + R(1, u); }
      else { const t = R(3, 9), u = R(1, 8); a = t * 10 + u; b = R(1, t - 2) * 10 + R(u + 1, 9); }
      return { a, b };
    },
    zero(l) {
      let u, x, y, op = '+', e = 0;
      if (l === 0 || l === 1) { u = l ? 100 : 10; x = R(1, 8); y = R(1, 9 - x); }
      else if (l === 2) { u = pick([10, 100]); op = '−'; x = R(2, 9); y = R(1, x - 1); }
      else if (l === 3) { u = 1000; if (Math.random() < .6) { x = R(1, 8); y = R(1, 9 - x); } else { op = '−'; x = R(2, 9); y = R(1, x - 1); } }
      else if (l === 4) { u = pick([10, 100]); x = R(2, 9); y = R(11 - x, 9); }
      else { u = pick([10, 100, 100, 1000]); x = R(1, 8); y = R(1, 9 - x); e = u === 10 ? R(1, 9) * 100 : R(1, 9) * u / 10; }
      return { u, x, y, op, e };
    },
    multi(l) {
      if (l === 0) { const x = R(1, 8); return { n: shuffle([10, x, R(1, 9 - x)]), o: ['+', '+'] }; }
      if (l === 1) { const x = R(1, 9), z = R(1, 9); return { n: pick([[x, 10 - x, z], [x, z, 10 - x], [z, x, 10 - x]]), o: ['+', '+'] }; }
      if (l === 2) {
        if (Math.random() < .5) { const a = R(3, 10), b = R(2, 9); return { n: [a, b, R(1, Math.min(9, a + b - 1))], o: ['+', '−'] }; }
        const a = R(6, 18), b = R(1, Math.min(9, a - 1)); return { n: [a, b, R(1, 9)], o: ['−', '+'] };
      }
      if (l === 3) {
        if (Math.random() < .5) { const t = R(1, 5); return { n: [t * 10, R(1, 8 - t) * 10, R(1, 9)], o: ['+', '+'] }; }
        const t = R(1, 6), u = R(1, 8); return { n: [t * 10 + u, R(1, 9 - t) * 10, R(1, 9 - u)], o: ['+', '+'] };
      }
      if (l === 4) { let a; do a = [R(1, 6), R(1, 6), R(1, 6)]; while (a[0] + a[1] + a[2] > 12); a.splice(R(0, 3), 0, 10); return { n: a, o: ['+', '+', '+'] }; }
      const a = pick([2, 2, 3, 5, 10]), b = R(2, a === 3 ? 5 : 9), plus = Math.random() < .65;
      return { n: [a, b, R(1, plus ? 9 : Math.min(9, a * b - 1))], o: ['×', plus ? '+' : '−'] };
    },
    times(l, o) {
      const t = pick(o.tables && o.tables.length ? o.tables : TABLES[l]), k = R(1, t > 10 ? 12 : 10);
      return Math.random() < .5 ? { a: t, b: k } : { a: k, b: t };
    }
  };

  // ---------- answer choices ----------
  function choices(ans, wrong) {
    const s = new Set([ans]);
    for (const w of wrong) if (s.size < 4 && Number.isInteger(w) && w >= 0) s.add(w);
    for (let d = 1; s.size < 4; d++) { if (Math.random() < .5 || ans - d < 0) s.add(ans + d); else s.add(ans - d); }
    return shuffle([...s]).map(v => ({ v, html: F(v) }));
  }
  const step = (html, ans, wrong, tip, reveal, vis, visHint) =>
    ({ html, ans, choices: choices(ans, wrong), tip, reveal, vis, visHint: visHint || vis });
  const calc = (a, o, b) => o === '+' ? a + b : o === '−' ? a - b : a * b;
  const UN = { 10: 'ten', 100: 'hundred', 1000: 'thousand' };
  const PLACE = ['ones', 'tens', 'hundreds', 'thousands', 'ten thousands'];

  // ---------- turning numbers into a question ----------
  const BUILD = {
    cmp({ n, m }) {
      const big = Math.max(...n), small = Math.min(...n);
      const w = Math.max(...n.map(x => String(x).length)), p = n.map(x => String(x).padStart(w, ' '));
      let col = 0; while (col < w && p.every(s => s[col] === p[0][col])) col++;
      const place = PLACE[w - 1 - col];
      const chart = hi => ({ t: 'place', n, w, hi: hi ? col : -1 });
      let s;
      const lens = new Set(n.map(x => String(x).length));
      const tip = big === small ? 'Check every digit. Are they all the same?'
        : lens.size > 1 ? 'Count the digits. A number with more digits is bigger.'
        : n.length > 2 ? `Start at the left. The first place that is different is the ${place}.`
        : `Start at the left. The ${place} are the first digits that are different. Compare those.`;
      if (m === 'sym') {
        const [a, b] = n, ans = a < b ? '<' : a > b ? '>' : '=';
        const words = { '<': 'is smaller than', '>': 'is bigger than', '=': 'is the same as' };
        s = { html: `${F(a)} <span class="blank">?</span> ${F(b)}`, ans, fixed: true, kind: 'sym',
          choices: ['<', '=', '>'].map(v => ({ v, html: `<b>${v === '<' ? '&lt;' : v === '>' ? '&gt;' : '='}</b><small>${words[v]}</small>` })),
          tip: tip + (ans === '=' ? '' : ' The hungry mouth opens toward the bigger number.'),
          reveal: `${F(a)} ${words[ans]} ${F(b)}.` };
        s.ask = 'Which sign goes in the middle?';
        s.say = `${a}, or ${b}. Which sign goes in the middle?`;
      } else {
        const ans = m === 'big' ? big : small, word = m === 'big' ? 'BIGGEST' : 'SMALLEST';
        const w2 = n.length > 2 ? word : m === 'big' ? 'BIGGER' : 'SMALLER';
        s = { html: `Which number is <span class="word ${m}">${w2}</span>?`, ans, fixed: true, kind: 'jar',
          choices: n.map(v => ({ v, html: F(v) })), tip,
          reveal: n.length > 2 ? `${F(ans)} is the ${w2.toLowerCase()}.` : `${F(ans)} is ${w2.toLowerCase()} than ${F(m === 'big' ? small : big)}.` };
        s.say = `Which number is ${w2.toLowerCase()}? ${n.join(', or ')}.`;
      }
      s.vis = chart(false); s.visHint = chart(true);
      return { show: s.reveal, steps: [s], plain: s };
    },
    ten({ a, b }) {
      const T = Math.ceil(a / 10) * 10, need = T - a, rest = b - need, ans = a + b;
      const v = moved => ({ t: 'eggs', a, b, need, moved });
      const wrongs = [ans - 10, ans + 10, T + b, ans - 1, ans + 1];
      const tip = `${a} needs ${need} more to make ${T}. Take ${need} from the ${b}, and ${rest} ${rest === 1 ? 'is' : 'are'} left.`;
      const show = `${a} + ${b} = ${T} + ${rest} = ${ans}`;
      return { show, steps: [
        step(`${a} + ${b} = <i>${T}</i> + ${BOX}`, rest, [b, rest + 1, rest - 1, need, rest + 2], tip, `${a} + ${b} is the same as ${T} + ${rest}.`, v(false), v(true)),
        step(`<i>${T}</i> + ${rest} = ${BOX}`, ans, wrongs, `${T} and ${rest} more.`, show, v(true))],
        plain: step(`${a} + ${b} = ${BOX}`, ans, wrongs, tip + ` Now add ${T} + ${rest}.`, show, null, v(true)) };
    },
    sub({ a, b }) {
      const ans = a - b, u = a % 10, bt = Math.floor(b / 10) * 10, bu = b % 10;
      const wrongs = [ans + 1, ans - 1, ans + 10, ans - 10, a + b];
      const c = (trays, ones, from, ask) => ({ t: 'cookies', a, trays, ones, from, b: ask });
      if (a <= 10) {
        const s = step(`${a} − ${b} = ${BOX}`, ans, wrongs, `Start with ${a} and take away ${b}. Count the cookies that are left.`, `${a} − ${b} = ${ans}`,
          { t: 'cookies', small: a, gone: 0 }, { t: 'cookies', small: a, gone: b });
        return { show: `${a} − ${b} = ${ans}`, steps: [s], plain: { ...s, vis: null } };
      }
      if (bu === 0) {
        const at = Math.floor(a / 10), n = b / 10, tip = `Only the tens change. ${pl(at, 'ten')} take away ${pl(n, 'ten')} leaves ${pl(at - n, 'ten')}.`, show = `${a} − ${b} = ${ans}`;
        return { show, steps: [
          step(`${pl(at, 'ten')} − ${pl(n, 'ten')} = ${BOX} tens`, at - n, [at + n, at - n + 1, at - n - 1], `Take away ${pl(n, 'full tray')}. Count the full trays left.`, `${pl(at, 'ten')} − ${pl(n, 'ten')} = ${pl(at - n, 'ten')}`, c(0, 0, 0), c(n, 0, 0)),
          step(`${a} − ${b} = ${BOX}`, ans, [...wrongs.slice(2), ans + 1, ans - 1], tip, show, c(n, 0, 0))],
          plain: step(`${a} − ${b} = ${BOX}`, ans, [...wrongs.slice(2), ans + 1, ans - 1], tip, show, null, c(n, 0, 0)) };
      }
      if (b < 10) {
        const T = a - u, rest = b - u, show = `${a} − ${b} = ${T} − ${rest} = ${ans}`;
        const tip = `First take away ${u} to get to ${T}. You still need to take away ${rest} more.`;
        return { show, steps: [
          step(`${a} − ${b} = <i>${T}</i> − ${BOX}`, rest, [b, u, rest + 1, rest - 1], tip, `${a} − ${b} is the same as ${T} − ${rest}.`, c(0, 0, 0, b), c(0, u, 0, b)),
          step(`<i>${T}</i> − ${rest} = ${BOX}`, ans, wrongs, `Take ${rest} from a full tray. ${10 - rest} will be left on it.`, show, c(0, u, 0), c(0, u, rest))],
          plain: step(`${a} − ${b} = ${BOX}`, ans, wrongs, tip, show, null, c(0, u, rest)) };
      }
      const mid = a - bt, n = bt / 10, cross = bu > u, show = `${a} − ${bt} − ${bu} = ${ans}`;
      const last = cross ? c(n, u, bu - u) : c(n, bu, 0);
      const tip2 = cross ? `Take away ${u} to get to ${mid - u}, then ${bu - u} more.` : `Just the ones change. ${u} take away ${bu}.`;
      const slip = cross ? (Math.floor(a / 10) * 10 - bt) + (bu - u) : ans + bu;       // the classic "flip the ones" mistake
      return { show, steps: [
        step(`${a} − <i>${bt}</i> = ${BOX}`, mid, [mid + 10, mid - 10, a + bt, mid + 1], `Take away the tens first: ${pl(n, 'full tray')}.`, `${a} − ${bt} = ${mid}`, c(0, 0, 0), c(n, 0, 0)),
        step(`${mid} − ${bu} = ${BOX}`, ans, [slip, ...wrongs], tip2, show, c(n, 0, 0), last)],
        plain: step(`${a} − ${b} = ${BOX}`, ans, [slip, ans + 10, ans - 10, ...wrongs], `Take away ${bt} first. That makes ${mid}. Then take away ${bu}.`, show, null, last) };
    },
    zero({ u, x, y, op, e }) {
      const a = x * u + e, b = y * u, ans = calc(a, op, b), n = calc(x, op, y), w = UN[u];
      const v = hint => ({ t: 'sacks', u, x, y, op, e, hint });
      const wrongs = [n * u / 10 + (u === 10 ? 0 : e), n * u * 10 + e, ans + u, ans - u, n];
      const show = `${F(a)} ${op} ${F(b)} = ${F(ans)}`;
      const tip = `Think: ${pl(x, w)} ${op} ${pl(y, w)} is ${pl(n, w)}.` + (e ? ` The ${F(e)} stays the same.` : '');
      return { show, steps: [
        step(`${pl(x, w)} ${op} ${pl(y, w)} = ${BOX} ${w}s`, n, [n + 1, n - 1, op === '+' ? Math.abs(x - y) : x + y, n + 2], `Just do ${x} ${op} ${y}.`, `${x} ${op} ${y} = ${n}, so it is ${pl(n, w)}.`, v(false), v(true)),
        step(`${F(a)} ${op} ${F(b)} = ${BOX}`, ans, wrongs, tip, show, v(true))],
        plain: step(`${F(a)} ${op} ${F(b)} = ${BOX}`, ans, wrongs, tip, show, null, v(true)) };
    },
    multi({ n, o }) {
      const text = n.map((x, i) => (i ? ` ${o[i - 1]} ` : '') + x).join('');
      let nums = n.slice(), ops = o.slice();
      const steps = [], tips = [], total = n.slice(1).reduce((s, x, i) => calc(s, o[i], x), n[0]);
      while (nums.length > 1) {
        let i = 0, j = 1;
        const plus = ops.every(q => q === '+');
        if (plus && nums.length === 3)            // look for two numbers that make ten
          outer: for (let p = 0; p < 3; p++) for (let q = p + 1; q < 3; q++) if (nums[p] + nums[q] === 10) { i = p; j = q; break outer; }
        const op = j === i + 1 ? ops[i] : '+', r = calc(nums[i], op, nums[j]), makes = plus && r === 10 && nums.length === 3;
        const line = nums.map((x, k) => (k ? ` ${ops[k - 1]} ` : '') + (nums.length > 2 && (k === i || k === j) ? `<i>${x}</i>` : x)).join('');
        const word = `${nums[i]} ${op} ${nums[j]}`;
        const s = step(nums.length > 2 ? `${line}<br><i>${word}</i> = ${BOX}` : `${line} = ${BOX}`, r, [r + 1, r - 1, r + 10, r - 10, r + 2],
          makes ? `${nums[i]} and ${nums[j]} are friends that make 10!` : `Do just this part: ${word}.`, `${word} = ${r}`,
          { t: 'bowls', n: nums.slice(), o: ops.slice(), i, j });
        steps.push(s); tips.push(`${word} = ${r}`);
        nums[i] = r; nums.splice(j, 1); ops.splice(j - 1, 1);
      }
      steps[steps.length - 1].reveal = `${text} = ${total}`;
      const first = steps[0].vis;
      return { show: `${text} = ${total}`, steps,
        plain: step(`${text} = ${BOX}`, total, [total + 1, total - 1, total + 10, total - 10, calc(n[0], o[0], n[1])], `Do one step at a time. Start with ${tips[0]}.`, `${tips.join(', then ')}.`, null, first) };
    },
    times({ a, b }) {
      const ans = a * b, show = `${a} × ${b} = ${ans}`;
      const tip = `${a} × ${b} means ${pl(a, 'row')} of ${b}. Count by ${b}s.`;
      const s = step(`${a} × ${b} = ${BOX}`, ans, shuffle([ans + b, ans - b, ans + a, ans - a]).concat(a + b), tip, show, { t: 'tin', a, b }, { t: 'tin', a, b });
      return { show, steps: [s], plain: { ...s, vis: null } };
    }
  };

  function plainText(html) {
    return html.replace(/<br>/g, '. ').replace(/<[^>]+>/g, '').replace(/\?/g, 'what number').replace(/−/g, ' minus ').replace(/×/g, ' times ').replace(/\+/g, ' plus ').replace(/=/g, ' equals ');
  }
  function build(st, p) {
    const q = BUILD[st](p);
    for (const s of [...q.steps, q.plain]) if (!s.say) s.say = plainText(s.html);
    q.key = st + JSON.stringify(p); q.st = st; q.p = p;
    return q;
  }
  const gen = (st, l, o) => GEN[st](l, o || {});
  return { HEAT, STATIONS, TABLES, gen, build, R, pick, shuffle, F };
})();
if (typeof module !== 'undefined') module.exports = MathKitchen;
