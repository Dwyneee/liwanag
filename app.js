// ===== Settings: shapes and colors =====
const $ = id => document.getElementById(id), KEY = 'liwanag';

const O = {
    shape: ['sky', 'drum', 'round', 'heart', 'tulip', 'diamond', 'oval', 'bell', 'hexagon', 'square', 'paper', 'garlic'],
    color: ['orange', 'rose', 'red', 'blue', 'violet', 'teal', 'green', 'gold', 'pink'],
    candle: ['orange', 'gold', 'pink'],
    pattern: ['plain', 'stars', 'flowers', 'hearts', 'moons', 'sparkles', 'snow', 'notes', 'suns'],
    tassel: ['none', 'fringe', 'long', 'both']
};

const C = {
    orange: '#f58a2e',
    rose: '#e8809c',
    red: '#d9362b',
    blue: '#4f86d9',
    violet: '#8a6bd1',
    teal: '#2a9d9a',
    green: '#5a9e4b',
    gold: '#d9a52b',
    pink: '#e35d9d'
}, F = { orange: '#ff8a1f', gold: '#ffd23f', pink: '#ff6f91' };

const rnd = a => a[Math.random() * a.length | 0], random = () => Object.fromEntries(Object.entries(O).map(([k, v]) => [k, rnd(v)]));

