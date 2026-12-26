// ===== Sky backgrounds =====
const bunting = '<path d="M0 30Q340 110 680 20" fill="none" stroke="#c9702a"/><path fill="#e8702a" d="M70 45l10 24 10-19zM180 64l10 24 10-22zM480 62l10 24 10-27zM590 45l10 23 10-28z"/>';
const town = c => `<path fill="${c}" d="M0 440V370L45 340L90 370V390L140 350L190 390V410H500V385L545 350L595 385V360L640 330L680 360V440Z"/><path fill="#ffb14a" d="M38 372h9v12h-9zM132 385h9v12h-9zM540 385h9v12h-9zM635 362h9v12h-9z"/>`;
const burst = (x, y, c) => `<path transform="translate(${x} ${y})" stroke="${c}" stroke-width="2" stroke-linecap="round" d="M0-34V-14M0 14V34M-34 0H-14M14 0H34M-24-24L-10-10M10 10L24 24M24-24L10-10M-10 10L-24 24"/>`;

const SCENES = {
    fiesta: { label: 'Fiesta night', top: '#0a0612', low: '#8a3a16', art: bunting + town('#14070d') },
    moonlight: { label: 'Moonlight', top: '#050918', low: '#1c3566', art: '<circle cx="540" cy="90" r="38" fill="#f4eacb"/>' + town('#070d1f') },
    northern: { label: 'Northern', top: '#03100f', low: '#0f4a45', art: '<path d="M-20 170Q150 40 330 150T700 90" fill="none" stroke="#6fe0b4" stroke-width="40" opacity=".25"/><path fill="#04110f" d="M0 440V370L110 290L190 380L310 300L450 400L560 310L680 390V440Z"/>' },
    fireworks: { label: 'Fireworks', top: '#08051a', low: '#3a1c52', art: burst(110, 90, '#ffd166') + burst(560, 120, '#ff8a5c') + burst(450, 50, '#c9a2ff') + town('#0d0718') },
    dusk: { label: 'Last dusk', top: '#140b22', low: '#b4531f', art: '<circle cx="340" cy="390" r="70" fill="#ffb14a"/><path fill="#1c0d18" d="M0 440V380Q170 340 340 390T680 370V440Z"/>' }
};

function paintSky(name) {
    const s = SCENES[name] || SCENES.moonlight;
    let box = $('scene');
    if (!box) {
        box = document.createElement('div');
        box.id = 'scene';
        document.body.prepend(box);
    }
    box.style.background = `linear-gradient(${s.top} 30%, ${s.low})`;
    box.innerHTML = `<svg viewBox="0 0 680 440" preserveAspectRatio="xMidYMax slice">${s.art}</svg>`;
    document.body.classList.add('has-scene');
}

// ===== Full screen panel =====
function panel(html) {
    let box = $('welcome');
    if (!box) {
        box = document.createElement('div');
        box.id = 'welcome';
        document.body.append(box);
    }
    box.innerHTML = html;
    return box;
}

function remember(values) {
    Object.entries(values).forEach(([key, value]) => localStorage.setItem('liwanag_' + key, value));
}

// ===== Welcome page =====
const calmSky = '<circle cx="560" cy="85" r="52" fill="#f4eacb" opacity=".08"/><circle cx="560" cy="85" r="30" fill="#f4eacb"/>'
    + '<path stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".7" d="M60 60h0M150 130h0M230 45h0M320 95h0M430 40h0M630 180h0M90 220h0M490 170h0M380 150h0M200 200h0"/>'
    + '<path fill="#0a1128" d="M0 440V390Q120 340 260 385T520 375T680 370V440Z"/><path fill="#050916" d="M0 440V415Q180 385 340 415T680 405V440Z"/>';

function welcomePage() {
    paintSky('moonlight');
    $('scene').firstChild.innerHTML = calmSky;
    const floating = ['orange', 'gold', 'rose', 'orange'].map((color, i) =>
        `<i class="deco d${i}">${art({ shape: 'sky', color, candle: 'orange' })}</i>`).join('');
    panel(`${floating}
        <div class="brand">Liwanag</div>
        <span class="tag">New Year 2027</span>
        <h1>Send a little light into 2027</h1>
        <p>Leave a message for your favorite person or a friend about your 2026, and what comes next.</p>
        <button id="start">Create my lantern sky</button>
        <button id="have" class="plain">Already have one? Open it with your code</button>`);
    $('start').onclick = askName;
    $('have').onclick = askKey;
}

