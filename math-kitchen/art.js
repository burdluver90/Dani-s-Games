// Math Kitchen: every drawing is made from shapes here. No image files.
'use strict';
const Art = (() => {
  const el = (cx, cy, rx, ry, f, x = '') => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${f}" ${x}/>`;
  const ci = (cx, cy, r, f, x = '') => el(cx, cy, r, r, f, x);
  const rc = (x, y, w, h, r, f, e = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" ${e}/>`;
  const pa = (d, f, x = '') => `<path d="${d}" fill="${f}" ${x}/>`;
  const ln = (d, s, w, x = '') => `<path d="${d}" fill="none" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${x}/>`;
  const at = (pts, fn) => pts.map((p, i) => fn(p[0], p[1], i)).join('');
  const svg = (w, h, body, cls = '', x = '') => `<svg viewBox="0 0 ${w} ${h}" class="${cls}" aria-hidden="true" ${x}>${body}</svg>`;
  const star = (x, y, r, f, e = '') => pa(Array.from({ length: 10 }, (_, i) => {
    const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .48 : r; return (i ? 'L' : 'M') + (x + Math.cos(a) * q).toFixed(1) + ' ' + (y + Math.sin(a) * q).toFixed(1);
  }).join('') + 'Z', f, `stroke="${f}" stroke-width="${r * .22}" stroke-linejoin="round" ${e}`);
  const SPR = ['#ff5fae', '#ffd23f', '#4cb5ff', '#5ed37a', '#a374ff', '#ff8a3c'];
  const sprinkles = pts => at(pts, (x, y, i) => rc(x - 5, y - 2, 10, 4, 2, SPR[i % 6], `transform="rotate(${i * 47 % 180} ${x} ${y})"`));
  const berry = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">${pa('M0 16C-16 4-14-10 0-8 14-10 16 4 0 16Z', '#ff3f62')}${at([[-5, -1], [5, -1], [0, 5]], (a, b) => ci(a, b, 1.2, '#ffe08a'))}${pa('M-9-9L-3-7 0-13 3-7 9-9 4-3H-4Z', '#4fb85c')}</g>`;
  const plate = (y = 188) => el(150, y + 5, 132, 20, '#00000014') + el(150, y, 130, 21, '#fff') + el(150, y - 2, 100, 13, '#e9e4fa');
  const scoop = (x, y, c, d) => ci(x, y, 34, c) + at([[-26, 16], [-9, 21], [9, 21], [26, 16]], (a, b) => ci(x + a, y + b, 11, c)) + el(x - 12, y - 14, 9, 6, '#fff', 'opacity=".45"') + (d || '');

  // ---------- dishes: a base, then six ingredients in order ----------
  const DISHES = {
    pizza: { name: 'Pizza', base: plate(178) + el(150, 140, 122, 62, '#c9833f') + el(150, 134, 122, 62, '#eeb668') + el(150, 134, 104, 50, '#f7d08f'), parts: [
      ['Tomato sauce', el(150, 134, 100, 47, '#e2452f')],
      ['Cheese', pa('M58 132C56 104 104 92 150 91 200 90 244 106 243 134 244 160 214 166 190 176 170 170 150 180 128 176 110 168 62 164 58 132Z', '#ffd765')],
      ['Pepperoni', at([[100, 122], [150, 108], [202, 122], [124, 152], [178, 154], [152, 133]], (x, y) => el(x, y, 17, 10, '#c93b30') + el(x - 3, y - 2, 10, 5, '#e2614f'))],
      ['Olives', at([[126, 108], [178, 110], [98, 142], [204, 144], [150, 160]], (x, y) => el(x, y, 8, 5, '#3d3350') + el(x, y, 3.4, 2, '#ffd765'))],
      ['Green peppers', at([[78, 130], [124, 130], [178, 132], [222, 132], [146, 148]], (x, y) => ln(`M${x - 9} ${y + 3}Q${x} ${y - 10} ${x + 9} ${y + 3}`, '#45ae55', 4.5))],
      ['Basil', at([[110, 136], [164, 120], [190, 138], [138, 120]], (x, y, i) => `<g transform="rotate(${i * 50} ${x} ${y})">${el(x, y, 12, 6, '#2e8c46')}${ln(`M${x - 8} ${y}H${x + 8}`, '#7dcf85', 1.4)}</g>`)]] },
    burger: { name: 'Burger', base: plate() + pa('M72 160H228Q230 186 206 186H94Q70 186 72 160Z', '#dd9546') + rc(72, 156, 156, 8, 4, '#f9dca6'), parts: [
      ['Lettuce', pa('M62 152Q72 140 86 148 98 138 112 148 126 138 140 148 154 138 168 148 182 138 196 148 210 138 222 148 234 142 238 152 228 166 214 158 200 168 186 158 172 168 158 158 144 168 130 158 116 168 102 158 88 168 76 158 66 164 62 152Z', '#6cc65a')],
      ['Burger patty', rc(70, 126, 160, 25, 12, '#7b4529') + at([[96, 134], [128, 140], [160, 133], [196, 140]], (x, y) => el(x, y, 6, 2, '#5f3119'))],
      ['Cheese', pa('M68 118H232L206 140 180 124 152 146 124 124 98 138Z', '#ffc531') + rc(68, 115, 164, 7, 3, '#ffd765')],
      ['Tomato', rc(78, 103, 68, 13, 6, '#ee4a3d') + rc(154, 103, 68, 13, 6, '#ee4a3d') + rc(86, 106, 52, 4, 2, '#ff8a78') + rc(162, 106, 52, 4, 2, '#ff8a78')],
      ['Pickles', at([[96, 98], [130, 98], [168, 98], [204, 98]], (x, y) => rc(x - 15, y - 5, 30, 10, 5, '#5f9c3a') + rc(x - 10, y - 2, 20, 3, 1.5, '#a5d06f'))],
      ['Top bun', pa('M72 94C70 46 112 32 150 32S230 46 228 94Q226 98 220 98H80Q74 98 72 94Z', '#e6a154') + pa('M88 70C94 50 120 42 146 42 120 50 104 60 98 76Z', '#f6c687') + at([[118, 56], [150, 48], [182, 56], [136, 72], [168, 72], [200, 74], [104, 80]], (x, y) => el(x, y, 5, 3, '#fff3d1'))]] },
    sundae: { name: 'Ice Cream Sundae', base: el(150, 206, 48, 8, '#00000014') + rc(142, 168, 16, 32, 4, '#bfe3f7') + el(150, 202, 42, 8, '#d6effb'), front: pa('M72 112H228Q220 172 150 174 80 172 72 112Z', '#cdebfa', 'opacity=".72"') + ln('M72 112H228', '#fff', 6) + ln('M96 126Q102 150 120 160', '#fff', 5, 'opacity=".8"'), parts: [
      ['Vanilla scoop', scoop(112, 100, '#fff1c9')], ['Strawberry scoop', scoop(188, 100, '#ff9ec4')], ['Mint scoop', scoop(150, 70, '#a5e6c6', at([[138, 66], [160, 60], [152, 80], [170, 76]], (x, y) => rc(x, y, 6, 5, 2, '#6b4028')))],
      ['Chocolate sauce', pa('M116 62C118 36 182 36 184 62 186 74 178 78 175 68 172 60 166 70 166 80 164 92 154 90 154 78 152 68 146 68 144 74 140 84 132 80 132 72 130 64 126 68 124 72 118 76 115 70 116 62Z', '#6b3a22') + el(138, 50, 10, 4, '#a86a45')],
      ['Sprinkles', sprinkles([[128, 54], [146, 44], [164, 50], [174, 62], [150, 60], [102, 84], [196, 84], [206, 96], [92, 98]])],
      ['Cherry', ci(150, 30, 12, '#e8274b') + ci(146, 26, 3.5, '#fff', 'opacity=".7"') + ln('M151 19Q156 6 170 5', '#4f8d3c', 3)]] },
    cupcake: { name: 'Giant Cupcake', base: plate() + pa('M92 126H208L192 186H108Z', '#ff8ac6') + at([[112, 0], [131, 0], [150, 0], [169, 0], [188, 0]], x => ln(`M${x} 130L${150 + (x - 150) * .8} 183`, '#ffc3e2', 5)), parts: [
      ['Cake', pa('M86 130C82 96 218 96 214 130Z', '#c98645') + at([[110, 120], [140, 112], [172, 114], [194, 122]], (x, y) => el(x, y, 5, 2.5, '#a96a30'))],
      ['Pink frosting', pa('M80 118Q80 94 106 94H194Q220 94 220 118 220 132 204 126 190 136 174 126 162 136 150 126 138 136 126 126 110 136 96 126 80 132 80 118Z', '#ff9fd0') + ln('M100 106H180', '#ffd0e8', 5)],
      ['Purple frosting', pa('M98 92Q98 72 120 72H180Q202 72 202 92 200 104 186 98 168 106 150 98 132 106 114 98 100 104 98 92Z', '#c4a2ff') + ln('M118 82H168', '#e4d4ff', 5)],
      ['Blue frosting', pa('M116 70Q116 52 136 50 148 46 152 30 176 46 184 66 186 80 168 76 150 82 132 76 116 80 116 70Z', '#8fd3ff') + ln('M134 62Q150 60 156 48', '#d3eeff', 4.5)],
      ['Sprinkles', sprinkles([[98, 112], [122, 106], [150, 112], [180, 108], [204, 114], [118, 88], [146, 86], [178, 90], [140, 66], [166, 64]])],
      ['Strawberry', berry(152, 26, 1.35)]] },
    pancakes: { name: 'Pancake Tower', base: plate(), parts: [
      ['First pancake', rc(68, 162, 164, 22, 11, '#c47a35') + el(150, 163, 81, 10, '#efb666')],
      ['Second pancake', rc(74, 140, 160, 22, 11, '#c47a35') + el(154, 141, 79, 10, '#efb666')],
      ['Third pancake', rc(66, 118, 160, 22, 11, '#c47a35') + el(146, 119, 79, 10, '#f4c27a')],
      ['Maple syrup', pa('M92 116C96 106 196 106 204 116 212 124 204 152 197 150 190 148 194 128 186 126 178 124 180 162 170 162 160 162 164 128 154 126 144 126 146 144 137 144 128 144 130 126 120 124 108 124 110 136 102 135 92 134 88 124 92 116Z', '#a4521a') + el(130, 115, 18, 3, '#d98a45')],
      ['Butter', `<g>${pa('M128 98L154 92 174 100 148 107Z', '#fff0a0')}${pa('M128 98L148 107V118L128 109Z', '#ffd94f')}${pa('M148 107L174 100V111L148 118Z', '#f6c631')}</g>`],
      ['Berries', berry(112, 98, 1) + berry(194, 100, 1) + ci(98, 112, 8, '#5562cf') + ci(180, 112, 8, '#5562cf') + ci(96, 110, 2, '#aab3ff') + ci(178, 110, 2, '#aab3ff')]] },
    cake: { name: 'Birthday Cake', base: el(150, 206, 60, 8, '#00000014') + pa('M134 186H166L174 204H126Z', '#d9ccff') + el(150, 186, 120, 13, '#efe8ff') + el(150, 183, 108, 9, '#fff'), parts: [
      ['Chocolate cake', rc(72, 138, 156, 46, 12, '#7d4a2c') + el(150, 142, 78, 9, '#95603f')],
      ['Cream', pa('M70 138Q70 126 84 126H216Q230 126 230 138 228 150 218 144 206 154 194 144 182 154 170 144 158 154 146 144 134 154 122 144 110 154 98 144 86 154 78 146 70 148 70 138Z', '#fff6e0')],
      ['Strawberry cake', rc(94, 86, 112, 44, 12, '#ff9ec4') + el(150, 90, 56, 8, '#ffbdd8')],
      ['Icing', pa('M92 88Q92 74 108 74H192Q208 74 208 88 208 108 200 106 194 104 194 96 184 94 184 110 176 114 170 108 172 96 160 94 160 106 152 108 146 104 148 96 136 94 136 112 128 116 122 108 124 96 112 94 112 104 104 108 92 106 92 88Z', '#8ee0c6')],
      ['Strawberries', at([[84, 128], [216, 128], [112, 70], [188, 70]], (x, y) => berry(x, y, .95))],
      ['Candles', at([[130, 0], [150, 0], [170, 0]], (x, y, i) => rc(x - 4, 44, 8, 30, 3, ['#ff5fae', '#ffd23f', '#4cb5ff'][i]) + pa(`M${x} 24Q${x + 10} 36 ${x} 43 ${x - 10} 36 ${x} 24Z`, '#ffab2e') + pa(`M${x} 32Q${x + 5} 38 ${x} 42 ${x - 5} 38 ${x} 32Z`, '#fff3a0'))]] },
    taco: { name: 'Super Taco', base: plate() + pa('M62 172C62 78 116 50 160 50S246 84 244 172Z', '#e2a63f'), front: pa('M54 180C54 100 100 78 144 78S236 104 234 180Q232 186 224 186H64Q56 186 54 180Z', '#ffc95c') + at([[92, 130], [126, 104], [160, 124], [194, 140], [112, 160], [150, 156], [204, 168]], (x, y) => el(x, y, 5, 3.5, '#e8a540')), parts: [
      ['Beans', at([[84, 106], [106, 84], [132, 70], [160, 66], [188, 76], [212, 96], [226, 120]], (x, y) => ci(x, y, 15, '#8a4b2b') + el(x - 3, y - 5, 5, 3, '#b2714b'))],
      ['Lettuce', at([[78, 98], [104, 72], [136, 58], [170, 56], [202, 72], [226, 100]], (x, y) => pa(`M${x - 18} ${y + 8}Q${x - 18} ${y - 6} ${x - 8} ${y - 6} ${x} ${y - 18} ${x + 8} ${y - 6} ${x + 18} ${y - 6} ${x + 18} ${y + 8}Z`, '#69c45a'))],
      ['Cheese', at([[90, 80], [112, 62], [138, 50], [160, 46], [184, 54], [208, 72], [124, 62], [172, 58]], (x, y, i) => rc(x - 12, y - 3, 24, 6, 3, '#ffd23f', `transform="rotate(${i * 53 % 160 - 70} ${x} ${y})"`))],
      ['Tomatoes', at([[98, 76], [126, 54], [156, 44], [190, 56], [216, 80]], (x, y) => rc(x - 7, y - 7, 14, 14, 4, '#ee4a3d') + ci(x - 2, y - 2, 2, '#ff9a8a'))],
      ['Avocado', at([[110, 62], [142, 44], [174, 46], [204, 66]], (x, y, i) => `<g transform="rotate(${-30 + i * 22} ${x} ${y})">${pa(`M${x - 15} ${y + 6}Q${x} ${y - 20} ${x + 15} ${y + 6} ${x} ${y - 4} ${x - 15} ${y + 6}Z`, '#b7dc6a', 'stroke="#5f9c3a" stroke-width="2.5"')}</g>`)],
      ['Sour cream', pa('M118 44Q130 24 148 30 160 16 174 30 194 30 194 46 186 58 174 50 164 62 152 52 138 60 130 52 116 56 118 44Z', '#fffdf6')]] },
    ramen: { name: 'Noodle Bowl', base: el(150, 206, 70, 8, '#00000014') + el(150, 108, 112, 34, '#d93f56') + el(150, 110, 102, 28, '#8e2436'), front: pa('M38 108A112 34 0 0 0 262 108Q256 176 190 196H110Q44 176 38 108Z', '#ee5468') + ln('M52 136Q100 164 150 164T248 136', '#ffd5dc', 5, 'stroke-dasharray="14 12"') + rc(112, 192, 76, 12, 5, '#d93f56'), parts: [
      ['Broth', el(150, 112, 100, 26, '#f0b054') + at([[90, 108], [200, 104], [170, 126]], (x, y) => el(x, y, 8, 3, '#ffd595'))],
      ['Noodles', at([[0, 0], [0, 7], [0, 14], [0, 21]], (x, y) => ln(`M${76 + y} ${104 + y}Q${100 + y} ${90 + y} 124 ${104 + y}T172 ${104 + y}T${224 - y} ${102 + y}`, y % 2 ? '#ffe9a8' : '#fbd877', 6))],
      ['Egg', el(104, 98, 23, 17, '#fff') + el(104, 98, 12, 9, '#ffb02e') + el(100, 95, 4, 2.5, '#ffe08a')],
      ['Carrot flowers', at([[152, 118], [176, 126], [128, 124]], (x, y) => at([[0, -6], [6, -1], [4, 5], [-4, 5], [-6, -1]], (a, b) => ci(x + a, y + b * .8, 4.6, '#ff8a3c')) + ci(x, y, 3, '#ffc08f'))],
      ['Pink fish cakes', at([[190, 96], [160, 88]], (x, y) => el(x, y, 18, 13, '#fff', 'stroke="#ffd5e8" stroke-width="3"') + ln(`M${x - 8} ${y}Q${x - 6} ${y - 8} ${x + 2} ${y - 6}T${x + 6} ${y + 2}T${x - 2} ${y + 3}`, '#ff5fae', 3))],
      ['Green onions', at([[126, 108], [142, 100], [212, 112], [84, 116], [174, 108], [148, 128]], (x, y) => el(x, y, 7, 4.5, '#4fb85c') + el(x, y, 3, 1.8, '#d9f5cf'))]] },
    donut: { name: 'Unicorn Donut', base: plate(), front: '', parts: [
      ['Donut', pa('M150 52A70 66 0 1 0 150 184 70 66 0 1 0 150 52ZM150 98A22 20 0 1 1 150 138 22 20 0 1 1 150 98Z', '#d9934a', 'fill-rule="evenodd"')],
      ['Pink icing', pa('M150 56C196 56 216 90 214 116 214 130 206 140 200 134 194 146 184 150 178 144 170 160 156 160 152 150 144 162 130 158 124 146 114 154 104 148 102 136 92 140 86 130 86 116 84 88 106 56 150 56ZM150 98A22 20 0 1 0 150 138 22 20 0 1 0 150 98Z', '#ff9fd0', 'fill-rule="evenodd"')],
      ['Sprinkles', sprinkles([[102, 92], [118, 76], [186, 80], [200, 102], [104, 118], [122, 134], [180, 132], [196, 122], [150, 148]])],
      ['Ears', pa('M96 70L92 34 124 54Z', '#fff5fb') + pa('M101 62L99 44 115 54Z', '#ff9fd0') + pa('M204 70L208 34 176 54Z', '#fff5fb') + pa('M199 62L201 44 185 54Z', '#ff9fd0')],
      ['Rainbow mane', at([[118, 56], [134, 48], [166, 48], [182, 56], [150, 54]], (x, y, i) => ci(x, y, 13, ['#a374ff', '#4cb5ff', '#5ed37a', '#ffd23f', '#ff5fae'][i]))],
      ['Golden horn', pa('M138 46L150 2 162 46Z', '#ffce3a') + ln('M141 36L158 30M144 25L156 20M147 14L153 11', '#e59d16', 3) + ln('M118 88Q124 94 130 88M170 88Q176 94 182 88', '#4a2391', 3.5)]] },
    chili: { name: 'Dragon Fire Chili', base: el(150, 206, 84, 8, '#00000014') + rc(26, 118, 40, 18, 9, '#4a3a78') + rc(234, 118, 40, 18, 9, '#4a3a78') + el(150, 104, 100, 28, '#5d4a94') + el(150, 106, 90, 22, '#2f2352'), front: pa('M50 106A100 28 0 0 0 250 106V168Q250 198 214 200H86Q50 198 50 168Z', '#7a64bd') + star(150, 168, 17, '#ffd23f') + ln('M66 136V166', '#a594dd', 7), parts: [
      ['Spicy chili', el(150, 108, 88, 20, '#c73b22') + el(116, 104, 16, 5, '#e86647')],
      ['Beans', at([[94, 106], [126, 114], [158, 102], [190, 112], [214, 104]], (x, y, i) => el(x, y, 10, 6, '#6e2a1c', `transform="rotate(${i * 40} ${x} ${y})"`))],
      ['Corn', at([[110, 98], [140, 104], [172, 116], [202, 98], [144, 120], [84, 112]], (x, y) => rc(x - 5, y - 4, 10, 8, 3, '#ffd23f'))],
      ['Cheese', at([[130, 96], [150, 100], [168, 94], [146, 92], [160, 104]], (x, y, i) => rc(x - 12, y - 2.5, 24, 5, 2.5, '#ffb52e', `transform="rotate(${i * 61 % 150 - 60} ${x} ${y})"`))],
      ['Dragon pepper', pa('M178 90C204 90 222 74 224 48 206 62 188 58 176 72 168 82 170 90 178 90Z', '#f02f2f') + ln('M178 74Q168 64 172 52', '#4fa044', 6) + ln('M190 78Q206 74 214 62', '#ff8f7d', 4)],
      ['Magic fire', at([[92, 80, 1], [124, 66, 1.3]], (x, y, i) => `<g transform="translate(${x} ${y}) scale(${1 + i * .35})">${pa('M0 16C-18 12-16-6-4-18-4-8 4-8 4-24 18-10 20 10 0 16Z', '#ff7a2e')}${pa('M0 14C-9 10-7 0 0-6 8 2 9 10 0 14Z', '#ffd94f')}</g>`)]] }
  };
  const SPARK = [[60, 60, 11], [240, 54, 13], [150, 14, 9], [36, 120, 8], [266, 122, 9], [88, 26, 7], [214, 22, 8]];
  function dish(id, n, o = {}) {
    const d = DISHES[id];
    const parts = d.parts.slice(0, n).map((p, i) => `<g class="${o.drop && i === n - 1 ? 'drop' : ''}">${p[1]}</g>`).join('');
    return svg(300, 220, d.base + parts + (d.front || '') + (o.gold ? `<g class="twinkle">${at(SPARK, (x, y, i) => star(x, y, SPARK[i][2], ['#ffc400', '#ff5fae', '#8e6bff'][i % 3]))}</g>` : ''), 'dish');
  }
  const ingredient = (id, i) => svg(300, 220, DISHES[id].parts[i][1]);

  // ---------- customers ----------
  const GUESTS = {
    bunny: { name: 'Clover the Bunny', c: '#fff', d: '#e8def7', b: '#8fd3ff' }, bear: { name: 'Biscuit the Bear', c: '#c98b54', d: '#a86c39', b: '#5ed37a' },
    cat: { name: 'Pumpkin the Cat', c: '#ffb25e', d: '#ea8b31', b: '#a374ff' }, croc: { name: 'Chomp the Croc', c: '#7fce6b', d: '#57aa47', b: '#ffd23f' },
    unicorn: { name: 'Starla the Unicorn', c: '#fff7fc', d: '#ffd1e8', b: '#ff9fd0' }, dragon: { name: 'Grumbly the Dragon', c: '#a583f0', d: '#7a55cf', b: '#ff8a3c' },
    panda: { name: 'Dumpling the Panda', c: '#fff', d: '#44395f', b: '#ff7d93' }, penguin: { name: 'Pebble the Penguin', c: '#42538f', d: '#2e3b6d', b: '#42538f' }
  };
  function guest(id, mood = 'wait') {
    const g = GUESTS[id], { c, d } = g; let back = '', front = '';
    if (id === 'bunny') back = at([[70, 0], [130, 0]], (x, y, i) => `<g transform="rotate(${i ? 10 : -10} ${x} 60)">${el(x, 36, 17, 40, c)}${el(x, 40, 8, 28, '#ffc3dd')}</g>`);
    if (id === 'bear' || id === 'panda') back = ci(52, 58, 21, d) + ci(148, 58, 21, d) + (id === 'bear' ? ci(52, 58, 11, '#f0c79c') + ci(148, 58, 11, '#f0c79c') : '');
    if (id === 'cat') { back = pa('M42 82L44 24 92 52Z', c) + pa('M158 82L156 24 108 52Z', c) + pa('M52 64L53 40 74 52Z', '#ffd9bd') + pa('M148 64L147 40 126 52Z', '#ffd9bd'); front = ln('M100 46V62M86 49L89 61M114 49L111 61', d, 5) + ln('M34 112L56 116M34 128L56 125M166 112L144 116M166 128L144 125', d, 2.5); }
    if (id === 'croc') { back = ci(72, 46, 20, c) + ci(128, 46, 20, c); front = at([[60, 80], [100, 62], [140, 80]], (x, y) => el(x, y, 6, 4, d)); }
    if (id === 'unicorn') { back = at([[42, 70], [34, 98], [40, 126], [52, 46], [160, 72], [166, 100]], (x, y, i) => ci(x, y, 21, ['#a374ff', '#4cb5ff', '#5ed37a', '#ff5fae', '#ffa24c', '#ffd23f'][i])) + pa('M132 64L154 24 158 76Z', c) + pa('M68 64L46 24 42 76Z', c) + pa('M141 58L151 38 153 64Z', '#ffb3d7'); front = pa('M89 50L100 2 111 50Z', '#ffce3a') + ln('M91 41L108 35M94 29L106 24M97 17L103 14', '#e59d16', 3) + ci(78, 50, 14, '#ff5fae') + ci(122, 50, 13, '#a374ff') + ci(100, 52, 12, '#4cb5ff'); }
    if (id === 'dragon') { back = pa('M52 64Q36 40 46 14 62 28 78 48Z', '#ffe6a6') + pa('M148 64Q164 40 154 14 138 28 122 48Z', '#ffe6a6') + pa('M34 92L10 82 24 108 12 124 38 124Z', d) + pa('M166 92L190 82 176 108 188 124 162 124Z', d); front = pa('M84 48L92 26 100 44 108 26 116 48Z', '#ff8ac6') + ln('M66 76L84 84M134 76L116 84', d, 5); }
    if (id === 'penguin') front = el(78, 104, 30, 34, '#fff') + el(122, 104, 30, 34, '#fff') + el(100, 124, 40, 30, '#fff');
    if (id === 'panda') front = el(74, 98, 18, 21, d, 'transform="rotate(20 74 98)"') + el(126, 98, 18, 21, d, 'transform="rotate(-20 126 98)"');
    const ink = '#33204f', hap = mood === 'happy', ew = id === 'panda' && hap ? '#fff' : ink;
    const eyes = hap ? ln('M64 100Q74 86 84 100M116 100Q126 86 136 100', ew, 5.5) : at([[74, 96], [126, 96]], (x, y) => ci(x, y, 10, id === 'panda' ? '#fff' : ink) + (id === 'panda' ? ci(x, y, 6.5, ink) : '') + ci(x + 3, y - 4, 3.6, '#fff') + ci(x - 3, y + 4, 1.6, '#fff'));
    let snout = el(100, 124, id === 'croc' ? 44 : 26, id === 'croc' ? 24 : 18, id === 'bear' ? '#f0c79c' : id === 'croc' ? '#a5e08f' : id === 'dragon' ? '#c9b0ff' : id === 'unicorn' ? '#ffe0f0' : '#ffffff', id === 'penguin' || id === 'panda' ? 'opacity="0"' : '');
    let nose = id === 'penguin' ? pa('M84 110Q100 100 116 110 100 128 84 110Z', '#ffa12e') : id === 'croc' || id === 'dragon' ? ci(90, 114, 3.6, d) + ci(110, 114, 3.6, d) : el(100, 114, 7, 5, id === 'bear' || id === 'panda' ? ink : '#ff7fa9');
    const my = id === 'penguin' ? 8 : 0;
    const mouth = hap ? pa(`M84 ${122 + my}H116Q114 ${146 + my} 100 ${146 + my} 86 ${146 + my} 84 ${122 + my}Z`, '#8c2743') + el(100, 140 + my, 9, 5, '#ff8fa8') : ln(`M88 ${124 + my}Q94 ${131 + my} 100 ${124 + my} 106 ${131 + my} 112 ${124 + my}`, ink, 3.6);
    const teeth = hap && (id === 'croc' || id === 'dragon') ? pa('M86 122L91 130 96 122ZM104 122L109 130 114 122Z', '#fff') : '';
    const cheeks = el(54, 118, 10, 7, '#ff8fb8', 'opacity=".55"') + el(146, 118, 10, 7, '#ff8fb8', 'opacity=".55"');
    const body = pa('M36 240Q34 160 100 160T164 240Z', g.b) + (id === 'penguin' ? el(100, 214, 38, 46, '#fff') : '') + pa('M70 166Q100 196 130 166L122 190 100 182 78 190Z', '#fff', 'opacity=".9"');
    return svg(200, 230, body + back + el(100, 100, 66, 60, c) + (id === 'penguin' || id === 'panda' ? front : '') + snout + (id === 'penguin' || id === 'panda' ? '' : front) + cheeks + eyes + mouth + teeth + nose, 'guest ' + mood);
  }

  // ---------- the chef ----------
  const SKIN = ['#ffe0c8', '#f7c9a0', '#dfa271', '#b5774a', '#7c4c2f'];
  const HAIR = ['#3a2620', '#7a4726', '#c9783a', '#f3ce6b', '#c1382e', '#ff7fc0', '#8e6bff'];
  const HAIRS = ['Long', 'Pigtails', 'Curly', 'Short', 'Bun'];
  const puff = (c, b, x = '') => ci(68, 36, 24, c) + ci(132, 36, 24, c) + ci(100, 24, 29, c) + rc(62, 34, 76, 34, 6, c) + x + rc(58, 56, 84, 17, 7, b);
  const HATS = {
    chef: ['Chef hat', 0, () => puff('#fff', '#f0eaff', ln('M84 36V52M100 32V52M116 36V52', '#e3daf8', 4))],
    pink: ['Bubblegum hat', 15, () => puff('#ffa5d3', '#ff5fae', ln('M84 36V52M100 32V52M116 36V52', '#ff85c1', 4))],
    berry: ['Strawberry hat', 25, () => puff('#ff4766', '#4fb85c', at([[70, 34], [90, 22], [112, 20], [132, 34], [100, 42], [80, 48], [120, 48]], (x, y) => el(x, y, 2.4, 3.6, '#ffe08a')))],
    cat: ['Kitty hat', 30, () => pa('M50 34L50-8 80 14Z', '#ffb25e') + pa('M150 34L150-8 120 14Z', '#ffb25e') + pa('M57 22L57 6 69 14Z', '#ffe0c8') + pa('M143 22L143 6 131 14Z', '#ffe0c8') + puff('#ffb25e', '#fff', ln('M82 38Q86 33 90 38M110 38Q114 33 118 38M96 46Q100 50 104 46', '#8a4a12', 3))],
    crown: ['Royal crown', 45, () => pa('M56 66L50 16 76 40 100 4 124 40 150 16 144 66Z', '#ffcf3f') + rc(56, 56, 88, 14, 5, '#f2ab1d') + ci(100, 63, 5, '#ff5fae') + ci(76, 63, 4, '#4cb5ff') + ci(124, 63, 4, '#4cb5ff') + ci(50, 15, 6, '#ff5fae') + ci(150, 15, 6, '#ff5fae') + ci(100, 4, 7, '#a374ff')],
    uni: ['Unicorn hat', 60, () => pa('M88 6L100-44 112 6Z', '#ffce3a') + ln('M91-5L109-11M94-18L106-23M97-30L103-33', '#e59d16', 3) + puff('#fff', '#ff9fd0', at([[70, 30], [85, 20], [100, 16], [115, 20], [130, 30]], (x, y, i) => ci(x, y, 11, ['#ff5fae', '#ffa24c', '#ffd23f', '#5ed37a', '#4cb5ff'][i])))],
    night: ['Starry night hat', 60, () => puff('#3b3480', '#ffd23f', star(72, 34, 7, '#ffe98a') + star(100, 20, 9, '#ffe98a') + star(128, 36, 6, '#ffe98a') + ci(88, 44, 2, '#fff') + ci(114, 42, 2, '#fff'))],
    dragon: ['Grumbly hat', 80, () => pa('M54 30Q36 8 44-14 62-4 76 18Z', '#ffe6a6') + pa('M146 30Q164 8 156-14 138-4 124 18Z', '#ffe6a6') + puff('#a583f0', '#7a55cf', ci(82, 36, 6, '#33204f') + ci(118, 36, 6, '#33204f') + ci(84, 34, 2, '#fff') + ci(120, 34, 2, '#fff') + ln('M92 48Q100 53 108 48', '#33204f', 3)) + pa('M84-2L92-22 100-6 108-22 116-2Z', '#ff8ac6')]
  };
  const APRONS = {
    pink: ['Pink apron', 0, '#ff8ac6', () => pa('M100 212C86 200 88 188 100 194 112 188 114 200 100 212Z', '#fff')],
    mint: ['Mint apron', 10, '#7fdcb9', () => at([[82, 190], [118, 190], [100, 204], [80, 222], [120, 222]], (x, y) => ci(x, y, 5, '#fff'))],
    sun: ['Sunshine apron', 15, '#ffd23f', () => star(100, 204, 14, '#fff')],
    berry: ['Berry apron', 25, '#fff0f6', () => berry(84, 196, .7) + berry(116, 196, .7) + berry(100, 216, .7)],
    rain: ['Rainbow apron', 40, '#8fd3ff', () => ['#ff5e7e', '#ffa24c', '#ffe14d', '#5ed37a', '#a374ff'].map((c, i) => ln(`M${74 + i * 5} 220A${26 - i * 5} ${26 - i * 5} 0 0 1 ${126 - i * 5} 220`, c, 5)).join('')],
    space: ['Space apron', 40, '#3b3480', () => star(84, 196, 7, '#ffe98a') + star(116, 216, 6, '#ffe98a') + ci(112, 194, 9, '#ff9fd0') + ln('M98 198Q112 200 126 190', '#ffe0f0', 3)]
  };
  function chef(o, mood = 'wait') {
    const sk = SKIN[o.skin], hr = HAIR[o.hair], st = o.style; let back = '', top = '';
    if (st === 0) back = pa('M46 92C40 44 160 44 154 92 160 140 168 170 152 182 130 176 70 176 48 182 32 170 40 140 46 92Z', hr);
    if (st === 1) back = el(36, 118, 18, 34, hr, 'transform="rotate(14 36 118)"') + el(164, 118, 18, 34, hr, 'transform="rotate(-14 164 118)"') + ci(46, 90, 8, '#ff5fae') + ci(154, 90, 8, '#ff5fae');
    if (st === 2) back = at([[50, 76], [40, 100], [44, 126], [58, 146], [150, 76], [160, 100], [156, 126], [142, 146]], (x, y) => ci(x, y, 21, hr));
    if (st === 4) back = el(100, 92, 60, 50, hr) + ci(154, 60, 22, hr);
    if (st === 3) back = el(100, 92, 58, 46, hr);
    top = pa('M48 100C46 58 154 58 152 100 142 84 124 78 104 78 84 90 62 86 48 100Z', hr);
    const ink = '#33204f', ap = APRONS[o.apron] || APRONS.pink, hap = mood === 'happy';
    const face = el(100, 108, 51, 47, sk) + el(50, 112, 8, 10, sk) + el(150, 112, 8, 10, sk) +
      (hap ? ln('M70 110Q79 98 88 110M112 110Q121 98 130 110', ink, 5) : at([[79, 109], [121, 109]], (x, y) => el(x, y, 7, 8.5, ink) + ci(x + 2.5, y - 3, 2.8, '#fff'))) +
      el(64, 124, 9, 6, '#ff7fa9', 'opacity=".5"') + el(136, 124, 9, 6, '#ff7fa9', 'opacity=".5"') +
      (hap ? pa('M85 124H115Q113 143 100 143T85 124Z', '#8c2743') + el(100, 138, 8, 4, '#ff8fa8') : ln('M87 126Q100 139 113 126', ink, 4));
    const body = pa('M38 250Q34 160 100 158T162 250Z', '#fff') + pa('M66 170Q100 184 134 170L144 250H56Z', ap[2]) + ap[3]();
    return svg(200, 290, `<g transform="translate(0 46)">${back}${body}${face}${top}${HATS[o.hat] ? HATS[o.hat][2]() : ''}</g>`, 'chef');
  }

  // ---------- pictures that show the math ----------
  const egg = (x, y, c = '#fff3df', e = '') => el(x, y, 6.6, 8.2, c, 'stroke="#d8b98c" stroke-width="1.2" ' + e) + el(x - 2, y - 3, 1.8, 2.4, '#fff');
  const cookie = (x, y, gone) => gone ? ci(x, y, 7, 'none', 'stroke="#d3a273" stroke-width="1.6" stroke-dasharray="3 2.6"') + ln(`M${x - 4} ${y - 4}L${x + 4} ${y + 4}M${x + 4} ${y - 4}L${x - 4} ${y + 4}`, '#ff5f7a', 2.2)
    : ci(x, y, 8, '#d9934a') + ci(x - 3, y - 2, 1.5, '#5f3119') + ci(x + 3, y - 3, 1.3, '#5f3119') + ci(x + 1, y + 3, 1.6, '#5f3119');
  function ten(kind, cells, cls = '') {           // a box with ten spaces
    const bg = kind === 'egg' ? '#b9a9d6' : '#c3cbe0', hole = kind === 'egg' ? '#9785bb' : '#e4e9f5';
    return svg(112, 52, rc(1, 1, 110, 50, 9, bg) + Array.from({ length: 10 }, (_, i) => {
      const x = 14 + (i % 5) * 21, y = 14 + (i > 4 ? 24 : 0), k = cells[i] || 0;
      return ci(x, y, 8.6, hole) + (kind === 'egg' ? (k === 1 ? egg(x, y) : k === 2 ? egg(x, y, '#ff9fd0') : k === 3 ? ci(x, y, 8, 'none', 'stroke="#ffe14d" stroke-width="2.5" stroke-dasharray="4 3"') : '') : k === 1 ? cookie(x, y) : k === 4 ? cookie(x, y, 1) : '');
    }).join(''), 'ten ' + cls);
  }
  const fill = (n, v = 1) => Array(n).fill(v);
  const one = (kind, k) => svg(22, 22, kind === 'egg' ? egg(11, 11, k === 2 ? '#ff9fd0' : undefined) : cookie(11, 11, k === 4), 'one');
  const boxes = (kind, n, cls) => Array.from({ length: n }, () => ten(kind, fill(10), 'sm ' + (cls || ''))).join('');
  const crate = n => `<span class="crate">${n}</span>`;

  const VIS = {
    place({ n, w, hi }) {
      const heads = ['10,000s', '1,000s', '100s', '10s', '1s'].slice(5 - w);
      return `<table class="place"><tr>${heads.map((h, i) => `<th class="${i === hi ? 'hi' : ''}">${h}</th>`).join('')}</tr>${n.map(x => `<tr>${String(x).padStart(w, ' ').split('').map((c, i) => `<td class="${i === hi ? 'hi' : ''}">${c === ' ' ? '·' : c}</td>`).join('')}</tr>`).join('')}</table>`;
    },
    eggs({ a, b, need, moved, hide }) {
      const h = Math.floor(a / 100), t = Math.floor(a % 100 / 10), u = a % 10, bt = Math.floor(b / 10), bu = b % 10;
      const last = moved ? [...fill(u), ...fill(need, 2)] : [...fill(u), ...fill(need, 3)];
      const A = (h ? crate(h * 100) : '') + boxes('egg', t) + ten('egg', last, 'pop');
      const left = moved ? bu - need : bu;
      const B = boxes('egg', bt) + Array.from({ length: left }, (_, i) => one('egg', !moved && i < need ? 2 : 1)).join('');
      return `<div class="groups"><div class="grp"><div class="stuff">${A}</div><b>${moved ? a + need : a}</b></div><span class="op">+</span><div class="grp"><div class="stuff">${B}</div><b>${hide ? '?' : moved ? b - need : b}</b></div></div>`;
    },
    cookies({ small, gone, a, trays, ones, from, b }) {
      if (small != null) return `<div class="groups"><div class="grp"><div class="stuff">${ten('cookie', [...fill(small - gone), ...fill(gone, 4)], 'pop')}</div></div></div>`;
      const t = Math.floor(a / 10), u = a % 10;
      let s = '';
      for (let i = 0; i < t; i++) s += i >= t - trays ? ten('cookie', fill(10, 4), 'sm off') : i === t - trays - 1 && from ? ten('cookie', [...fill(10 - from), ...fill(from, 4)], 'sm') : ten('cookie', fill(10), 'sm');
      for (let i = 0; i < u; i++) s += one('cookie', i >= u - ones ? 4 : 1);
      const bites = b ? `<div class="need"><span>Take away ${b}:</span>${Array.from({ length: b }, (_, i) => `<i class="${i < u ? 'got' : ''}">${i < u ? '✓' : ''}</i>`).join('')}</div>` : '';
      return `<div class="groups"><div class="grp"><div class="stuff">${s}</div></div></div>${bites}`;
    },
    sacks({ u, x, y, op, e, hint }) {
      const sack = off => svg(64, 62, pa('M14 16Q4 60 14 60H50Q60 60 50 16Z', off ? '#eee7f8' : '#f3dfb8') + pa('M16 4H48L44 16H20Z', off ? '#eee7f8' : '#f3dfb8') + rc(14, 13, 36, 6, 3, off ? '#d9cdee' : '#ff8ac6') + `<text x="32" y="44" text-anchor="middle" font-size="${u === 1000 ? 15 : 18}" font-weight="700" fill="${off ? '#b7a6d8' : '#6b4320'}">${F(u)}</text>` + (off ? ln('M12 24L52 56M52 24L12 56', '#ff5f7a', 4) : ''), 'sack');
      const F = n => n >= 1000 ? n.toLocaleString('en-US') : n;
      const ex = e ? `<span class="crate">${F(e)}</span>` : '';
      if (op === '−') return `<div class="groups"><div class="grp"><div class="stuff">${Array.from({ length: x }, (_, i) => sack(hint && i >= x - y)).join('')}</div></div></div>`;
      return `<div class="groups"><div class="grp"><div class="stuff">${fill(x).map(() => sack()).join('')}${ex}</div></div><span class="op">+</span><div class="grp"><div class="stuff">${fill(y).map(() => sack()).join('')}</div></div></div>`;
    },
    bowls({ n, o, i, j }) {
      return `<div class="bowls">${n.map((x, k) => (k ? `<span class="op">${o[k - 1]}</span>` : '') + `<span class="bowl ${n.length > 2 && k !== i && k !== j ? 'dim' : ''}">${svg(80, 64, (x <= 10 ? Array.from({ length: x }, (_, q) => { const r = q < 4 ? 0 : q < 7 ? 1 : q < 9 ? 2 : 3, c = q - [0, 4, 7, 9][r]; return ci(40 + (c - [1.5, 1, .5, 0][r]) * 13, 30 - r * 9, 5.6, ['#ff8a3c', '#5ed37a', '#ff5f7a', '#ffd23f'][k % 4], 'stroke="#fff" stroke-width="1.5"'); }).join('') : el(40, 30, 30, 10, ['#ff8a3c', '#5ed37a', '#ff5f7a', '#ffd23f'][k % 4])) + pa('M4 32H76Q72 62 40 62T4 32Z', '#7a64bd') + `<text x="40" y="53" text-anchor="middle" font-size="19" font-weight="700" fill="#fff">${x}</text>`)}</span>`).join('')}</div>`;
    },
    tin({ a, b, split }) {
      const c = 22, w = b * c + 10, gap = split ? 10 : 0, h = a * c + 10 + gap;
      let s = split ? rc(1, 1, w - 2, split * c + 8, 8, '#b7c0da') + rc(1, split * c + 11, w - 2, (a - split) * c + 8, 8, '#f0c64a') : rc(1, 1, w - 2, h - 2, 8, '#b7c0da');
      for (let r = 0; r < a; r++) { const dy = split && r >= split ? gap : 0; for (let k = 0; k < b; k++) { const x = 5 + c / 2 + k * c, y = 5 + c / 2 + r * c + dy; s += ci(x, y, 9.4, '#8d97b8') + ci(x, y, 8, r % 2 ? '#ffb3d7' : '#c9a6ff') + ci(x, y - 2, 2.4, '#e8274b'); }
        s += `<text x="${w + 6}" y="${5 + c * r + 16 + dy}" font-size="14" font-weight="700" fill="#4a2391">${r === a - 1 ? '?' : (r + 1) * b}</text>`; }
      return `<div class="tinwrap"><div class="tinlab">${a} row${a > 1 ? 's' : ''} of ${b}</div>${svg(w + 34, h, s, 'tin', `style="aspect-ratio:${w + 34}/${h};max-width:${(w + 34) * 1.5}px"`)}</div>`;
    }
  };
  const vis = v => v ? VIS[v.t](v) : '';

  // ---------- little icons ----------
  const pepper = on => svg(24, 24, pa('M15 8C20 9 21 15 17 19 13 23 6 22 3 21 9 20 9 15 10 11 11 8 13 7.5 15 8Z', on ? '#f0392f' : '#ddd0f2') + ln('M15 8Q15 4 19 3', on ? '#45a04b' : '#ddd0f2', 2.6), 'pep');
  const heat = n => `<span class="heat">${Array.from({ length: 6 }, (_, i) => pepper(i <= n)).join('')}</span>`;
  const coin = svg(24, 24, ci(12, 12, 11, '#f2ab1d') + ci(12, 12, 8.6, '#ffd23f') + star(12, 12.4, 5, '#fff6cf'), 'ic');
  const starIcon = on => svg(40, 40, star(20, 21, 15, on ? '#ffc928' : '#ddd0f2'), 'ic star');
  const sound = on => svg(24, 24, pa('M4 9H8L13 4V20L8 15H4Z', 'currentColor') + (on ? ln('M16 9Q18.5 12 16 15M19 6.5Q23 12 19 17.5', 'currentColor', 2) : ln('M16 9L21 15M21 9L16 15', 'currentColor', 2)), 'ic');
  const ICONS = {
    cmp: () => svg(120, 80, rc(56, 18, 8, 50, 3, '#8e6bff') + rc(38, 66, 44, 8, 4, '#8e6bff') + ln('M22 30L98 16', '#8e6bff', 6) + ln('M22 30L10 50M22 30L34 50M98 16L86 36M98 16L110 36', '#c4a2ff', 3) + pa('M4 50H40Q36 64 22 64T4 50Z', '#ffd23f') + pa('M80 36H116Q112 50 98 50T80 36Z', '#ffd23f') + berry(22, 38, .95) + berry(98, 26, .6)),
    ten: () => svg(120, 80, rc(6, 22, 108, 50, 12, '#b9a9d6') + at([[22, 36], [41, 36], [60, 36], [79, 36], [98, 36], [22, 58], [41, 58], [60, 58], [79, 58]], (x, y) => egg(x, y)) + ci(98, 58, 8, '#9785bb') + egg(102, 12, '#ff9fd0')),
    sub: () => svg(120, 80, rc(6, 14, 108, 58, 10, '#c3cbe0') + rc(12, 20, 96, 46, 7, '#e4e9f5') + at([[30, 33], [52, 33], [74, 33], [30, 54], [52, 54]], (x, y) => cookie(x, y)) + cookie(74, 54, 1) + cookie(96, 33, 1) + cookie(96, 54, 1)),
    zero: () => svg(120, 80, at([[4, 0], [60, 0]], x => `<g transform="translate(${x} 10)">${pa('M10 16Q0 66 10 66H46Q56 66 46 16Z', '#f3dfb8')}${pa('M12 2H44L40 16H16Z', '#f3dfb8')}${rc(10, 13, 36, 7, 3, '#ff8ac6')}<text x="28" y="47" text-anchor="middle" font-size="18" font-weight="700" fill="#6b4320">100</text></g>`)),
    multi: () => svg(120, 80, el(60, 30, 42, 11, '#ff8a3c') + at([[44, 28], [62, 25], [78, 30]], (x, y, i) => ci(x, y, 6, ['#5ed37a', '#ffd23f', '#ff5f7a'][i])) + pa('M16 30A44 12 0 0 0 104 30V58Q102 74 86 74H34Q18 74 16 58Z', '#7a64bd') + rc(4, 36, 16, 9, 4, '#5d4a94') + rc(100, 36, 16, 9, 4, '#5d4a94') + ln('M48 14Q42 8 48 2M66 14Q60 8 66 2', '#d9c8ff', 4)),
    times: () => svg(120, 80, rc(8, 8, 104, 66, 10, '#b7c0da') + at([0, 1, 2, 3, 4, 5, 6, 7].map(i => [26 + i % 4 * 23, 26 + (i > 3 ? 30 : 0)]), (x, y, i) => ci(x, y, 11, '#8d97b8') + ci(x, y, 9.5, i % 2 ? '#ffb3d7' : '#c9a6ff') + ci(x, y - 2, 3, '#e8274b'))),
    mix: () => svg(120, 80, pa('M22 66A38 40 0 0 1 98 66Z', '#ffd23f') + ln('M36 54Q40 40 54 36', '#fff3b0', 5) + rc(12, 65, 96, 9, 4, '#f2ab1d') + ci(60, 22, 6, '#f2ab1d') + star(16, 24, 8, '#ff5fae') + star(104, 22, 10, '#a374ff'))
  };
  return { svg, dish, ingredient, DISHES, guest, GUESTS, chef, SKIN, HAIR, HAIRS, HATS, APRONS, vis, heat, coin, starIcon, sound, ICONS };
})();