// ===== Draw a lantern =====
let artCount = 0;
function art(d) {
    const hex = (v, m, x) => /^#[0-9a-f]{6}$/i.test(v) ? v : m[v] || x, c = hex(d.color, C, C.orange), f = hex(d.candle, F, F.orange), tc = hex(d.tc, {}, '#c9362b');
    const body = {
        sky: 'M50 6C76 6 90 18 89 36C88 58 78 80 72 100H28C22 80 12 58 11 36C10 18 24 6 50 6Z',
        drum: 'M30 14H70C90 26 90 86 70 98H30C10 86 10 26 30 14Z',
        round: 'M50 14C78 14 90 34 90 56S78 98 50 98S10 78 10 56S22 14 50 14Z',
        heart: 'M50 99C20 82 6 62 10 38C14 10 42 8 50 30C58 8 86 10 90 38C94 62 80 82 50 99Z',
        tulip: 'M18 14L34 30L50 10L66 30L82 14C94 60 78 99 50 99S6 60 18 14Z',
        diamond: 'M50 6L90 52L68 100H32L10 52Z',
        oval: 'M50 8C72 8 84 30 84 55S72 100 50 100S16 80 16 55S28 8 50 8Z',
        bell: 'M50 8C72 8 76 35 78 65L92 100H8L22 65C24 35 28 8 50 8Z',
        hexagon: 'M50 8L86 30V78L68 100H32L14 78V30Z',
        square: 'M28 14H72Q86 14 86 28V86Q86 100 72 100H28Q14 100 14 86V28Q14 14 28 14Z',
        paper: 'M34 14H66C84 20 95 37 95 57S84 94 66 100H34C16 94 5 77 5 57S16 20 34 14Z',
        garlic: 'M38 14H62C62 23 93 26 93 47C93 67 69 86 63 100H37C31 86 7 67 7 47C7 26 38 23 38 14Z'
    }[d.shape] || '';
    const mark = { stars: '✦', flowers: '✿', hearts: '♥', moons: '☾', sparkles: '❉', snow: '❄\uFE0E', notes: '♫', suns: '☼' }[d.pattern];
    const id = 'lan' + artCount++, hung = d.shape == 'paper' || d.shape == 'garlic', flying = d.shape == 'sky';
    // ribs of the paper or silk
    const across = d.shape == 'paper' ? [24, 33, 42, 51, 60, 69, 78, 87] : flying ? [28, 76] : [36, 58, 80];
    const ribs = across.map(y => `M0 ${y}Q50 ${y + 7} 100 ${y}`).join('')
        + 'M50 0V104M50 8C24 30 24 76 40 102M50 8C76 30 76 76 60 102M50 8C4 30 4 76 30 102M50 8C96 30 96 76 70 102';
    // tassels: a silk fringe, a knotted tail, or both
    const thread = (x, y, x2, y2) => `M${x} ${y}L${x2} ${y2}`;
    const fringe = `<path stroke="${tc}" stroke-width="1.3" stroke-linecap="round" d="${Array.from({ length: 17 }, (_, i) => thread(34 + i * 2, 106, 32 + i * 2.25, 121 + i % 3)).join('')}"/><rect x="33" y="104" width="34" height="4" rx="1.5" fill="${tc}" stroke="#ffd98a" stroke-width=".8"/>`;
    const tail = (y, len) => `<path stroke="#e8b64c" stroke-width="1.2" d="M50 104V${y}"/><circle cx="50" cy="${y}" r="3.2" fill="#e8b64c"/><path fill="${tc}" d="M47.5 ${y + 2}H52.5L55 ${y + len}H45Z"/><path stroke="#fff4dc" stroke-width=".5" opacity=".5" d="M49 ${y + 4}L48 ${y + len - 1}M51 ${y + 4}L52 ${y + len - 1}"/>`;
    const hang = { fringe, long: tail(110, 21), tassel: tail(110, 19), both: fringe + tail(123, 13) }[d.tassel];
    const cap = (x, y, w) => `<rect x="${x}" y="${y}" width="${w}" height="6" rx="2" fill="#c8922f" stroke="#ffe7a8" stroke-width=".8"/>`;
    return `<svg viewBox="0 0 100 130" aria-hidden="true"><circle cx="50" cy="62" r="60" fill="${f}" opacity=".16"/>
<defs><clipPath id="${id}c"><path d="${body}"/></clipPath>
<radialGradient id="${id}l" cx=".5" cy="${flying ? .72 : .5}" r=".55"><stop offset="0" stop-color="#fffbe0" stop-opacity=".95"/><stop offset=".4" stop-color="${f}" stop-opacity=".75"/><stop offset="1" stop-color="${f}" stop-opacity="0"/></radialGradient>
<linearGradient id="${id}s"><stop offset="0" stop-color="#2a0800" stop-opacity=".5"/><stop offset=".3" stop-color="#2a0800" stop-opacity="0"/><stop offset=".7" stop-color="#2a0800" stop-opacity="0"/><stop offset="1" stop-color="#2a0800" stop-opacity=".5"/></linearGradient></defs>
${hung ? '<path stroke="#e8b64c" stroke-width="1.5" d="M50 0V12"/>' : ''}<path d="${body}" fill="${c}"/>
<g clip-path="url(#${id}c)"><rect width="100" height="108" fill="url(#${id}l)"/><path d="${ribs}" fill="none" stroke="#5a1c00" stroke-opacity=".28"/><rect width="100" height="108" fill="url(#${id}s)"/></g>
<path d="${body}" fill="none" stroke="#ffe7a8" stroke-opacity=".5"/>
${mark ? `<g fill="#fff4dc" font-size="14" text-anchor="middle"><text x="30" y="45">${mark}</text><text x="68" y="62">${mark}</text><text x="38" y="80">${mark}</text></g>` : ''}
${hung ? cap(33, 10, 34) : ''}${hang ? `<g class="tas">${hang}</g>` : ''}${cap(30, 98, 40)}
<g transform="translate(50 ${flying ? 72 : 46})"><circle class="halo" cy="15" r="18" fill="${f}" opacity=".3"/>${hung ? '' : `<g class="flame"><path d="M0-3C2 6 10 11 8 18C6 26-6 26-8 18C-10 11-2 7 0-3Z" fill="${f}"/><path class="core" d="M0 6C1 12 5 14 4 19C3 23-3 23-4 19C-5 14-1 12 0 6Z" fill="#fff6c4"/></g>`}</g></svg>`;
}

// ===== Sample lanterns and saving =====
let list = [];

try {
    list = JSON.parse(localStorage.getItem(KEY)) || [];
}
catch (e) {
}

'Marco,Jessa,Mom,Paolo,Bea,Kuya Jun,Aira,Dad,Liza,Nico,Trisha,Mark'.split(',').forEach(n => {
    if (list.length < 12 && !list.some(m => m.n === n))
        list.push({ n, a: 'A sample memory.', b: 'A sample message.', c: 'A sample resolution.' });
});

list.forEach(m => {
    m.d = m.d || random();
    m.seen = false;
});

list.sort(() => Math.random() - .5);

const save = () => {
    try {
        localStorage.setItem(KEY, JSON.stringify(list));
        return true;
    }
    catch (e) {
        return false;
    }
};

let target = Date.parse('2027-01-01T00:00:00+08:00'), open = false, cur, done = false;