function askName() {
    panel(`<h2>What’s your name?</h2>
        <input id="newName" maxlength="30" autocomplete="off">
        <button id="toSky">Choose my sky</button>
        <button id="home" class="plain">Back</button>`);
    $('home').onclick = welcomePage;
    $('toSky').onclick = () => {
        const name = $('newName').value.trim();
        if (name) pickSky(name, 'moonlight', scene => createSky(name, scene), 'Light my sky');
    };
}

// ===== Choose your sky =====
function pickSky(name, current, done, label) {
    const dots = Object.entries(SCENES).map(([key, s]) =>
        `<button class="dot" data-sky="${key}"><span style="background:linear-gradient(${s.top},${s.low})"></span>${s.label}</button>`).join('');
    const box = panel(`<small>Choose your sky</small>
        <h2 id="previewName"></h2>
        <div class="dots">${dots}</div>
        <button id="use">${label}</button>
        <p id="problem"></p>`);
    $('previewName').textContent = name + '’s Lantern';

    let chosen = current;
    const select = key => {
        chosen = key;
        paintSky(key);
        box.querySelectorAll('.dot').forEach(d => d.setAttribute('aria-pressed', d.dataset.sky === key));
    };
    box.querySelectorAll('.dot').forEach(d => d.onclick = () => select(d.dataset.sky));
    select(current);
    $('use').onclick = () => done(chosen);
}

async function createSky(name, scene) {
    $('use').disabled = true;
    const { data, error } = await db.rpc('create_sky', { p_name: name });
    if (error) {
        console.error(error);
        $('use').disabled = false;
        $('problem').textContent = 'Could not create your sky. Try again.';
        return;
    }
    const { sky_link, sky_key } = data[0];
    remember({ owner: name, slug: sky_link, code: sky_key });
    const saved = await db.rpc('set_scene', { p_slug: sky_link, p_key: sky_key, p_scene: scene });
    if (saved.error) console.error(saved.error);

    panel(`<h2>Save these two</h2>
        <p>You need both to open your sky on another device.</p>
        <p>Sky code <b>${sky_link}</b><br>Secret key <b>${sky_key}</b></p>
        <button id="saved">I saved them</button>`);
    $('saved').onclick = () => location.reload();
}

// ===== Open an existing sky =====
function askKey() {
    panel(`<h2>Open your sky</h2>
        <input id="oldCode" placeholder="Sky code" autocomplete="off">
        <input id="oldKey" placeholder="Secret key" autocomplete="off">
        <button id="enter">Open</button>
        <button id="home" class="plain">Back</button>
        <p id="problem"></p>`);
    $('home').onclick = welcomePage;
    $('enter').onclick = async () => {
        const code = $('oldCode').value.trim().toLowerCase();
        const key = $('oldKey').value.trim().toUpperCase();
        const check = await db.rpc('check_key', { p_slug: code, p_key: key });
        const info = check.data ? await db.rpc('sky_info', { p_slug: code }) : null;
        if (!info || info.error || !info.data.length) {
            $('problem').textContent = 'That code and key don’t match.';
            return;
        }
        remember({ owner: info.data[0].owner_name, slug: code, code: key });
        location.reload();
    };
}

// ===== Start =====
async function start() {
    if (!friendSlug && !slug) {
        $('who').close();
        welcomePage();
        return;
    }
    const sky = friendSlug || slug;
    const { data } = await db.rpc('sky_scene', { p_slug: sky });
    let scene = data || 'moonlight';
    paintSky(scene);
    if (friendSlug) return;

    const change = document.createElement('button');
    change.textContent = 'Change sky';
    change.onclick = () => pickSky(owner, scene, async chosen => {
        const { error } = await db.rpc('set_scene', { p_slug: slug, p_key: pass, p_scene: chosen });
        if (error) {
            $('problem').textContent = 'Not saved. Try again.';
            return;
        }
        scene = chosen;
        $('welcome').remove();
    }, 'Save sky');
    $('menu').prepend(change);
    $('mine').closest('label').hidden = true;
}

start();