// Math Kitchen: the teaching part.
// cards(q) explains a question one small idea at a time. Each card is { k: which step it belongs to, t: words, h: big math line, v: picture, a: true if it gives that step's answer }.
// why(q, step, v) explains the mistake behind a wrong answer.
'use strict';
const Lessons = (() => {
  const F = n => n >= 1000 ? n.toLocaleString('en-US') : String(n);
  const pl = (n, w) => `${F(n)} ${w}${n === 1 ? '' : 's'}`;
  const isAre = n => n === 1 ? 'is' : 'are';
  const Q = '<span class="blank">?</span>';
  const UN = { 10: 'ten', 100: 'hundred', 1000: 'thousand' };
  const PLACE = ['ones', 'tens', 'hundreds', 'thousands', 'ten thousands'];

  // how to think about one small sum, without saying the answer
  function how(x, op, y) {
    const u = x % 10, w = y % 10, T = x - u;
    if (op === '+') {
      if (y > x && x < 10) return `Start with the bigger number. ${how(y, '+', x)}`;
      if (y >= 10 && w) return `Add the tens first: ${x} + ${y - w} = ${x + y - w}. Then add ${w} more.`;
      if (y >= 10) return u ? `The ${u} in the ones place stays the same. Just add the tens: ${T} + ${y}.` : `Count the tens: ${pl(x / 10, 'ten')} and ${pl(y / 10, 'ten')}.`;
      if (!u && x) return `${x} ends in zero, so the ${y} goes right in the ones place.`;
      if (u + y > 10) return `${x} needs ${10 - u} more to make ${T + 10}. Then there ${isAre(y - 10 + u)} ${y - 10 + u} left to add.`;
      return u + y === 10 && x < 10 ? `${x} and ${y} are friends. Together they fill up a whole ten!` : `Start at ${x} and count up ${y} more.`;
    }
    if (op === '−') {
      if (y >= 10 && w) return `Take away ${y - w} first: ${x} − ${y - w} = ${x - y + w}. Then take away ${w} more.`;
      if (y >= 10) return `Only the tens change. Take away ${pl(y / 10, 'ten')}.`;
      if (x > 10 && !u) return `Open up one ten and take ${y} from it. ${10 - y} ${isAre(10 - y)} left from that ten. You still have ${x - 10}.`;
      if (y > u && x > 10) return `Take away ${u} to get to ${T}. Then take away ${y - u} more.`;
      return `Start at ${x} and count back ${y}.`;
    }
    const n = Array.from({ length: x - 1 }, (_, i) => (i + 1) * y);
    return `${x} × ${y} means ${pl(x, 'group')} of ${y}. Count by ${y}s: ${[...n, '...'].join(', ')}`;
  }

  const MAKE = {
    ten({ a, b }) {
      const T = Math.ceil(a / 10) * 10, need = T - a, rest = b - need, u = a % 10, v = (moved, hide) => ({ t: 'eggs', a, b, need, moved, hide });
      const rt = Math.floor(rest / 10) * 10, ru = rest % 10;
      return [
        { k: 0, h: `${a} + ${b}`, t: `Here are ${a} eggs and ${b} more. Counting them one by one is slow. Let's fill up a carton!`, v: v(false) },
        { k: 0, h: `${a} + <i>${need}</i> = ${T}`, t: `The last carton has ${pl(u, 'egg')}. A full carton has 10, so it needs ${need} more.`, v: v(false) },
        { k: 0, h: `${a} + ${b} = <i>${T}</i> + ${Q}`, t: `Slide ${pl(need, 'egg')} over. Now the first side is ${T}! We had ${b} on the other side and ${need} moved away. How many stayed?`, v: v(true, true) },
        { k: 0, a: 1, h: `${a} + ${b} = <i>${T}</i> + <i>${rest}</i>`, t: `${b} take away ${need} leaves ${rest}. No eggs were added or lost. They just moved! So ${a} + ${b} is the same as ${T} + ${rest}.`, v: v(true) },
        { k: 1, h: `<i>${T}</i> + ${rest} = ${Q}`, t: rest < 10 ? `${T} ends in zero, so this is easy. The ${rest} goes right in the ones place.` : rt && ru ? `${T} ends in zero, so this is easier. Add the tens first: ${T} + ${rt} = ${T + rt}. Then add the ${ru}.` : `Both numbers end in zero. Just add the tens.`, v: v(true) },
        { k: 1, a: 1, h: `${a} + ${b} = <i>${a + b}</i>`, t: `${T} + ${rest} = ${a + b}, so ${a} + ${b} = ${a + b} too!`, v: v(true) }];
    },
    sub({ a, b }) {
      const ans = a - b, u = a % 10, bu = b % 10, bt = b - bu, at = Math.floor(a / 10), T = a - u;
      const c = (trays, ones, from, ask) => ({ t: 'cookies', a, trays, ones, from, b: ask });
      if (a <= 10) return [
        { k: 0, h: `${a} − ${b}`, t: `We start with ${pl(a, 'cookie')}. The − sign means take away.`, v: { t: 'cookies', small: a, gone: 0 } },
        { k: 0, h: `${a} − ${b} = ${Q}`, t: `Take away ${b}. Now count the cookies that are still there.`, v: { t: 'cookies', small: a, gone: b } },
        { k: 0, a: 1, h: `${a} − ${b} = <i>${ans}</i>`, t: `${pl(ans, 'cookie')} ${isAre(ans)} left. Check it by adding back: ${ans} + ${b} = ${a}.`, v: { t: 'cookies', small: a, gone: b } }];
      if (!bu) { const n = b / 10; return [
        { k: 0, h: `${a} − ${b}`, t: `${a} is ${pl(at, 'full tray')} of ten${u ? ` and ${pl(u, 'extra cookie')}` : ''}. ${b} is ${pl(n, 'full tray')}.`, v: c(0, 0, 0) },
        { k: 0, h: `${pl(at, 'ten')} − ${pl(n, 'ten')} = ${Q}`, t: `Take away ${pl(n, 'whole tray')}. Count the full trays that are left.`, v: c(n, 0, 0) },
        { k: 0, a: 1, h: `${pl(at, 'ten')} − ${pl(n, 'ten')} = <i>${pl(at - n, 'ten')}</i>`, t: `${pl(at - n, 'full tray')} ${isAre(at - n)} left.`, v: c(n, 0, 0) },
        { k: 1, h: `${a} − ${b} = ${Q}`, t: u ? `We did not touch the ${pl(u, 'extra cookie')}, so the ones stay ${u}. Put the ${pl(at - n, 'ten')} and the ${pl(u, 'one')} together.` : `${pl(at - n, 'tray')} of ten. Count by tens!`, v: c(n, 0, 0) },
        { k: 1, a: 1, h: `${a} − ${b} = <i>${ans}</i>`, t: `Check it by adding back: ${ans} + ${b} = ${a}.`, v: c(n, 0, 0) }]; }
      if (b < 10) { const r = b - u; return [
        { k: 0, h: `${a} − ${b}`, t: `We want to take away ${b}, but there ${isAre(u)} only ${u} loose ${u === 1 ? 'cookie' : 'cookies'}. That's okay! We can do it in two jumps.`, v: c(0, 0, 0) },
        { k: 0, h: `${a} − <i>${u}</i> = ${T}`, t: `Jump 1: take the ${u} loose ${u === 1 ? 'one' : 'ones'}. Now we are at ${T}. Look at the circles. How many more do we still need to take?`, v: c(0, u, 0, b) },
        { k: 0, a: 1, h: `${a} − ${b} = <i>${T}</i> − <i>${r}</i>`, t: `We needed ${b} and took ${u}, so ${r} more to go.`, v: c(0, u, 0, b) },
        { k: 1, h: `<i>${T}</i> − ${r} = ${Q}`, t: `Jump 2: open a full tray and take ${r}. That tray has ${10 - r} left.${at > 1 ? ` And ${pl(at - 1, 'tray')} ${isAre(at - 1)} still full.` : ''} How many is that?`, v: c(0, u, r) },
        { k: 1, a: 1, h: `${a} − ${b} = <i>${ans}</i>`, t: `Check it by adding back: ${ans} + ${b} = ${a}.`, v: c(0, u, r) }]; }
      const n = bt / 10, mid = a - bt, cross = bu > u, r = bu - u;
      return [
        { k: 0, h: `${b} = <i>${bt}</i> + <i>${bu}</i>`, t: `${b} is a lot to take away at once. Break it into ${bt} and ${bu}. We will take the tens first.`, v: c(0, 0, 0) },
        { k: 0, h: `${a} − <i>${bt}</i> = ${Q}`, t: `Take away ${pl(n, 'full tray')}. The ${pl(u, 'loose cookie')} ${u === 1 ? 'stays' : 'stay'}. What is left?`, v: c(n, 0, 0) },
        { k: 0, a: 1, h: `${a} − ${bt} = <i>${mid}</i>`, t: `${pl(at - n, 'full tray')} and ${u} more makes ${mid}. We still have to take away ${bu}.`, v: c(n, 0, 0) },
        cross ? { k: 1, h: `${mid} − ${bu} = ${Q}`, t: `There ${isAre(u)} only ${u} loose. Take ${u === 1 ? 'it' : 'those'} to get to ${mid - u}. Then open a tray and take ${r} more. That tray has ${10 - r} left.`, v: c(n, u, r) }
          : { k: 1, h: `${mid} − ${bu} = ${Q}`, t: `Now take away ${bu} of the loose cookies. ${u} − ${bu} is ${u - bu}. The trays do not change.`, v: c(n, bu, 0) },
        { k: 1, a: 1, h: `${a} − ${b} = <i>${ans}</i>`, t: `Check it by adding back: ${ans} + ${b} = ${a}.`, v: cross ? c(n, u, r) : c(n, bu, 0) }];
    },
    zero({ u, x, y, op, e }) {
      const w = UN[u], n = op === '+' ? x + y : x - y, a = x * u + e, b = y * u, ans = n * u + e, z = String(u).length - 1, zs = pl(z, 'zero');
      const v = hint => ({ t: 'sacks', u, x, y, op, e, hint }), plus = op === '+';
      const big = n >= 10 && !e;
      return [
        { k: 0, h: `${F(a)} ${op} ${F(b)}`, t: `Those zeros look big, but here is the secret. Each sack is one ${w}. ${F(b)} is just ${pl(y, w)}!`, v: v(false) },
        { k: 0, h: `${pl(x, w)} ${op} ${pl(y, w)} = ${Q}`, t: plus ? `So don't count the zeros. Count the sacks! Put ${x} and ${y} together.` : `So don't count the zeros. Count the sacks! Cross out ${y}. How many are left?`, v: v(true) },
        { k: 0, a: 1, h: `${x} ${op} ${y} = <i>${n}</i>`, t: `That makes ${pl(n, w)}.`, v: v(true) },
        { k: 1, h: `${F(a)} ${op} ${F(b)} = ${Q}`, t: e ? `We have ${pl(n, w)}. That is ${F(n * u)}. The ${F(e)} was there the whole time, so add it back on.` : big ? `We have ${pl(n, w)}. Ten ${w}s make ${F(u * 10)}. Write ${n}, then put back the ${zs} from ${F(u)}.` : `We have ${pl(n, w)}. One ${w} has ${zs}, so write ${n} and put ${z === 1 ? 'the zero' : `the ${zs}`} back.`, v: v(true) },
        { k: 1, a: 1, h: `${F(a)} ${op} ${F(b)} = <i>${F(ans)}</i>`, t: `${x} ${op} ${y} = ${n} helped us solve a much bigger problem!`, v: v(true) }];
    },
    cmp({ n, m }) {
      const W = Math.max(...n.map(x => String(x).length)), chart = (list, hi) => ({ t: 'place', n: list, w: Math.max(...list.map(x => String(x).length)), hi });
      const list = n.map(F).join(', '), out = [{ k: 0, h: n.map(F).join(' &nbsp; '), t: 'Stack the numbers so every place lines up. Ones under ones, tens under tens.', v: chart(n, -1) }];
      const big = m !== 'small', word = n.length > 2 ? (big ? 'biggest' : 'smallest') : big ? 'bigger' : 'smaller';
      let left = n.slice();
      if (m === 'sym' && n[0] === n[1]) {
        out.push({ k: 0, h: list, t: 'Start at the left and check each place. Every digit matches! What sign means "the same"?', v: chart(n, -1) });
      } else {
        const L = n.map(x => String(x).length);
        if (new Set(L).size > 1) {
          const want = big ? Math.max(...L) : Math.min(...L); left = n.filter(x => String(x).length === want);
          out.push({ k: 0, h: n.map(F).join(' &nbsp; '), t: `Count the digits first. A number with ${W} digits is always bigger than a number with fewer digits.${left.length > 1 ? ` So we only need to check ${left.map(F).join(' and ')}.` : ''}`, v: chart(n, 0) });
        }
        let same = [];
        for (let c = 0; left.length > 1 && c < String(left[0]).length; c++) {
          const d = left.map(x => +String(x)[c]), place = PLACE[String(left[0]).length - 1 - c];
          if (new Set(d).size === 1) { same.push(`The ${place} are both ${d[0]}.`.replace('both', d.length > 2 ? 'all' : 'both')); continue; }
          if (same.length) out.push({ k: 0, h: left.map(F).join(' &nbsp; '), t: `Start at the left, where the biggest places are. ${same.join(' ')} That is a tie, so keep going to the right.`, v: chart(left, 0) });
          const best = big ? Math.max(...d) : Math.min(...d), next = left.filter((_, i) => d[i] === best);
          out.push({ k: 0, h: left.map(F).join(' &nbsp; '), t: `Look at the ${place}: ${d.join(d.length > 2 ? ', ' : ' and ')}. ${next.length > 1 ? `Two of them tie with ${best}. Keep just those two.` : `They are different, so this place decides! Which digit is ${d.length > 2 ? (big ? 'biggest' : 'smallest') : word}?`}`, v: chart(left, c) });
          left = next; same = [];
        }
        if (m === 'sym') out.push({ k: 0, h: `${F(n[0])} ${Q} ${F(n[1])}`, t: 'The sign is like a hungry mouth. It always opens wide to eat the bigger number!', v: chart(n, -1) });
      }
      const ans = big ? Math.max(...n) : Math.min(...n);
      out.push({ k: 0, a: 1, h: m === 'sym' ? `${F(n[0])} <i>${n[0] < n[1] ? '&lt;' : n[0] > n[1] ? '&gt;' : '='}</i> ${F(n[1])}` : `<i>${F(ans)}</i>`, t: m === 'sym' ? `${F(n[0])} is ${n[0] === n[1] ? 'the same as' : n[0] < n[1] ? 'smaller than' : 'bigger than'} ${F(n[1])}.` : `${F(ans)} is the ${word} number.`, v: chart(n, -1) });
      return out;
    },
    multi(p, q) {
      const out = [];
      q.steps.forEach((s, k) => {
        const { n, o, i, j } = s.vis, op = j === i + 1 ? o[i] : '+', x = n[i], y = n[j], line = n.map((m, c) => (c ? ` ${o[c - 1]} ` : '') + (c === i || c === j ? `<i>${m}</i>` : m)).join('');
        const makes = n.length === 3 && op === '+' && x + y === 10 && o.every(c => c === '+');
        out.push({ k, h: n.length > 2 ? line : `${line} = ${Q}`, t: (n.length === 2 ? 'Last step! ' : k ? 'Next step. ' : `There are ${n.length} numbers, but we only do two at a time. `) + (makes && j > i + 1 ? `When we add, we can pick any two first. ` : '') + how(x, op, y), v: s.vis });
        out.push({ k, a: 1, h: `${x} ${op} ${y} = <i>${s.ans}</i>`, t: n.length > 2 ? `Now ${x} ${op} ${y} turns into ${s.ans}. The rest of the problem is still waiting.` : `All done! ${q.show}.`, v: s.vis });
      });
      return out;
    },
    times({ a, b }) {
      const rank = [1, 10, 2, 5, 11, 9, 3, 4, 6, 12, 8, 7], f = rank.indexOf(a) <= rank.indexOf(b) ? a : b, o = f === a ? b : a;
      const tin = (r, c, split) => ({ t: 'tin', a: r, b: c, split }), count = Array.from({ length: a - 1 }, (_, i) => (i + 1) * b);
      const out = [{ k: 0, h: `${a} × ${b}`, t: `${a} × ${b} means ${pl(a, 'row')} with ${pl(b, 'muffin')} in each row.`, v: tin(a, b) }];
      if (a > 1 && b > 1) out.push({ k: 0, h: [...count.map(F), Q].join(', '), small: 1, t: `You can count by ${b}s, one jump for each row. That is ${pl(a, 'jump')}.`, v: tin(a, b) });
      if (f !== a) out.push({ k: 0, h: `${a} × ${b} = ${b} × ${a}`, t: `Here is a trick. Turn the tray sideways! Now it is ${pl(b, 'row')} of ${a}. It is the same muffins, so it is the same answer.`, v: tin(b, a) });
      const part = (p, r) => [{ k: 0, h: `${p} × ${o} = <i>${p * o}</i>`, t: `Use one you know! The first ${p} rows make ${p} × ${o}, and that is ${p * o}.`, v: tin(f, o, p) },
        { k: 0, h: `${p * o} + ${r * o} = ${Q}`, t: `${r === 1 ? `One more row is ${o}` : `The other ${r} rows make ${r * o}`}. Put them together. ${how(p * o, '+', r * o)}`, v: tin(f, o, p) }];
      if (f === 1) out.push({ k: 0, h: `1 × ${o} = ${Q}`, t: `Just one row. So how many muffins are in that row?`, v: tin(1, o) });
      else if (f === 10) out.push({ k: 0, h: `10 × ${o} = ${Q}`, t: `10 rows of ${o} is the same as ${pl(o, 'ten')}. Write ${o}, then put a zero after it.`, v: tin(10, o) });
      else if (f === 2) out.push({ k: 0, h: `${o} + ${o} = ${Q}`, t: `2 rows is a double! ${how(o, '+', o)}`, v: tin(2, o) });
      else if (f === 5) out.push({ k: 0, h: `5 × ${o} = ${Q}`, t: `Count by 5s on your fingers, ${pl(o, 'finger')}. 5, 10, 15... The answer always ends in 5 or 0.`, v: tin(5, o) });
      else if (f === 9) out.push({ k: 0, h: `10 × ${o} = <i>${10 * o}</i>`, t: `9 is almost 10! Pretend there are 10 rows. That is ${10 * o}.`, v: tin(10, o, 9) }, { k: 0, h: `${10 * o} − ${o} = ${Q}`, t: `But we only have 9 rows, so take one row of ${o} back. ${how(10 * o, '−', o)}`, v: tin(10, o, 9) });
      else out.push(...part(...{ 11: [10, 1], 12: [10, 2], 3: [2, 1], 4: [2, 2], 6: [5, 1], 8: [4, 4], 7: [5, 2] }[f]));
      out.push({ k: 0, a: 1, h: `${a} × ${b} = <i>${a * b}</i>`, t: a === b ? `${pl(a, 'row')} of ${b} makes ${a * b}. Same number both ways, so the tray is a square!` : `And ${b} × ${a} is ${a * b} too. You get two facts for one!`, v: tin(a, b) });
      return out;
    }
  };
  const cards = q => MAKE[q.st](q.p, q);

  // explain the thinking behind a wrong answer, or '' if it is not a mistake we know
  function why(q, s, v) {
    const p = q.p, st = q.st, last = s === q.plain || s === q.steps[q.steps.length - 1], ans = s.ans;
    if (st === 'ten') {
      const T = Math.ceil(p.a / 10) * 10, need = T - p.a;
      if (!last) return v === p.b ? `You still have all ${p.b} there. But ${need} moved over to fill the carton!` : v === need ? `${need} is how many moved over. How many stayed behind?` : '';
      if (v === T + p.b) return `That counts the ${need} that moved two times. It is ${T} + ${p.b - need}, not ${T} + ${p.b}.`;
    }
    if (st === 'sub') {
      const u = p.a % 10, bu = p.b % 10;
      if (v === p.a + p.b && last) return 'That is adding! The − sign means take away.';
      if (!last && p.b < 10 && p.a > 10) return v === p.b ? `You already took ${u} of the ${p.b}. How many are still left to take?` : v === u ? `${u} is how many you took already. How many more?` : '';
      if (last && p.b > 10 && bu > u && v === (Math.floor(p.a / 10) - Math.floor(p.b / 10)) * 10 + bu - u) return `Careful! It looks like you did ${bu} − ${u}. We need to take ${bu} away from ${u}, so we have to open a ten.`;
      if (last && bu > u && p.a > 10 && v === ans + 10) return 'So close! When you open a full tray, there is one less full tray.';
    }
    if (st === 'zero') {
      if (last && v === (p.op === '+' ? p.x + p.y : p.x - p.y)) return `That is how many sacks. But each sack holds ${F(p.u)}!`;
      if (last && (v * 10 === ans || v === ans * 10)) return 'Your digits are right! Now check how many zeros it needs.';
      if (!last && v === (p.op === '+' ? Math.abs(p.x - p.y) : p.x + p.y)) return p.op === '+' ? 'That is taking away. The + sign means put together.' : 'That is adding. The − sign means take away.';
    }
    if (st === 'multi' && s === q.plain && v === q.steps[0].ans) return `Good start! That is the first step. There is still more to do.`;
    if (st === 'times') {
      if (v === p.a + p.b) return `That is ${p.a} + ${p.b}. The × sign means ${pl(p.a, 'row')} of ${p.b}.`;
      if (v === ans + p.b) return `So close! That is one row too many.`;
      if (v === ans - p.b) return `So close! That is one row too few.`;
    }
    if (typeof v === 'number' && st !== 'cmp') {
      if (Math.abs(v - ans) === 1) return 'So close! You are just one away.';
      if (Math.abs(v - ans) === 10 && ans >= 10) return 'So close! Your ones are right. Check the tens.';
    }
    return '';
  }

  // ---------- the lesson window ----------
  let box = null;
  const plain = h => h.replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ');
  function close() { if (box) { const b = box; box = null; b.remove(); document.removeEventListener('keydown', keys, true); } }
  let press = () => {};
  function keys(e) { if (!box) return; if (e.key === 'Escape') { e.preventDefault(); press('end'); } else if (e.key === 'ArrowRight') press('next'); else if (e.key === 'ArrowLeft') press('back'); e.stopPropagation(); }
  // o: { step: which step she is on (or null for the whole question), full: also show the answer, speak, hush, auto, more, done }
  function teach(q, o) {
    close();
    const all = cards(q), last = Math.max(...all.map(c => c.k)), at = o.step == null ? last : o.step;
    const list = all.filter(c => c.k < at || (c.k === at && (o.full || !c.a)));
    let i = 0, first = true; const opener = document.activeElement;
    box = document.createElement('div'); box.className = 'full teach'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', 'Show me how');
    const say = () => o.speak(list[i].t.replace(/−/g, ' minus ').replace(/×/g, ' times ').replace(/\+/g, ' plus ').replace(/=/g, ' equals '));
    const show = () => {
      box.classList.toggle('in', first); first = false;
      const c = list[i], end = i === list.length - 1;
      box.innerHTML = `<div><div class="thead"><div class="tchef">${o.chef}</div><div class="dots">${list.map((_, k) => `<i class="${k <= i ? 'lit' : ''}"></i>`).join('')}</div><button class="round" data-t="say" aria-label="Read it to me">${Art.sound(true)}</button><button class="round" data-t="end" aria-label="Close">✕</button></div>
        <div class="tmath ${c.small || plain(c.h).length > 18 ? 'sm' : ''}">${c.h}</div><div class="tvis">${Art.vis(c.v)}</div><p class="ttext" aria-live="polite">${c.t}</p>
        <div class="tnav"><button class="soft" data-t="back" ${i ? '' : 'style="visibility:hidden"'}>Back</button>${end ? `${o.more ? '<button class="soft" data-t="more">Another one</button>' : ''}<button class="big" data-t="end">${o.full ? "I'm ready!" : 'Now I can do it!'}</button>` : '<button class="big" data-t="next">Next</button>'}</div></div>`;
      const b = box.querySelector('.big'); if (b) b.focus({ preventScroll: true });
      if (o.auto) say();
    };
    press = t => {
      if (t === 'say') return say();
      if (t === 'next' && i < list.length - 1) { i++; show(); } else if (t === 'back' && i) { i--; show(); }
      else if (t === 'more') { o.hush(); close(); o.more(); }
      else if (t === 'end') { o.hush(); close(); if (opener && opener.isConnected) opener.focus({ preventScroll: true }); if (o.done) o.done(); }
    };
    box.addEventListener('click', e => { const b = e.target.closest('[data-t]'); if (b) press(b.dataset.t); });
    document.addEventListener('keydown', keys, true); document.body.append(box); show();
  }
  return { cards, why, how, teach, close, get open() { return !!box; } };
})();
if (typeof module !== 'undefined') module.exports = Lessons;