// ===== Show the sky and open letters =====
function draw() {
    const seen = list.filter(m => m.seen).length;
    $('total').textContent = open ? `${seen} of ${list.length} opened` : `${list.length} lights in your sky`;
    const days = Math.max(0, Math.ceil((Date.parse('2027-01-01T00:00:00+08:00') - Date.now()) / 864e5));
    $('when').textContent = open ? 'They’re open now.' : `${days} ${days == 1 ? 'sleep' : 'sleeps'} until they open.`;
    $('sky').replaceChildren(...list.map(m => {
        const b = document.createElement('button');
        b.className = 'l';
        b.innerHTML = art(m.d);
        const s = document.createElement('span');
        s.textContent = m.seen ? m.n : '';
        b.append(s);
        b.setAttribute('aria-label', m.seen ? 'Lantern from ' + m.n : 'Unopened lantern');
        m.p = m.p || [
            Math.random() - .5, Math.random() - .5, .72 + Math.random() * .35, -Math.random() * 6, 4 + Math.random() * 3
        ];
        b.style.translate = `${m.p[0] * (innerWidth <= 600 ? 22 : 56)}px ${m.p[1] * 70}px`;
        b.style.scale = m.p[2];
        b.style.animationDelay = m.p[3] + 's';
        b.style.animationDuration = m.p[4] + 's';
        b.onclick = () => show(m);
        return b;
    }));
}

function show(m) {
    if (!open) {
        $('note').textContent = 'This one is a surprise. It opens at midnight.';
        return;
    }
    cur = m;
    m.seen = true;
    draw();
    const el = $('art'), L = $('letter');
    el.innerHTML = art(m.d);
    el.className = 'big opening';
    $('read').className = '';
    L.hidden = true;
    const parts = [
        ['h2', 'From ' + m.n],
        ['h3', 'A 2026 moment I’ll always keep'], ['div', m.a],
        ['h3', 'Message'], ['div', m.b],
        ['h3', 'New Year resolution'], ['div', m.c]
    ];
    L.replaceChildren(...parts.map(([t, x]) => {
        const e = document.createElement(t);
        e.textContent = x;
        if (t == 'div')
            e.className = 'txt';
        return e;
    }));
    const tune = m.song || (m.n == 'Marco' ? SONGS[0] : null);
    if (tune)
        L.append(card(tune));
    $('read').showModal();
    clearTimeout(show.t);
    show.t = setTimeout(reveal, 1600);
}

const reveal = () => {
    clearTimeout(show.t);
    $('letter').hidden = false;
    $('art').className = 'big';
};

$('art').onclick = reveal;

function nextOne() {
    const left = list.filter(m => !m.seen);
    if (!open)
        $('note').textContent = 'Lanterns open at midnight.';
    else if (left.length)
        show(rnd(left));
    else {
        $('read').close();
        $('note').textContent = 'You’ve read them all.';
        fireworks();
    }
}

$('next').onclick = $('more').onclick = nextOne;

$('shut').onclick = () => {
    $('read').className = 'closing';
    setTimeout(() => {
        $('read').close();
        if (!done && list.every(m => m.seen)) {
            done = true;
            $('note').textContent = 'You’ve read them all.';
            fireworks();
        }
    }, 600);
};

$('see').onclick = () => {
    const s = list.filter(m => m.seen);
    $('names').replaceChildren(...(s.length ? s.map(m => {
        const b = document.createElement('button');
        b.textContent = m.n;
        b.onclick = () => {
            $('all').close();
            show(m);
        };
        return b;
    }) : ['No letters opened yet.']));
    $('all').showModal();
};

$('back').onclick = () => $('all').close();
let pick = { shape: 'sky', color: 'orange', candle: 'orange', pattern: 'plain', tassel: 'none' };
const NAMES = 'Black:000000,Jet:343434,Davy’s gray:555555,Dim gray:696969,Gray:808080,Dark gray:a9a9a9,Silver:c0c0c0,Light gray:d3d3d3,White smoke:f5f5f5,White:ffffff,Charcoal:36454f,Slate gray:708090,Dark slate gray:2f4f4f,Taupe:483c32,Maroon:800000,Burgundy:800020,Dark red:8b0000,Firebrick:b22222,Crimson:dc143c,Red:ff0000,Tomato:ff6347,Coral:ff7f50,Salmon:fa8072,Orange red:ff4500,Dark orange:ff8c00,Orange:ffa500,Peach:ffe5b4,Chocolate:d2691e,Saddle brown:8b4513,Sienna:a0522d,Peru:cd853f,Tan:d2b48c,Beige:f5f5dc,Ivory:fffff0,Khaki:f0e68c,Dark khaki:bdb76b,Goldenrod:daa520,Gold:ffd700,Yellow:ffff00,Olive:808000,Dark olive green:556b2f,Olive drab:6b8e23,Sage:bcb88a,Lime:00ff00,Lime green:32cd32,Forest green:228b22,Green:008000,Dark green:006400,Sea green:2e8b57,Mint:3eb489,Pale green:98fb98,Teal:008080,Dark cyan:008b8b,Turquoise:40e0d0,Cyan:00ffff,Sky blue:87ceeb,Steel blue:4682b4,Dodger blue:1e90ff,Royal blue:4169e1,Blue:0000ff,Medium blue:0000cd,Navy:000080,Midnight blue:191970,Indigo:4b0082,Dark slate blue:483d8b,Slate blue:6a5acd,Periwinkle:ccccff,Lavender:e6e6fa,Blue violet:8a2be2,Purple:800080,Dark magenta:8b008b,Orchid:da70d6,Plum:dda0dd,Violet:ee82ee,Mauve:e0b0ff,Thistle:d8bfd8,Magenta:ff00ff,Medium violet red:c71585,Deep pink:ff1493,Hot pink:ff69b4,Pink:ffc0cb,Pale violet red:db7093,Rosy brown:bc8f8f'.split(',').map(s => s.split(':'));
const rgb = h => [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16));

// an official name for an exact code, otherwise a plain description of this very color
const describe = hex => {
    const [r, g, b] = rgb(hex).map(n => n / 255);
    const max = Math.max(r, g, b), d = max - Math.min(r, g, b), l = max - d / 2;
    const s = d ? d / (1 - Math.abs(2 * l - 1)) : 0;
    const h = !d ? 0 : 60 * (max === r ? ((g - b) / d + 6) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4);
    if (l < .07) return 'Black';
    if (l > .96) return 'White';
    if (s < .12) return l < .3 ? 'Dark gray' : l > .7 ? 'Light gray' : 'Gray';
    const brown = h >= 12 && h < 45 && l < .45;
    const hue = brown ? 'brown' : [[12, 'red'], [40, 'orange'], [50, 'golden yellow'], [65, 'yellow'], [90, 'yellow-green'],
        [155, 'green'], [175, 'teal'], [195, 'cyan'], [215, 'sky blue'], [245, 'blue'], [265, 'indigo'],
        [290, 'violet'], [320, 'magenta'], [345, 'pink'], [361, 'red']].find(x => h < x[0])[1];
    const tone = l < .2 ? 'very dark ' : l < (brown ? .25 : .38) ? 'dark ' : l > .84 ? 'pale ' : l > .65 ? 'light '
        : s < .45 ? 'muted ' : s > .8 ? 'vivid ' : '';
    const name = tone + hue;
    return name[0].toUpperCase() + name.slice(1);
};
const colorName = v => {
    const hex = v.slice(1).toLowerCase();
    return (NAMES.find(x => x[1] === hex)?.[0] || describe(hex)) + ' (' + v.toUpperCase() + ')';
};

const SONGS = [
    ['Circles', 'Post Malone'],
    ['Perfect', 'Ed Sheeran'],
    ['Yellow', 'Coldplay'],
    ['Tadhana', 'Up Dharma Down'],
    ['Enchanted', 'Taylor Swift'],
    ['Golden Hour', 'JVKE'],
    ['Photograph', 'Ed Sheeran'],
    ['Count on Me', 'Bruno Mars'],
    ['Kaleidoscope', 'Bread & Butter'],
    ['A Thousand Years', 'Christina Perri']
];

let song = null;

function card(s, remove) {
    const w = document.createElement('div'), art = document.createElement('span'), t = document.createElement('span'), b = document.createElement('button');
    w.style.cssText = 'display:flex;align-items:center;gap:10px;background:#26215c;color:#fff4dc;border-radius:14px;padding:8px;margin:10px 0;text-align:left';
    art.textContent = '♪';
    art.style.cssText = 'width:48px;height:48px;flex:none;border-radius:8px;background:#f59a7a;display:grid;place-items:center;font-size:24px';
    const h = document.createElement('b'), a = document.createElement('div');
    h.textContent = s[0];
    a.textContent = s[1];
    t.style.flex = '1';
    t.append(h, a);
    b.textContent = remove ? 'Remove' : '▶';
    b.setAttribute('aria-label', remove ? 'Remove song' : 'Play ' + s[0]);
    b.onclick = remove || (() => {
        a.textContent = a.textContent == s[1] ? 'Sound comes in the real version' : s[1];
    });
    w.append(art, t, b);
    return w;
}

function setSong(s) {
    song = s;
    $('q').value = '';
    $('hits').replaceChildren();
    $('chosen').replaceChildren(...(s ? [card(s, () => setSong(null))] : []));
}

$('q').oninput = () => {
    const q = $('q').value.trim().toLowerCase();
    $('hits').replaceChildren(...(q ? SONGS.filter(s => s.join(' ').toLowerCase().includes(q)).map(s => {
        const b = document.createElement('button');
        b.textContent = s.join(', ');
        b.onclick = () => setSong(s);
        return b;
    }) : []));
};

// ===== Decorate a lantern =====
function options() {
    $('prev').innerHTML = art(pick);
    $('opts').replaceChildren(...Object.entries(O).map(([k, v]) => {
        const f = document.createElement('fieldset');
        f.setAttribute('aria-label', k);
        f.append(k[0].toUpperCase() + k.slice(1) + ': ');
        v.forEach(x => {
            const b = document.createElement('button');
            b.textContent = x;
            b.setAttribute('aria-pressed', pick[k] == x);
            b.onclick = () => {
                pick[k] = x;
                options();
            };
            f.append(b);
        });
        const key = k == 'tassel' ? (pick.tassel == 'tassel' ? 'tc' : '') : (k == 'color' || k == 'candle' ? k : '');
        if (key) {
            const w = document.createElement('label'), i = document.createElement('input');
            w.style.cssText = 'display:inline-flex;align-items:center;gap:6px;margin:4px';
            i.type = 'color';
            i.style.cssText = 'width:44px;height:36px;padding:2px;margin:0';
            i.value = /^#/.test(pick[key]) ? pick[key] : ((key == 'color' ? C : key == 'candle' ? F : {})[pick[key]] || '#c9362b');
            const name = document.createElement('b'), say = () => name.textContent = /^#/.test(pick[key]) ? colorName(pick[key]) : '';
            say();
            i.oninput = () => {
                pick[key] = i.value;
                say();
                $('prev').innerHTML = art(pick);
            };
            i.onchange = options;
            w.append(key == 'tc' ? 'Pick tassel color' : 'Pick any color', i, name);
            f.append(w);
        }
        return f;
    }));
}

const step = n => {
    $('s1').hidden = n != 1;
    $('s2').hidden = n != 2;
};

$('add').onclick = () => {
    if (!document.body.classList.contains('friend'))
        return role(true);
    step(1);
    options();
    $('make').showModal();
};

const role = friend => {
    document.body.classList.toggle('friend', friend);
    $('hello').hidden = !friend;
    $('hello').textContent = 'Send ' + (owner || 'your friend') + ' a lantern';
    $('add').textContent = friend ? 'Decorate and send' : 'See friend’s page';
    $('owner').hidden = !friend;
    $('note').textContent = friend ? 'Only the owner can open lanterns.' : 'Lanterns open at midnight, Philippine time.';
};

const anyColor = () => {
    const h = Math.random() * 360;
    return '#' + [0, 8, 4].map(n => {
        const k = (n + h / 30) % 12;
        return Math.round(255 * (.62 - .3 * Math.max(-1, Math.min(k - 3, 9 - k, 1)))).toString(16).padStart(2, '0');
    }).join('');
};

$('rand').onclick = () => {
    pick = { ...random(), color: anyColor(), candle: anyColor(), tc: anyColor() };
    options();
};

$('go').onclick = () => step(2);
$('prevStep').onclick = () => step(1);
$('cancel').onclick = () => $('make').close();
const chars = () => ['a', 'b', 'c'].reduce((s, i) => s + [...$(i).value.trim()].length, 0);
['a', 'b', 'c'].forEach(i => $(i).oninput = () => $('count').textContent = chars().toLocaleString() + ' / 4,000 characters');

$('send').onclick = () => {
    const n = $('n').value.trim(), w = chars();
    if (!n || !w || w > 4000 || !song) {
        $('count').textContent = w > 4000 ? 'Please keep it within 4,000 characters.' : !n || !w ? 'Add your name and a message.' : 'Pick a song to release your lantern.';
        return;
    }
    list.push({ n, a: $('a').value, b: $('b').value, c: $('c').value, d: { ...pick }, song });
    if (!save()) {
        list.pop();
        $('count').textContent = 'Couldn’t save. Copy your message before closing.';
        return;
    }
    setSong(null);
    ['n', 'a', 'b', 'c'].forEach(i => $(i).value = '');
    $('count').textContent = '0 / 4,000 characters';
    $('make').close();
    draw();
    $('note').textContent = 'Your lantern is on its way.';
    const y = $('flyer');
    y.innerHTML = art(pick);
    y.className = 'fly';
    setTimeout(() => {
        y.innerHTML = '';
        y.className = '';
    }, 1800);
};

// ===== Countdown to 2027 =====
function tick() {
    if (open)
        return;
    const s = Math.max(0, Math.ceil((target - Date.now()) / 1000));
    $('time').textContent = `${s / 86400 | 0}d ${(s / 3600 | 0) % 24}h ${(s / 60 | 0) % 60}m ${s % 60}s`;
    if (!s) {
        open = true;
        $('time').textContent = 'Happy New Year 2027';
        $('note').textContent = 'Tap any lantern to find out who wrote to you.';
        draw();
        fireworks();
    }
}

$('test').onclick = () => {
    open = false;
    done = false;
    list.forEach(m => m.seen = false);
    target = Date.now() + 5000;
    $('note').textContent = 'Test countdown started.';
    draw();
    tick();
};

// ===== Fireworks =====
function fireworks() {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches)
        return;
    const c = $('fx'), g = c.getContext('2d');
    c.width = innerWidth;
    c.height = innerHeight;
    let p = [], f = 0;
    (function frame() {
        if (f % 25 == 0 && f < 200) {
            const x = c.width * (.15 + Math.random() * .7), y = c.height * (.1 + Math.random() * .4), h = Math.random() * 360;
            for (let i = 0; i < 60; i++) {
                const a = i / 60 * 6.283, v = 1 + Math.random() * 3;
                p.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, h, l: 70 });
            }
        }
        g.clearRect(0, 0, c.width, c.height);
        p = p.filter(q => q.l-- > 0);
        for (const q of p) {
            q.x += q.vx;
            q.y += q.vy;
            q.vy += .04;
            g.fillStyle = `hsla(${q.h},100%,70%,${q.l / 70})`;
            g.fillRect(q.x, q.y, 3, 3);
        }
        if (++f < 200 || p.length)
            requestAnimationFrame(frame);
    })();
}

let owner = '';

try {
    owner = localStorage.getItem('liwanag_owner') || '';
}
catch (e) {
}

const name_sky = () => {
    $('title').textContent = owner + '’s Lantern';
    $('s1').querySelector('h2').textContent = 'Make a lantern for ' + owner;
};

$('make_sky').onclick = () => {
    const v = $('me').value.trim();
    if (!v)
        return;
    owner = v;
    try {
        localStorage.setItem('liwanag_owner', v);
    }
    catch (e) {
    }
    name_sky();
    $('who').close();
};

$('link').onclick = async () => {
    const u = 'liwanag.example/' + encodeURIComponent(owner.toLowerCase() || 'you');
    try {
        await navigator.clipboard.writeText(u);
        $('note').textContent = 'Copied sample link: ' + u;
    }
    catch (e) {
        $('note').textContent = 'Your sample link: ' + u;
    }
};

let made = '', pass = '';

try {
    made = localStorage.getItem('liwanag_made') || '';
    pass = localStorage.getItem('liwanag_code') || '';
}
catch (e) {
}

made = made || new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
pass = pass || Math.random().toString(36).slice(2, 8).toUpperCase();

try {
    localStorage.setItem('liwanag_made', made);
    localStorage.setItem('liwanag_code', pass);
}
catch (e) {
}

$('made').textContent = 'Lit on ' + made;
$('code').onclick = () => $('code').textContent = $('code').textContent == pass ? 'Show my lantern key' : pass;

if (owner)
    name_sky();
else
    $('who').showModal();

$('owner').onclick = () => {
    $('wrong').textContent = '';
    $('key').value = '';
    $('who').showModal();
};

$('unlock').onclick = () => {
    if ($('key').value.trim().toUpperCase() !== pass) {
        $('wrong').textContent = 'That key doesn’t match.';
        return;
    }
    $('who').close();
    role(false);
};

const paint = v => {
    $('card').style.background = `linear-gradient(${v},#ffe08a)`;
    $('mine').value = v;
};

try {
    const v = localStorage.getItem('liwanag_mine');
    if (v)
        paint(v);
}
catch (e) {
}

$('mine').oninput = e => {
    paint(e.target.value);
    try {
        localStorage.setItem('liwanag_mine', e.target.value);
    }
    catch (x) {
    }
};

draw();
tick();
setInterval(tick, 250);