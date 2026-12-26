// ===== New sky colors =====
const recolor = (key, top, low) => Object.assign(SCENES[key], { top, low });
recolor('fiesta', '#14040c', '#c2471c');
recolor('moonlight', '#02030d', '#33306e');
recolor('northern', '#020b14', '#11805f');
recolor('fireworks', '#0d0216', '#7a1f5c');
recolor('dusk', '#1b1036', '#e07a5f');

// ===== Sky full of lanterns =====
const crowd = Array.from({ length: 70 }, (_, i) => {
    const x = (i * 97) % 680, y = (i * 53) % 420, s = 0.25 + ((i * 7) % 10) / 14;
    return `<g transform="translate(${x} ${y}) scale(${s})"><g class="drift" style="animation-delay:-${i % 9}s">
        <circle r="24" fill="#ff9a2e" opacity=".16"/><path d="M0-15C11-15 15-6 14 4L9 14H-9L-14 4C-15-6-11-15 0-15Z" fill="#ff9d3c"/>
        <ellipse cy="8" rx="3" ry="5" fill="#fff0b8"/></g></g>`;
}).join('');
SCENES.lanterns = { label: 'Lantern sea', top: '#030208', low: '#2a120c', art: crowd };

let currentSky = 'moonlight';
const basePaint = paintSky;
paintSky = key => {
    currentSky = SCENES[key] ? key : 'moonlight';
    basePaint(currentSky);
};
if ($('welcome')) welcomePage();

// ===== Share popup =====
const shareLink = () => location.hostname === '127.0.0.1'
    ? location.origin + location.pathname + '?s=' + slug
    : location.origin + '/a/' + slug;

function storyImage() {
    const canvas = document.createElement('canvas');
    canvas.width = 1080;
    canvas.height = 1920;
    const g = canvas.getContext('2d');
    const sky = SCENES[currentSky];
    const fill = g.createLinearGradient(0, 0, 0, 1920);
    fill.addColorStop(0.2, sky.top);
    fill.addColorStop(1, sky.low);
    g.fillStyle = fill;
    g.fillRect(0, 0, 1080, 1920);
    g.fillStyle = '#ffc46b';
    for (let i = 0; i < 60; i++) {
        g.beginPath();
        g.arc((i * 197) % 1080, (i * 331) % 1920, 2 + (i % 4), 0, 7);
        g.fill();
    }
    const svg = art({ shape: 'sky', color: 'orange', candle: 'gold' })
        .replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="700" height="910" ')
        .replace('viewBox="0 0 100 130"', 'viewBox="-15 -5 130 140"');
    const picture = new Image();
    return new Promise(done => {
        picture.onload = () => {
            g.drawImage(picture, 190, 420);
            g.textAlign = 'center';
            g.fillStyle = '#fff4dc';
            g.font = '700 46px Quicksand, sans-serif';
            g.fillText('Liwanag', 540, 150);
            g.font = '500 78px Quicksand, sans-serif';
            g.fillText(owner + '’s Lantern', 540, 320, 980);
            g.font = '500 54px Quicksand, sans-serif';
            g.fillText('Send me a lantern for 2027', 540, 1480);
            g.font = '34px Quicksand, sans-serif';
            g.fillText(shareLink().replace(/^https?:\/\//, ''), 540, 1580, 980);
            canvas.toBlob(done, 'image/png');
        };
        picture.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    });
}

async function openShare() {
    const box = document.createElement('dialog');
    box.id = 'share';
    box.innerHTML = `<img alt="Your story picture"><button id="story">Share to story</button>
        <button id="copy">Copy link</button><button id="closeShare">Close</button><p aria-live="polite"></p>`;
    document.body.append(box);
    box.onclose = () => box.remove();
    box.showModal();

    const blob = await storyImage();
    const file = new File([blob], 'liwanag-story.png', { type: 'image/png' });
    box.querySelector('img').src = URL.createObjectURL(blob);
    const say = text => box.querySelector('p').textContent = text;

    $('closeShare').onclick = () => box.close();
    $('copy').onclick = async () => {
        await navigator.clipboard.writeText(shareLink());
        say('Link copied');
        setTimeout(() => say(''), 2500);
    };
    $('story').onclick = () => {
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
            navigator.clipboard.writeText(shareLink()).catch(() => {});
            say('In Instagram, add the Link sticker and paste your link.');
            navigator.share({ files: [file] }).catch(() => {});
        } else {
            const download = document.createElement('a');
            download.href = box.querySelector('img').src;
            download.download = file.name;
            download.click();
            say('Picture saved. Post it from your phone and add your link.');
        }
    };
}

// ===== Owner page =====
if (!friendSlug) {
    $('link').textContent = 'Share the link';
    $('link').onclick = openShare;
    $('mine').closest('label').hidden = true;
    $('dots').addEventListener('click', () => $('see').hidden = !open);
    document.body.style.setProperty('--mine', 'transparent');
}

// ===== Calmer, well spaced lanterns =====
let seed = 7;
const chance = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

const lantern = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><g class="drift" style="animation-delay:-${(chance() * 8).toFixed(1)}s">
    <circle r="30" fill="#ff9a2e" opacity=".12"/><path d="M-11-17Q0-21 11-17L14 4L9 15Q0 17-9 15L-14 4Z" fill="#ffa64d"/>
    <path d="M-7 0Q0-6 7 0L6 14Q0 16-6 14Z" fill="#ffd27a"/><ellipse cy="12" rx="4" ry="3" fill="#fff6d5"/></g></g>`;

// keep a minimum gap, and leave the middle clear for words
function spread(count, gap) {
    const spots = [];
    for (let tries = 0; spots.length < count && tries < 3000; tries++) {
        const x = 20 + chance() * 640, y = 25 + chance() * 370;
        const middle = x > 190 && x < 490 && y > 95 && y < 340;
        if (!middle && spots.every(p => Math.hypot(p[0] - x, p[1] - y) > gap)) spots.push([x, y]);
    }
    return spots.map(([x, y]) => lantern(x.toFixed(0), y.toFixed(0), (0.4 + chance() * 0.55).toFixed(2))).join('');
}

SCENES.lanterns.art = spread(24, 80);

const sparks = Array.from({ length: 260 }, () =>
    `<circle cx="${(chance() * 680).toFixed(0)}" cy="${(chance() ** 0.8 * 400).toFixed(0)}" r="${(0.6 + chance() * 1.8).toFixed(1)}" fill="${chance() > 0.4 ? '#ffb35c' : '#ff7a59'}" opacity="${(0.25 + chance() * 0.65).toFixed(2)}"/>`).join('');
SCENES.wishing = {
    label: 'Wishing night', top: '#120c2c', low: '#4a2350',
    art: sparks + spread(9, 120) + '<path fill="#150e2b" d="M0 440V395Q120 355 230 385Q340 335 450 380T680 375V440Z"/>'
};

// ===== No key screen: go straight to sharing =====
createSky = async (name, scene) => {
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
    location.reload();
};

if (!friendSlug) {
    // the code and key stay available as a backup in the menu
    const backup = document.createElement('button');
    backup.textContent = 'Copy backup key';
    backup.onclick = async () => {
        await navigator.clipboard.writeText('Sky code: ' + slug + '\nSecret key: ' + pass);
        backup.textContent = 'Copied. Keep it private.';
    };
    $('code').hidden = true;
    $('menu').append(backup);

}

// repaint once all the new skies exist
if (friendSlug || slug) {
    db.rpc('sky_scene', { p_slug: friendSlug || slug }).then(({ data }) => {
        if (data) paintSky(data);
    });
}

// ===== Open your sky with the secret key only =====
askKey = () => {
    panel(`<h2>Open your sky</h2>
        <input id="oldKey" placeholder="Secret key" autocomplete="off">
        <button id="enter">Open</button>
        <button id="home" class="plain">Back</button>
        <p id="problem"></p>`);
    $('home').onclick = welcomePage;
    $('enter').onclick = async () => {
        const key = $('oldKey').value.trim().toUpperCase();
        const { data, error } = await db.rpc('find_sky', { p_key: key });
        if (error || !data.length) {
            $('problem').textContent = 'That key doesn’t match any sky.';
            return;
        }
        remember({ owner: data[0].owner_name, slug: data[0].sky_link, code: key });
        location.reload();
    };
};
if ($('welcome')) welcomePage();

if (!friendSlug) {
    const copyKey = [...$('menu').querySelectorAll('button')].find(b => b.textContent === 'Copy backup key');
    if (copyKey) copyKey.onclick = async () => {
        await navigator.clipboard.writeText(pass);
        copyKey.textContent = 'Copied. Keep it private.';
    };
}

// ===== “Your lantern” on the friend page =====
if (friendSlug) {
    const store = 'liwanag_mine_' + friendSlug;
    const mine = () => JSON.parse(localStorage.getItem(store) || '[]');
    let fresh = null;

    async function markMine() {
        if (!mine().length) return;
        const { data, error } = await db.rpc('sky_designs', { p_slug: friendSlug });
        if (error) return;
        if (typeof showCrowd === 'function') await showCrowd();
        const lanterns = document.querySelectorAll('#crowd .l');
        data.forEach((row, i) => {
            const el = lanterns[i];
            if (!el || !mine().includes(row.id) || el.classList.contains('mine')) return;
            el.classList.add('mine');
            el.tabIndex = 0;
            const tag = document.createElement('span');
            tag.className = 'yours';
            tag.textContent = 'Your lantern';
            el.append(tag);
            if (row.id === fresh) {
                el.classList.add('fresh');
                el.scrollIntoView({ behavior: 'smooth', block: 'center' });
                setTimeout(() => el.classList.remove('fresh'), 4000);
            }
        });
    }

    // remember the lantern this device just sent
    const rpc = db.rpc.bind(db);
    db.rpc = async (name, args) => {
        const result = await rpc(name, args);
        if (name === 'send_lantern' && !result.error && result.data) {
            fresh = result.data;
            localStorage.setItem(store, JSON.stringify([...mine(), fresh]));
            setTimeout(markMine, 300);
        }
        return result;
    };
    setTimeout(markMine, 800);
    setInterval(markMine, 10000);
}

// ===== Square share card =====
storyImage = () => {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 1080;
    const g = canvas.getContext('2d');
    const sky = SCENES[currentSky];
    const gradient = () => {
        const fill = g.createLinearGradient(0, 0, 0, 1080);
        fill.addColorStop(0.15, sky.top);
        fill.addColorStop(1, sky.low);
        return fill;
    };
    g.fillStyle = '#07060f';
    g.fillRect(0, 0, 1080, 1080);

    // rounded card
    g.beginPath();
    if (g.roundRect) g.roundRect(40, 40, 1000, 1000, 72);
    else g.rect(40, 40, 1000, 1000);
    g.fillStyle = gradient();
    g.fill();
    g.strokeStyle = '#ffffff26';
    g.lineWidth = 2;
    g.stroke();

    g.fillStyle = '#ffd27a';
    for (let i = 0; i < 46; i++) {
        g.globalAlpha = 0.25 + (i % 5) / 9;
        g.beginPath();
        g.arc(80 + (i * 197) % 920, 80 + (i * 331) % 920, 1.5 + (i % 3), 0, 7);
        g.fill();
    }
    g.globalAlpha = 1;

    const svg = art({ shape: 'sky', color: 'orange', candle: 'gold' })
        .replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="520" height="560" ')
        .replace('viewBox="0 0 100 130"', 'viewBox="-15 -5 130 140"');
    const picture = new Image();
    return new Promise(done => {
        picture.onload = () => {
            const write = (text, y, font, color) => {
                g.font = font + ' Quicksand, sans-serif';
                g.fillStyle = color;
                g.fillText(text, 540, y, 900);
            };
            g.textAlign = 'center';
            write('L I W A N A G', 120, '700 28px', '#ffd166');
            write(owner + '’s Lantern', 210, '500 66px', '#fff4dc');
            g.drawImage(picture, 280, 240);
            write('Send me a lantern for 2027', 885, '500 42px', '#fff4dc');
            write(shareLink().replace(/^https?:\/\//, ''), 955, '28px', '#c5cdea');
            canvas.toBlob(done, 'image/png');
        };
        picture.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    });
};

// ===== Cleaner share popup =====
const shareCard = async () => {
    const box = document.createElement('dialog');
    box.id = 'share';
    box.innerHTML = `<button id="closeShare" aria-label="Close">✕</button>
        <img alt="Your lantern card">
        <button id="story" disabled>Share to story</button>
        <div class="pair"><button id="save" disabled>Save image</button><button id="copy">Copy link</button></div>
        <p aria-live="polite"></p>`;
    document.body.append(box);
    box.onclose = () => box.remove();
    box.showModal();

    let timer;
    const say = (text, time = 2500) => {
        box.querySelector('p').textContent = text;
        clearTimeout(timer);
        timer = setTimeout(() => box.querySelector('p').textContent = '', time);
    };
    $('closeShare').onclick = () => box.close();
    $('copy').onclick = async () => {
        await navigator.clipboard.writeText(shareLink());
        say('Link copied');
    };

    const blob = await storyImage();
    // named after the sky, minus characters that file names cannot have
    const skyName = owner.replace(/[\\/:*?"<>|]/g, '').trim();
    const file = new File([blob], (skyName ? skyName + '’s Lantern' : 'My Lantern') + '.png', { type: 'image/png' });
    const url = URL.createObjectURL(blob);
    box.querySelector('img').src = url;

    const save = () => {
        const download = document.createElement('a');
        download.href = url;
        download.download = file.name;
        download.click();
        say('Image saved');
    };
    $('save').onclick = save;
    $('story').onclick = () => {
        if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [file] })) {
            navigator.clipboard.writeText(shareLink()).catch(() => {});
            say('Link copied. Choose Instagram, then add the Link sticker.', 8000);
            navigator.share({ files: [file] }).catch(() => {});
        } else {
            save();
        }
    };
    $('save').disabled = $('story').disabled = false;
};

if (!friendSlug) $('link').onclick = shareCard;

// ===== 4:5 lantern poster, edge to edge =====
storyImage = () => {
    const W = 1080, H = 1350;
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const g = canvas.getContext('2d');
    const sky = SCENES[currentSky];

    const fill = g.createLinearGradient(0, 0, 0, H);
    fill.addColorStop(0.1, sky.top);
    fill.addColorStop(1, sky.low);
    g.fillStyle = fill;
    g.fillRect(0, 0, W, H);

    const glow = g.createRadialGradient(540, 660, 40, 540, 660, 520);
    glow.addColorStop(0, '#ffb14a66');
    glow.addColorStop(1, '#ffb14a00');
    g.fillStyle = glow;
    g.fillRect(0, 0, W, H);

    g.fillStyle = '#ffe3a8';
    for (let i = 0; i < 80; i++) {
        g.globalAlpha = 0.15 + (i % 6) / 10;
        g.beginPath();
        g.arc((i * 197 + 40) % W, (i * 353 + 25) % H, 1 + (i % 4), 0, 7);
        g.fill();
    }
    g.globalAlpha = 1;

    const lanternPicture = (color) => new Promise(done => {
        const svg = art({ shape: 'sky', color, candle: 'gold' })
            .replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="600" height="646" ')
            .replace('viewBox="0 0 100 130"', 'viewBox="-15 -5 130 140"');
        const picture = new Image();
        picture.onload = () => done(picture);
        picture.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    });

    return Promise.all([lanternPicture('orange'), lanternPicture('gold')]).then(([main, small]) => new Promise(done => {
        const place = (picture, x, y, width, tilt, alpha) => {
            g.save();
            g.globalAlpha = alpha;
            g.translate(x, y);
            g.rotate(tilt);
            g.drawImage(picture, -width / 2, -width * 0.54, width, width * 1.077);
            g.restore();
        };
        place(small, 170, 560, 230, -0.14, 0.75);
        place(small, 920, 480, 170, 0.16, 0.6);
        place(small, 880, 930, 260, 0.08, 0.85);
        place(main, 540, 660, 640, -0.04, 1);

        const write = (text, y, font, color) => {
            g.font = font + ' Quicksand, sans-serif';
            g.fillStyle = color;
            g.fillText(text, 540, y, 940);
        };
        g.textAlign = 'center';
        write('L I W A N A G   2 0 2 7', 100, '700 26px', '#ffd166');
        write(owner + '’s', 205, '500 92px', '#fff4dc');
        write('lantern sky', 290, '300 68px', '#fff4dc');
        write('Send me a little light', 1145, '500 48px', '#fff4dc');

        const link = shareLink().replace(/^https?:\/\//, '');
        g.font = '30px Quicksand, sans-serif';
        const wide = Math.min(g.measureText(link).width + 80, 960);
        g.beginPath();
        if (g.roundRect) g.roundRect(540 - wide / 2, 1195, wide, 72, 36);
        else g.rect(540 - wide / 2, 1195, wide, 72);
        g.fillStyle = '#ffffff1f';
        g.fill();
        write(link, 1241, '30px', '#fff4dc');
        canvas.toBlob(done, 'image/png');
    }));
};

// icons and labels for the new buttons
const dressButtons = () => {
    $('story').innerHTML = 'Share to story';
    $('save').innerHTML = '<span aria-hidden="true">↓</span><small>Save</small>';
    $('copy').innerHTML = '<span aria-hidden="true"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M10 14a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-1 1M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1-1"/></svg></span><small>Copy link</small>';
};
if (!friendSlug) $('link').onclick = () => { shareCard(); dressButtons(); };

// ===== Share button follows the chosen sky =====
const BUTTON_COLORS = {
    fiesta: ['#ffd166', '#ff7a3d'],
    moonlight: ['#e6e9ff', '#a9a4f5'],
    northern: ['#c9ffe8', '#4fd1a5'],
    fireworks: ['#ffd1f0', '#d98cff'],
    dusk: ['#ffe0b0', '#f58f7c'],
    lanterns: ['#ffe29a', '#ffa64d'],
    wishing: ['#ffd9a0', '#e58bc0']
};

if (!friendSlug) $('link').onclick = () => {
    shareCard();
    dressButtons();
    $('save').hidden = true;
    const [from, to] = BUTTON_COLORS[currentSky] || BUTTON_COLORS.moonlight;
    $('story').style.background = `linear-gradient(100deg, ${from}, ${to})`;
};

// ===== Wide lantern card =====
storyImage = () => {
    const W = 1440, H = 1080;
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const g = canvas.getContext('2d');
    const sky = SCENES[currentSky];

    const fill = g.createLinearGradient(0, 0, 0, H);
    fill.addColorStop(0.1, sky.top);
    fill.addColorStop(1, sky.low);
    g.fillStyle = fill;
    g.fillRect(0, 0, W, H);

    const glow = g.createRadialGradient(1050, 520, 40, 1050, 520, 520);
    glow.addColorStop(0, '#ffb14a66');
    glow.addColorStop(1, '#ffb14a00');
    g.fillStyle = glow;
    g.fillRect(0, 0, W, H);

    g.fillStyle = '#ffe3a8';
    for (let i = 0; i < 80; i++) {
        g.globalAlpha = 0.15 + (i % 6) / 10;
        g.beginPath();
        g.arc((i * 197 + 40) % W, (i * 353 + 25) % H, 1 + (i % 4), 0, 7);
        g.fill();
    }
    g.globalAlpha = 1;

    const svg = art({ shape: 'sky', color: 'orange', candle: 'gold' })
        .replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="600" height="646" ')
        .replace('viewBox="0 0 100 130"', 'viewBox="-15 -5 130 140"');
    const picture = new Image();
    return new Promise(done => {
        picture.onload = () => {
            const place = (x, y, width, tilt, alpha) => {
                g.save();
                g.globalAlpha = alpha;
                g.translate(x, y);
                g.rotate(tilt);
                g.drawImage(picture, -width / 2, -width * 0.54, width, width * 1.077);
                g.restore();
            };
            place(1310, 210, 190, 0.15, 0.55);
            place(800, 850, 170, -0.14, 0.6);
            place(1050, 520, 600, -0.04, 1);

            const write = (text, y, font, color, width = 640) => {
                g.font = font + ' Quicksand, sans-serif';
                g.fillStyle = color;
                g.fillText(text, 100, y, width);
            };
            g.textAlign = 'left';
            write('L I W A N A G   2 0 2 7', 180, '700 28px', '#ffd166');
            write(owner + '’s', 430, '500 112px', '#fff4dc');
            write('lantern sky', 535, '300 86px', '#fff4dc');
            write('Send me a little light', 650, '500 42px', '#ffd9b0');
            write(location.host, 975, '32px', '#fff4dc', 1240);
            canvas.toBlob(done, 'image/png');
        };
        picture.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    });
};

// ===== Help button =====
const help = document.createElement('button');
help.id = 'help';
help.textContent = '?';
help.setAttribute('aria-label', 'How Liwanag works');
if ($('dots')) $('dots').before(help);
else document.body.append(help);

function popup(html) {
    const box = document.createElement('dialog');
    box.className = 'card-pop';
    box.innerHTML = html;
    box.onclose = () => box.remove();
    document.body.append(box);
    box.showModal();
    return box;
}

help.onclick = () => {
    const box = popup(`<h2>How Liwanag works</h2>
        <ol>
            <li><b>Light your sky</b>Enter your name, pick a sky and share your link. Keep your backup key private.</li>
            <li><b>Send a lantern</b>Open a friend’s link, design your lantern, write, pick a song and release it.</li>
            <li><b>Open at midnight</b>The sky’s owner reads the lanterns from January 1, 2027, Philippine time.</li>
        </ol>
        <p>Want to change yours? Before midnight, tap your own lantern, delete it, then make a new one.</p>
        <button>Got it</button>`);
    box.querySelector('button').onclick = () => box.close();
};

// ===== Delete your own lantern =====
if (friendSlug) {
    const tokenStore = 'liwanag_tokens_' + friendSlug;
    const tokens = () => JSON.parse(localStorage.getItem(tokenStore) || '{}');

    // give each new lantern a private delete code
    const send = db.rpc;
    db.rpc = async (name, args) => {
        if (name !== 'send_lantern') return send(name, args);
        const token = crypto.randomUUID();
        const result = await send(name, { ...args, p_design: { ...args.p_design, token } });
        if (!result.error && result.data) {
            localStorage.setItem(tokenStore, JSON.stringify({ ...tokens(), [result.data]: token }));
        }
        return result;
    };

    document.addEventListener('click', async event => {
        const lanternEl = event.target.closest('#crowd .l.mine');
        if (!lanternEl) return;
        const index = [...document.querySelectorAll('#crowd .l')].indexOf(lanternEl);
        const { data } = await db.rpc('sky_designs', { p_slug: friendSlug });
        const id = data?.[index]?.id;
        const token = tokens()[id];
        if (!token || document.querySelector('.card-pop')) return;

        const box = popup(`<h2>Your lantern</h2>
            <p>Delete it? Your message will be gone for good.</p>
            <button class="danger">Delete lantern</button>
            <button class="keep">Keep it</button>`);
        box.querySelector('.keep').onclick = () => box.close();
        box.querySelector('.danger').onclick = async () => {
            const { data: gone, error } = await db.rpc('delete_lantern', { p_id: id, p_token: token });
            if (error || !gone) {
                box.querySelector('p').textContent = 'It couldn’t be deleted. Try again.';
                return;
            }
            const key = 'liwanag_mine_' + friendSlug;
            const left = JSON.parse(localStorage.getItem(key) || '[]').filter(x => x !== id);
            localStorage.setItem(key, JSON.stringify(left));
            location.reload();
        };
    });
}

// ===== Welcome-page guide =====
document.body.append(help);

help.onclick = () => {
    const steps = [
        ['1', 'Create your sky', 'Type your name and choose a background.'],
        ['2', 'Share your link', 'Send it to the people you want to hear from.'],
        ['3', 'Send a lantern', 'On a friend’s link, design it, write and add a song.'],
        ['4', 'Open at midnight', 'Lanterns open on January 1, 2027, Philippine time.']
    ].map(([icon, title, text]) =>
        `<li><span aria-hidden="true">${icon}</span><div><b>${title}</b>${text}</div></li>`).join('');
    const box = popup(`<h2>How it works</h2>
        <ul class="guide">${steps}</ul>
        <p><b>Changing your lantern?</b> Before midnight, tap your own lantern on the same browser, delete it and send a new one.</p>
        <p><b>Keep your key.</b> In your sky, tap ⋯ then Copy backup key.</p>
        <button>Got it</button>`);
    box.querySelector('button').onclick = () => box.close();
};

// keep the guide scrolled to its title when it opens
const openGuide = help.onclick;
help.onclick = () => {
    openGuide();
    const box = document.querySelector('.card-pop');
    box.classList.add('wide');
    box.scrollTop = 0;
};

// ===== "Open your sky" pop-up =====

// accepts a bare code, or a whole shared link (/a/code or ?s=code)
const readCode = text => {
    const t = text.trim().toLowerCase();
    const found = t.match(/(?:\/a\/|[?&]s=)([a-z0-9-]+)/);
    return found ? found[1] : t.replace(/^\/+|\/+$/g, '');
};

askKey = () => {
    if (document.querySelector('.key-pop')) return;

    const box = popup(`
        <button type="button" class="x" aria-label="Close">✕</button>
        <div class="glow">${art({ shape: 'sky', color: 'orange', candle: 'gold' })}</div>
        <h2>Welcome back</h2>
        <p>Light up your sky again.</p>
        <form novalidate>
            <label for="popCode">Shared link code</label>
            <input id="popCode" placeholder="e.g. 9sp12" autocomplete="off" autocapitalize="none" spellcheck="false">
            <label for="popKey">Secret key</label>
            <div class="secret">
                <input id="popKey" type="password" placeholder="Only you have this" autocomplete="off" autocapitalize="characters" spellcheck="false">
                <button type="button" class="eye" aria-pressed="false">Show</button>
            </div>
            <p class="oops" aria-live="polite"></p>
            <button class="open" disabled>Open my sky</button>
        </form>`);
    box.classList.add('key-pop');

    const find = s => box.querySelector(s);
    const code = find('#popCode'), key = find('#popKey'), go = find('.open'), oops = find('.oops'), eye = find('.eye');
    let busy = false;

    const check = () => {
        go.disabled = busy || !readCode(code.value) || !key.value.trim();
        oops.textContent = '';
    };
    code.oninput = key.oninput = check;

    // a pasted link shrinks to just the code
    code.onchange = () => code.value = readCode(code.value);
    code.onpaste = () => setTimeout(() => {
        code.value = readCode(code.value);
        check();
        key.focus();
    });

    eye.onclick = () => {
        const show = key.type === 'password';
        key.type = show ? 'text' : 'password';
        eye.textContent = show ? 'Hide' : 'Show';
        eye.setAttribute('aria-pressed', show);
    };
    // shrink and drift away before closing (X button or Esc)
    const dismiss = () => {
        box.classList.remove('shake');
        box.classList.add('bye');
        setTimeout(() => box.close(), 250);
    };
    find('.x').onclick = dismiss;
    box.oncancel = event => {
        event.preventDefault();
        dismiss();
    };

    const fail = message => {
        busy = false;
        go.textContent = 'Open my sky';
        check();
        oops.textContent = message;
        box.classList.remove('shake');
        void box.offsetWidth; // restart the animation
        box.classList.add('shake');
    };

    find('form').onsubmit = async event => {
        event.preventDefault();
        if (go.disabled) return;
        busy = true;
        go.disabled = true;
        go.textContent = 'Finding your sky…';

        const sky = readCode(code.value), secret = key.value.trim().toUpperCase();
        try {
            const match = await db.rpc('check_key', { p_slug: sky, p_key: secret });
            if (match.error) return fail('Something went wrong. Please try again.');
            if (!match.data) return fail('That code and key don’t match.');

            const info = await db.rpc('sky_info', { p_slug: sky });
            if (info.error || !info.data.length) return fail('Something went wrong. Please try again.');

            remember({ owner: info.data[0].owner_name, slug: sky, code: secret });
            go.textContent = 'Welcome back, ' + info.data[0].owner_name;
            box.classList.add('lit');
            setTimeout(() => location.reload(), 1100);
        } catch (e) {
            console.error(e);
            fail('Could not connect. Check your internet.');
        }
    };

    code.focus();
};

// redraw the welcome page so its button uses the new pop-up
if ($('welcome')) welcomePage();

// ===== More lanterns on the welcome page =====
const extraLanterns = [
    { shape: 'round', color: 'gold', pattern: 'stars' },
    { shape: 'heart', color: 'rose', pattern: 'plain', tassel: 'tassel' },
    { shape: 'sky', color: 'orange' },
    { shape: 'drum', color: 'violet', pattern: 'moons', tassel: 'tassel' },
    { shape: 'diamond', color: 'teal', pattern: 'plain', tassel: 'tassel' },
    { shape: 'sky', color: 'pink', pattern: 'hearts' },
    { shape: 'tulip', color: 'red', pattern: 'flowers' },
    { shape: 'sky', color: 'gold' },
    { shape: 'round', color: 'blue', pattern: 'stars' },
    { shape: 'sky', color: 'orange' }
];

const plainWelcome = welcomePage;
welcomePage = () => {
    plainWelcome();
    // added at the start so the text and button animations stay the same
    $('welcome').insertAdjacentHTML('afterbegin', extraLanterns.map((d, i) =>
        `<i class="deco extra e${i}" aria-hidden="true">${art({ candle: 'gold', ...d })}</i>`).join(''));
};
if ($('start')) welcomePage();

// ===== Back button on the sky picker =====
const plainPickSky = pickSky;
pickSky = (name, current, done, label) => {
    plainPickSky(name, current, done, label);
    const box = $('welcome');
    const back = document.createElement('button');
    back.className = 'plain back';
    back.innerHTML = '<span aria-hidden="true">←</span> Back';
    box.prepend(back);

    back.onclick = () => {
        // ignore extra taps, and taps while the sky is being created
        if (box.classList.contains('leaving') || $('use').disabled) return;
        box.classList.add('leaving');
        setTimeout(() => {
            box.classList.remove('leaving');
            if (slug) { // changing an existing sky: keep the old one
                paintSky(current);
                box.remove();
            } else {
                welcomePage();
            }
        }, 250);
    };
};

// ===== Friendly reminder when the name is empty =====
const plainAskName = askName;
askName = () => {
    plainAskName();
    const input = $('newName'), button = $('toSky'), next = button.onclick;

    const hint = document.createElement('div');
    hint.className = 'name-hint';
    hint.id = 'nameHint';
    hint.setAttribute('aria-live', 'polite');
    input.after(hint);
    input.placeholder = 'Your name';
    input.setAttribute('aria-describedby', 'nameHint');

    let timer;
    const clear = () => {
        clearTimeout(timer);
        hint.textContent = '';
        input.removeAttribute('aria-invalid');
    };

    button.onclick = () => {
        if (input.value.trim()) return next();
        clearTimeout(timer);
        timer = setTimeout(clear, 3000);
        hint.textContent = 'Please put your name to light your sky';
        input.setAttribute('aria-invalid', 'true');
        input.focus();
        if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
            input.animate({ translate: ['0', '-10px', '10px', '-6px', '6px', '0'] }, 400);
        }
    };
    input.oninput = clear;
    input.onkeydown = event => {
        if (event.key === 'Enter') button.click();
    };
};
if ($('start')) $('start').onclick = askName;

// ===== Share card: a tall story for phones =====
const onPhone = () => matchMedia('(pointer: coarse)').matches;
const wideCard = storyImage;

const toPicture = canvas => new Promise(done => canvas.toBlob(done, 'image/png'));

// 9:16, the shape of an Instagram story
async function tallCard() {
    const W = 1080, H = 1920;
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const g = canvas.getContext('2d');
    const sky = SCENES[currentSky];

    const fill = g.createLinearGradient(0, 0, 0, H);
    fill.addColorStop(0.1, sky.top);
    fill.addColorStop(1, sky.low);
    g.fillStyle = fill;
    g.fillRect(0, 0, W, H);

    const glow = g.createRadialGradient(540, 880, 40, 540, 880, 560);
    glow.addColorStop(0, '#ffb14a66');
    glow.addColorStop(1, '#ffb14a00');
    g.fillStyle = glow;
    g.fillRect(0, 0, W, H);

    g.fillStyle = '#ffe3a8';
    for (let i = 0; i < 90; i++) {
        g.globalAlpha = 0.15 + (i % 6) / 10;
        g.beginPath();
        g.arc((i * 197 + 40) % W, (i * 353 + 25) % H, 1 + (i % 4), 0, 7);
        g.fill();
    }
    g.globalAlpha = 1;

    const picture = new Image();
    picture.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(
        art({ shape: 'sky', color: 'orange', candle: 'gold' })
            .replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="600" height="646" ')
            .replace('viewBox="0 0 100 130"', 'viewBox="-15 -5 130 140"'));
    await picture.decode();
    const place = (x, y, width, alpha) => {
        g.globalAlpha = alpha;
        g.drawImage(picture, x - width / 2, y - width * 0.54, width, width * 1.077);
        g.globalAlpha = 1;
    };
    place(160, 700, 190, 0.6);
    place(930, 1090, 220, 0.7);
    place(540, 880, 660, 1);

    const write = (text, y, font, color) => {
        g.textAlign = 'center';
        g.font = font + ' Quicksand, sans-serif';
        g.fillStyle = color;
        g.fillText(text, 540, y, 940);
    };
    write('L I W A N A G   2 0 2 7', 230, '700 30px', '#ffd166');
    write(owner + '’s', 370, '500 112px', '#fff4dc');
    write('lantern sky', 465, '300 80px', '#fff4dc');
    write('Send me a little light', 1335, '500 52px', '#fff4dc');
    write(location.host, 1480, '36px', '#c5cdea');
    return toPicture(canvas);
}

storyImage = () => onPhone() ? tallCard() : wideCard();

if (!friendSlug) {
    const openCard = $('link').onclick;
    $('link').onclick = () => {
        openCard();
        const chip = document.createElement('button');
        chip.id = 'codeChip';
        chip.innerHTML = '<span>Shared link code</span><b></b><em>Copy</em>';
        chip.querySelector('b').textContent = slug;
        const word = chip.querySelector('em');
        word.setAttribute('aria-live', 'polite');
        let timer;
        chip.onclick = async () => {
            await navigator.clipboard.writeText(slug);
            clearTimeout(timer);
            word.textContent = 'Copied ✓';
            chip.classList.add('copied');
            timer = setTimeout(() => {
                word.textContent = 'Copy';
                chip.classList.remove('copied');
            }, 2000);
        };
        $('story').before(chip);

        if (onPhone()) {
            $('save').hidden = false;
            $('save').innerHTML = '<span aria-hidden="true">↓</span><small>Save image</small>';
        }
    };
}

// ===== Lantern maker: tabs, own color picker, better surprise, song discs =====
const el = (tag, cls, text) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined) node.textContent = text;
    return node;
};
const press = (cls, label, onclick) => {
    const b = el('button', cls, label);
    b.type = 'button';
    b.onclick = onclick;
    return b;
};

const TABS = ['shape', 'color', 'candle', 'pattern', 'tassel'];
const MARKS = { plain: '○', stars: '✦', flowers: '✿', hearts: '♥', moons: '☾', sparkles: '❉', snow: '❄\uFE0E', notes: '♫', suns: '☼' };
const TASSELS = ['#c9362b', '#d9a52b', '#e35d9d', '#8a6bd1', '#2a9d9a', '#4f86d9', '#fff4dc'];
let makerTab = 'shape', picking = null;

// ----- color math -----
const toHex = (h, s, v) => '#' + [5, 3, 1].map(n => {
    const k = (n + h / 60) % 6;
    return Math.round(255 * v * (1 - s * Math.max(0, Math.min(k, 4 - k, 1)))).toString(16).padStart(2, '0');
}).join('');
const toHsv = hex => {
    const [r, g, b] = rgb(hex.slice(1)).map(n => n / 255);
    const max = Math.max(r, g, b), d = max - Math.min(r, g, b);
    const h = !d ? 0 : max === r ? ((g - b) / d + 6) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
    return [h * 60, max ? d / max : 0, max];
};
const shown = key => /^#/.test(pick[key] || '') ? pick[key] : (key === 'color' ? C[pick.color] : key === 'candle' ? F[pick.candle] : '#c9362b');

function picker(key) {
    const before = pick[key];
    let [h, s, v] = toHsv(shown(key));
    const box = el('div', 'picker');
    box.innerHTML = `<div class="sv" tabindex="0" role="application" aria-label="Shade. Use the arrow keys"><i></i></div>
        <input class="hue" type="range" min="0" max="359" aria-label="Hue">
        <div class="codes"><span class="dotc"></span>
            <label class="hex">HEX<input maxlength="7" spellcheck="false"></label>
            <label>R<input inputmode="numeric" maxlength="3"></label>
            <label>G<input inputmode="numeric" maxlength="3"></label>
            <label>B<input inputmode="numeric" maxlength="3"></label></div>
        <div class="pickfoot"><span class="about"><b></b><a></a></span></div>`;
    const find = q => box.querySelector(q);
    const sv = find('.sv'), hue = find('.hue'), [hex, r, g, b] = box.querySelectorAll('.codes input');

    const paint = (typing) => {
        const value = toHex(h, s, v);
        sv.style.backgroundColor = toHex(h, 1, 1);
        sv.firstChild.style.left = s * 100 + '%';
        sv.firstChild.style.top = (1 - v) * 100 + '%';
        hue.value = h;
        find('.dotc').style.background = value;
        find('.pickfoot b').textContent = colorName(value).replace(/ \(.*/, '');
        const link = find('.about a');
        link.textContent = `${value.toUpperCase()} · RGB ${rgb(value.slice(1)).join(', ')}`;
        if (typing !== hex) hex.value = value.toUpperCase();
        rgb(value.slice(1)).forEach((n, i) => { if (typing !== [r, g, b][i]) [r, g, b][i].value = n; });
    };
    const use = typing => {
        paint(typing);
        pick[key] = toHex(h, s, v);
        $('prev').innerHTML = art(pick);
    };
    const drag = e => {
        const area = sv.getBoundingClientRect(), limit = n => Math.max(0, Math.min(1, n));
        s = limit((e.clientX - area.left) / area.width);
        v = 1 - limit((e.clientY - area.top) / area.height);
        use();
    };
    sv.onpointerdown = e => { sv.setPointerCapture(e.pointerId); drag(e); };
    sv.onpointermove = e => { if (sv.hasPointerCapture(e.pointerId)) drag(e); };
    sv.onkeydown = e => {
        const move = { ArrowLeft: [-.05, 0], ArrowRight: [.05, 0], ArrowUp: [0, .05], ArrowDown: [0, -.05] }[e.key];
        if (!move) return;
        e.preventDefault();
        s = Math.max(0, Math.min(1, s + move[0]));
        v = Math.max(0, Math.min(1, v + move[1]));
        use();
    };
    hue.oninput = () => { h = +hue.value; use(); };
    hex.oninput = () => {
        const found = hex.value.trim().match(/^#?([0-9a-f]{6})$/i);
        if (found) { [h, s, v] = toHsv('#' + found[1]); use(hex); }
    };
    [r, g, b].forEach(input => input.oninput = () => {
        const parts = [r, g, b].map(i => Math.max(0, Math.min(255, parseInt(i.value, 10) || 0)));
        [h, s, v] = toHsv('#' + parts.map(n => n.toString(16).padStart(2, '0')).join(''));
        use(input);
    });

    const close = () => { picking = null; options(); };
    find('.pickfoot').append(
        press('soft', 'Cancel', () => { pick[key] = before; close(); }),
        press('main', 'Done', close));
    paint();
    return box;
}

// ----- the five tabs -----
// the little tiles keep one plain look, so only the big preview changes
const PLAIN = { shape: 'round', color: 'orange', candle: 'orange', pattern: 'plain', tassel: 'none' };
function swatches(key, list) {
    const row = el('div', 'swatches');
    list.forEach(([value, color]) => {
        const b = press('swatch', '', () => { pick[key] = value; options(); });
        b.style.background = color;
        b.setAttribute('aria-label', value[0] === '#' ? colorName(value) : value);
        b.setAttribute('aria-pressed', (pick[key] || '#c9362b') === value);
        row.append(b);
    });
    const own = press('swatch own', '+', () => { picking = key; options(); });
    own.setAttribute('aria-label', 'Make your own color');
    own.setAttribute('aria-pressed', /^#/.test(pick[key] || '') && !list.some(x => x[0] === pick[key]));
    row.append(own);
    return row;
}

function tiles(key, icon) {
    const row = el('div', 'tiles ' + key);
    O[key].forEach(value => {
        const b = press('tile', '', () => { pick[key] = value; options(); });
        const picture = el('span');
        picture.innerHTML = icon(value);
        b.append(picture, el('small', '', value));
        b.setAttribute('aria-pressed', pick[key] === value);
        row.append(b);
    });
    return row;
}

// the design every lantern starts with
const START = { shape: 'sky', color: 'orange', candle: 'orange', pattern: 'plain', tassel: 'none' };

// shows “Back to original” whenever the lantern is not the starting one
function showUndo() {
    const changed = Object.keys(START).some(key => pick[key] !== START[key]);
    if (!changed) return;
    $('prev').append(press('undo', 'Back to original', () => {
        pick = { ...START };
        picking = null;
        options();
    }));
}

options = () => {
    $('prev').innerHTML = art(pick);
    showUndo();
    if (picking) return $('opts').replaceChildren(picker(picking));

    const bar = el('div', 'tabs');
    TABS.forEach(name => {
        const b = press('tab', name, () => { makerTab = name; options(); });
        b.setAttribute('aria-pressed', makerTab === name);
        bar.append(b);
    });

    const pane = el('div', 'pane');
    if (makerTab === 'shape') pane.append(tiles('shape', shape => art({ ...PLAIN, shape })));
    if (makerTab === 'color') pane.append(swatches('color', Object.entries(C)));
    if (makerTab === 'candle') pane.append(swatches('candle', Object.entries(F)));
    if (makerTab === 'pattern') pane.append(tiles('pattern', p => MARKS[p]));
    if (makerTab === 'tassel') {
        pane.append(tiles('tassel', tassel => art({ ...PLAIN, tassel })));
        if (pick.tassel !== 'none') pane.append(swatches('tc', TASSELS.map(c => [c, c])));
    }
    $('opts').replaceChildren(bar, pane);
};

// ----- Surprise me: a fresh design every time, with colors that go together -----
const SEEN = 'liwanag_surprises';
const bags = {};
// deals every choice once before any comes around again
const deal = (key, items, last) => {
    if (!bags[key]?.length) bags[key] = [...items].sort(() => Math.random() - .5);
    if (bags[key].length > 1 && bags[key].at(-1) === last) bags[key].reverse();
    return bags[key].pop();
};

const MOODS = [
    ['Ruby', 'Ember', 'Scarlet'], ['Amber', 'Sunset', 'Honey'], ['Golden', 'Sunlit', 'Marigold'],
    ['Spring', 'Meadow', 'Lime'], ['Jade', 'Emerald', 'Forest'], ['Lagoon', 'Sea glass', 'Aqua'],
    ['Sky', 'Ocean', 'Azure'], ['Midnight', 'Sapphire', 'Twilight'], ['Violet', 'Amethyst', 'Dreamy'],
    ['Plum', 'Orchid', 'Mystic'], ['Rose', 'Berry', 'Blush'], ['Cherry', 'Coral', 'Fiesta']
];
const ENDINGS = {
    plain: ['glow', 'dawn', 'light'], stars: ['wish', 'sky', 'sparkle'], flowers: ['garden', 'bloom', 'petals'],
    hearts: ['love', 'embrace', 'promise'], moons: ['night', 'dream', 'moon'], sparkles: ['magic', 'shimmer', 'burst'],
    snow: ['frost', 'snowfall', 'winter'], notes: ['song', 'melody', 'serenade'], suns: ['sunrise', 'warmth', 'day']
};
let lastHue = Math.random() * 360;

$('rand').onclick = () => {
    let seen = [];
    try { seen = JSON.parse(localStorage.getItem(SEEN)) || []; } catch (e) {}

    const shape = deal('shape', O.shape, pick.shape);
    const pattern = deal('pattern', O.pattern, pick.pattern);
    let hue, sat, light, tassel, code, tries = 0;
    do {
        hue = (lastHue + 60 + Math.random() * 240) % 360; // clearly different from the last one
        sat = .42 + Math.random() * .45; // soft to rich
        light = .62 + Math.random() * .36; // deep to bright
        tassel = Math.random() < .85 ? rnd(['fringe', 'long', 'both']) : 'none';
        code = [shape, pattern, tassel, hue / 4 | 0, sat * 10 | 0, light * 10 | 0].join('.');
    } while (seen.includes(code) && ++tries < 100);
    lastHue = hue;
    try { localStorage.setItem(SEEN, JSON.stringify([...seen, code].slice(-2000))); } catch (e) {}

    pick = {
        shape, pattern, tassel,
        color: toHex(hue, sat, light),
        candle: toHex(rnd([Math.random() * 60, 330 + Math.random() * 30, (hue + 25 + Math.random() * 40) % 360]), .45 + Math.random() * .4, 1),
        tc: toHex((hue + rnd([30, 120, 150, 180, 210, 240, 330]) + Math.random() * 20) % 360, .55 + Math.random() * .35, .8 + Math.random() * .2)
    };
    picking = null;
    options();

    const name = rnd(MOODS[hue / 30 | 0]) + ' ' + rnd(ENDINGS[pattern]);
    $('prev').append(el('em', 'look', name));
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
        $('prev').querySelector('svg').animate(
            [{ scale: '.6', rotate: '-12deg', opacity: .2 }, { scale: '1.08', rotate: '4deg' }, { scale: '1', rotate: '0deg', opacity: 1 }], 500);
    }
};

// ----- close with an X -----
$('rand').textContent = 'Surprise me';
$('go').textContent = 'Write message →';
$('prevStep').textContent = '← Design';
$('cancel').textContent = '✕';
$('cancel').setAttribute('aria-label', 'Close');
const closeMaker = () => {
    $('make').classList.add('bye');
    setTimeout(() => {
        $('make').close();
        $('make').classList.remove('bye');
    }, 220);
};
$('cancel').onclick = closeMaker;
$('make').oncancel = e => { e.preventDefault(); closeMaker(); };

// ----- message screen: one question at a time -----
const writing = ['a', 'b', 'c'];
const writeBar = el('div', 'tabs');
let writeAt = 0;
const markFilled = () => [...writeBar.children].forEach((b, i) => b.classList.toggle('filled', !!$(writing[i]).value.trim()));
const writeTab = n => {
    writeAt = n;
    writing.forEach((id, i) => {
        $(id).closest('label').hidden = i !== n;
        writeBar.children[i].setAttribute('aria-pressed', i === n);
    });
    markFilled();
    showCount();
};
// characters in all three boxes together
// only used if no other file already provides chars()
if (typeof chars !== 'function') window.chars = () => ['a', 'b', 'c'].reduce((sum, id) => sum + $(id).value.length, 0);
function showCount() {
    const total = chars();
    $('count').textContent = `${total.toLocaleString()} / 4,000 characters`;
    $('count').style.color = total > 4000 ? '#ff9d94' : '';
}
writing.forEach(id => $(id).addEventListener('input', showCount));
['Moment', 'Message', 'Resolution'].forEach((name, i) => writeBar.append(press('tab', name, () => { writeTab(i); $(writing[i]).focus(); })));
$('a').closest('label').before(writeBar);
writing.forEach(id => $(id).addEventListener('input', markFilled));
$('n').placeholder = 'Name or “Anonymous”';
$('a').placeholder = 'The moment with you I won’t forget…';
$('b').placeholder = 'I just want to tell you that…';
$('c').placeholder = 'This 2027, I promise you…';

// footers and the song area
const designFoot = el('div', 'foot');
designFoot.append($('rand'), $('go'));
$('s1').append(designFoot);

const songBox = el('div', 'songbox');
$('q').closest('label').before(songBox);
songBox.append($('q').closest('label'), $('hits'), $('chosen'));
$('q').placeholder = 'Search a song or artist';
$('q').autocomplete = 'off';

const writeFoot = el('div', 'foot');
writeFoot.append($('prevStep'), $('send'));
$('s2').append(writeFoot);

const openMaker = $('add').onclick;
$('add').onclick = () => {
    makerTab = 'shape';
    picking = null;
    openMaker();
    writeTab(0);
};

// ----- real album covers from Apple's song search -----
// a cover is used only when the song, artist and album all match
const ALBUMS = {
    'Circles': /^hollywood.s bleeding/i,
    'Perfect': /^(÷|divide)/i,
    'Yellow': /^parachutes/i,
    'Tadhana': /^capacities/i,
    'Enchanted': /^speak now(?!.*taylor)/i,
    'Golden Hour': /^(this is what|golden hour)/i,
    'Photograph': /^(x|×)( |$)/i,
    'Count on Me': /^doo-wops/i,
    'A Thousand Years': /breaking dawn/i
};
const covers = new Map();
let lookups = 0;

function findCover([title, artist]) {
    const album = ALBUMS[title];
    if (!album) return Promise.resolve(null);
    if (!covers.has(title)) {
        covers.set(title, new Promise(done => {
            const name = 'liwanagCover' + lookups++, script = document.createElement('script');
            const finish = hit => {
                clearTimeout(timer);
                script.remove();
                window[name] = () => {};
                if (!hit) covers.delete(title); // try again next time
                done(hit);
            };
            const timer = setTimeout(finish, 8000, null);
            const plain = s => String(s).toLowerCase().replace(/[^a-z0-9]/g, '');
            window[name] = data => {
                const hit = data.results.find(r => plain(r.trackName).startsWith(plain(title))
                    && (plain(r.artistName).includes(plain(artist)) || (title === 'Tadhana' && r.artistName === 'UDD'))
                    && album.test(r.collectionName));
                finish(hit ? { img: hit.artworkUrl100.replace('100x100', '200x200'), link: hit.trackViewUrl } : null);
            };
            script.onerror = () => finish(null);
            script.src = 'https://itunes.apple.com/search?media=music&entity=song&limit=50&country=PH&callback='
                + name + '&term=' + encodeURIComponent(title + ' ' + artist);
            document.head.append(script);
        }));
    }
    return covers.get(title);
}

// ----- songs with a disc -----
const disc = ([title, artist]) => {
    const hue = [...title + artist].reduce((n, ch) => (n * 31 + ch.charCodeAt(0)) % 360, 0);
    const d = el('span', 'disc');
    d.setAttribute('aria-hidden', 'true');
    const middle = el('i', '', title[0]);
    middle.style.background = `linear-gradient(135deg, hsl(${hue} 80% 65%), hsl(${(hue + 60) % 360} 70% 45%))`;
    d.append(middle);
    findCover([title, artist]).then(hit => {
        if (!hit) return; // keep the letter disc
        middle.textContent = '';
        middle.style.background = `url("${hit.img}") center / cover`;
        d.classList.add('cover');
    });
    return d;
};
const plainCard = card;
card = (s, remove) => {
    const box = plainCard(s, remove);
    box.firstChild.replaceWith(disc(s));
    box.classList.add('songcard');
    findCover(s).then(hit => {
        if (!hit) return;
        const store = el('a', 'store', 'Apple Music ↗');
        store.href = hit.link;
        store.target = '_blank';
        store.rel = 'noopener';
        box.lastChild.before(store);
    });
    return box;
};
$('q').oninput = () => {
    const q = $('q').value.trim().toLowerCase();
    if (!q) return $('hits').replaceChildren();
    const found = SONGS.filter(s => s.join(' ').toLowerCase().includes(q));
    $('hits').replaceChildren(...(found.length ? found.map(s => {
        const b = press('hit', '', () => setSong(s));
        const words = el('span');
        words.append(el('b', '', s[0]), el('small', '', s[1]));
        b.append(disc(s), words);
        return b;
    }) : [el('p', 'nohit', 'No songs found yet. Try another word.')]));
};

// ===== One lantern per friend: delete the old one first =====
if (friendSlug) {
    const startMaking = $('add').onclick;
    const read = (name, empty) => JSON.parse(localStorage.getItem(name + friendSlug) || empty);

    $('add').onclick = async () => {
        if (document.querySelector('.card-pop')) return;
        const sent = read('liwanag_mine_', '[]');
        if (!sent.length) return startMaking();

        // it may have been deleted already, so ask the sky
        const { data, error } = await db.rpc('sky_designs', { p_slug: friendSlug });
        if (error) {
            $('note').textContent = 'Could not check your lantern. Try again.';
            return;
        }
        const id = sent.find(x => data.some(row => row.id === x));
        if (id === undefined) return startMaking();
        if (document.querySelector('.card-pop')) return;

        const box = popup(`<h2>You already sent a lantern</h2>
            <p>Delete it for good to make a new one.</p>
            <button class="danger">Delete my lantern</button>
            <button class="keep">Keep it</button>`);
        box.querySelector('.keep').onclick = () => box.close();
        box.querySelector('.danger').onclick = async event => {
            event.target.disabled = true;
            const token = read('liwanag_tokens_', '{}')[id];
            const result = token && await db.rpc('delete_lantern', { p_id: id, p_token: token });
            if (!result || result.error || !result.data) {
                box.querySelector('p').textContent = 'This lantern couldn’t be deleted.';
                event.target.disabled = false;
                return;
            }
            localStorage.setItem('liwanag_mine_' + friendSlug, JSON.stringify(sent.filter(x => x !== id)));
            box.close();
            await startMaking();
            // clear the deleted lantern from the sky behind
            $('crowd')?.lastChild.replaceChildren();
            showCrowd();
        };
    };
}
// ===== Songs: live search, preview, favorite part =====
const player = new Audio();
let playing = null; // the song card that owns the sound

// only trust addresses from Apple or Spotify
const fromHost = (url, ...hosts) => {
    try {
        const u = new URL(url);
        return u.protocol === 'https:' && hosts.some(h => u.hostname === h || u.hostname.endsWith('.' + h)) ? u.href : '';
    } catch (e) {
        return '';
    }
};
const songLink = url => fromHost(url, 'music.apple.com', 'itunes.apple.com', 'open.spotify.com');

function stopSong() {
    player.pause();
    if (playing) {
        playing.button.textContent = '▶';
        playing.box.classList.remove('on');
    }
    playing = null;
}

player.ontimeupdate = () => {
    if (!playing) return;
    // stop when the card is closed or hidden, loop inside the chosen part
    if (!playing.box.isConnected || !playing.box.offsetParent) return stopSong();
    const { start = 0, len = 30 } = playing.info;
    if (player.currentTime >= start + len || player.currentTime < start - 1) player.currentTime = start;
};
player.onended = () => {
    if (!playing) return;
    player.currentTime = playing.info.start || 0;
    player.play().catch(stopSong);
};

function playSong(box, button, info) {
    stopSong();
    playing = { box, button, info };
    player.src = info.preview;
    player.currentTime = info.start || 0;
    button.textContent = '❚❚';
    box.classList.add('on'); // spins the disc
    // some phones wait for a second tap; a replaced play request is not a failure
    player.play().catch(error => { if (error.name !== 'AbortError' && playing?.button === button) stopSong(); });
}

function trimmer(info, replay) {
    const box = el('div', 'trim');
    box.innerHTML = `<div class="wave" aria-hidden="true">${Array.from({ length: 40 }, (_, i) =>
            `<i style="height:${30 + (i * 37) % 70}%"></i>`).join('')}</div>
        <label>Starts at <b></b><input type="range" min="0" step="1"></label>
        <label>Length <b></b><input type="range" min="5" max="30" step="1"></label>`;
    const [start, len] = box.querySelectorAll('input');
    const [startText, lenText] = box.querySelectorAll('b');
    const paint = () => {
        start.max = 30 - info.len;
        start.value = info.start;
        len.value = info.len;
        startText.textContent = '0:' + String(info.start).padStart(2, '0');
        lenText.textContent = info.len + ' seconds';
        box.querySelectorAll('.wave i').forEach((bar, i) => {
            const at = i * 30 / 40;
            bar.classList.toggle('on', at >= info.start && at < info.start + info.len);
        });
    };
    start.oninput = () => { info.start = +start.value; paint(); };
    len.oninput = () => { info.len = +len.value; info.start = Math.min(info.start, 30 - info.len); paint(); };
    start.onchange = len.onchange = replay;
    paint();
    return box;
}

const oldCard = card;
card = (s, remove) => {
    const info = s[2];
    if (!info) return oldCard(s, remove); // songs sent before this update
    const box = el('div', 'track');
    const top = el('div', 'track-top');
    const cover = el('span', 'track-cover', '♪');
    const img = fromHost(info.img, 'mzstatic.com');
    if (img) {
        cover.textContent = '';
        cover.style.backgroundImage = `url("${img}")`;
    }
    const words = el('span', 'track-words');
    words.append(el('b', '', s[0]), el('small', '', s[1]));
    cover.classList.add('vinyl');
    const link = songLink(info.link);
    const stores = el('span', 'stores');
    const store = (label, href) => {
        const a = el('a', '', label + ' ↗');
        a.href = href;
        a.target = '_blank';
        a.rel = 'noopener';
        stores.append(a);
    };
    const onSpotify = link.includes('open.spotify.com');
    if (link) store(onSpotify ? 'Spotify' : 'Apple Music', link);
    // Spotify has no direct match here, so this opens its search for the song
    if (info.preview) store('Find on Spotify', 'https://open.spotify.com/search/' + encodeURIComponent(s[0] + ' ' + s[1]));
    words.append(stores);
    top.append(cover, words);
    box.append(top);

    if (fromHost(info.preview, 'apple.com')) {
        const button = press('track-play', '▶', () => {
            if (playing?.button === button) stopSong();
            else playSong(box, button, info);
        });
        button.setAttribute('aria-label', 'Play or pause ' + s[0]);
        top.append(button);
        if (remove) {
            box.append(trimmer(info, () => playSong(box, button, info)));
            // starts by itself right after the song is tapped
            playSong(box, button, info);
        }
    }
    if (remove) box.append(press('track-remove', 'Change song', () => { stopSong(); remove(); }));
    return box;
};

// Apple's search, asked directly from the page
let asked = 0;
const askApple = (term, country) => new Promise(done => {
    const name = 'liwanagSearch' + asked++, script = document.createElement('script');
    const finish = list => {
        clearTimeout(timer);
        script.remove();
        window[name] = () => {};
        done(list);
    };
    const timer = setTimeout(finish, 8000, null);
    window[name] = data => finish(data.results);
    script.onerror = () => finish(null);
    script.src = `https://itunes.apple.com/search?media=music&entity=song&limit=8&country=${country}&callback=${name}&term=${encodeURIComponent(term)}`;
    document.head.append(script);
});

let typing, latest = 0;
$('q').oninput = () => {
    clearTimeout(typing);
    const term = $('q').value.trim();
    const mine = ++latest;
    const note = text => $('hits').replaceChildren(el('p', 'nohit', text));
    if (term.length < 2) return $('hits').replaceChildren();

    // a pasted link is the backup when a song can't be found
    if (/^https?:\/\//i.test(term)) {
        const link = songLink(term);
        if (!link) return note('Paste a Spotify or Apple Music link.');
        const from = link.includes('spotify') ? 'Spotify' : 'Apple Music';
        const b = press('hit', 'Use this ' + from + ' link', () => setSong(['A song for you', 'Open it on ' + from, { link }]));
        return $('hits').replaceChildren(b);
    }

    note('Searching…');
    typing = setTimeout(async () => {
        let found = await askApple(term, 'PH');
        if (found && !found.length) found = await askApple(term, 'US');
        if (mine !== latest) return; // they typed something newer
        if (!found) return note('Search didn’t load. Try again, or paste a song link.');
        if (!found.length) return note('Not found. Paste a Spotify or Apple Music link.');
        $('hits').replaceChildren(...found.map(r => {
            const b = press('hit', '', () => setSong([r.trackName, r.artistName, {
                img: r.artworkUrl100, preview: r.previewUrl, link: r.trackViewUrl, start: 0, len: 15
            }]));
            const cover = el('span', 'track-cover');
            cover.style.backgroundImage = `url("${fromHost(r.artworkUrl100, 'mzstatic.com')}")`;
            cover.classList.add('vinyl');
            const words = el('span', 'track-words');
            words.append(el('b', '', r.trackName), el('small', '', r.artistName));
            b.append(cover, words);
            return b;
        }));
    }, 450);
};
$('q').placeholder = 'Search a song, or paste a link';
['make', 'read'].forEach(id => $(id).addEventListener('close', stopSong));

// ----- drag-the-waveform picker -----
const LENGTHS = [5, 10, 15, 20, 25, 30];

// reads the clip to draw its real waves and find its liveliest parts
const studied = new Map();
function study(url) {
    if (!studied.has(url)) {
        studied.set(url, (async () => {
            const data = await (await fetch(url)).arrayBuffer();
            const audio = await new OfflineAudioContext(1, 1, 44100).decodeAudioData(data);
            const samples = audio.getChannelData(0), size = Math.floor(samples.length / 90);
            const loud = Array.from({ length: 90 }, (_, i) => {
                let sum = 0;
                for (let j = i * size; j < (i + 1) * size; j += 20) sum += samples[j] ** 2;
                return Math.sqrt(sum / (size / 20));
            });
            const top = Math.max(...loud) || 1;
            const each = audio.duration / 90, span = Math.max(1, Math.round(5 / each));
            const ranked = loud.slice(0, 91 - span)
                .map((_, i) => ({ at: i * each, power: loud.slice(i, i + span).reduce((a, b) => a + b, 0) }))
                .sort((a, b) => b.power - a.power);
            const dots = [];
            for (const part of ranked) {
                if (dots.length < 3 && part.power > 0 && dots.every(d => Math.abs(d - part.at) > 6)) dots.push(part.at);
            }
            return { heights: loud.map(v => 15 + 85 * v / top), dots };
        })().catch(() => null)); // keep the decorative waves if it can't be read
    }
    return studied.get(url);
}
trimmer = (info, replay) => {
    const box = el('div', 'trim');
    const bars = Array.from({ length: 90 }, (_, i) =>
        `<i style="height:${22 + Math.round(Math.abs(Math.sin(i * 1.7) * Math.cos(i * 0.45)) * 78)}%"></i>`).join('');
    box.innerHTML = `<div class="trim-top">
            <button type="button" class="secs" aria-label="Choose the length" aria-expanded="false"></button>
            <div class="line"><i></i></div>
            <span class="range"></span>
        </div>
        <div class="choices" hidden></div>
        <div class="strip" tabindex="0" role="slider" aria-label="Starting second" aria-valuemin="0">
            <div class="track-wave">${bars}</div>
            <div class="window"><i></i></div>
        </div>
        <small>Drag the waves to your favorite part</small>`;
    const find = q => box.querySelector(q);
    const strip = find('.strip'), wave = find('.track-wave'), win = find('.window'), secs = find('.secs');
    const clock = n => '0:' + String(Math.round(n)).padStart(2, '0');
    const limit = n => Math.max(0, Math.min(30 - info.len, n));
    const perSecond = () => (strip.clientWidth * 0.5) / info.len; // the window is half the strip

    const paint = () => {
        const px = perSecond(), left = strip.clientWidth * 0.25;
        wave.style.width = 30 * px + 'px';
        wave.style.transform = `translateX(${left - info.start * px}px)`;
        secs.textContent = info.len;
        find('.range').textContent = `${clock(info.start)} – ${clock(info.start + info.len)}`;
        find('.line i').style.cssText = `left:${info.start / 30 * 100}%;width:${info.len / 30 * 100}%`;
        strip.setAttribute('aria-valuemax', 30 - info.len);
        strip.setAttribute('aria-valuenow', Math.round(info.start));
    };
    let moved = false;
    const settle = () => { moved = true; info.start = Math.round(info.start); paint(); replay(); };

    let from = null;
    strip.onpointerdown = e => { moved = true; from = { x: e.clientX, start: info.start }; strip.setPointerCapture(e.pointerId); };
    strip.onpointermove = e => {
        if (!from) return;
        info.start = limit(from.start - (e.clientX - from.x) / perSecond());
        paint();
    };
    strip.onpointerup = strip.onpointercancel = () => { if (from) { from = null; settle(); } };
    strip.onkeydown = e => {
        const step = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
        if (!step) return;
        e.preventDefault();
        info.start = limit(info.start + step);
        settle();
    };
    const choices = find('.choices');
    const open = show => {
        choices.hidden = !show;
        secs.setAttribute('aria-expanded', show);
    };
    LENGTHS.forEach(n => choices.append(press('choice', n + 's', () => {
        info.len = n;
        info.start = limit(info.start);
        [...choices.children].forEach(c => c.setAttribute('aria-pressed', c.textContent === n + 's'));
        open(false);
        settle();
    })));
    [...choices.children].forEach(c => c.setAttribute('aria-pressed', c.textContent === info.len + 's'));
    secs.onclick = () => open(choices.hidden);

    study(info.preview).then(result => {
        if (!result) return;
        box.querySelectorAll('.track-wave i').forEach((bar, i) => bar.style.height = result.heights[i] + '%');
        if (!moved) {
            // the loudest stretch of the chosen length is usually the chorus
            const span = Math.min(90, info.len * 3);
            const power = at => result.heights.slice(at, at + span).reduce((a, b) => a + b, 0);
            let best = 0;
            for (let at = 1; at + span <= 90; at++) if (power(at) > power(best)) best = at;
            info.start = Math.round(limit(best / 3));
            paint();
            if (playing?.info === info) player.currentTime = info.start;
        }
        result.dots.forEach(at => {
            const dot = press('hot', '', () => { info.start = limit(at); settle(); });
            dot.style.left = at / 30 * 100 + '%';
            dot.setAttribute('aria-label', 'Jump to a lively part at second ' + Math.round(at));
            find('.line').append(dot);
        });
        if (result.dots.length) find('small').textContent = 'Drag the waves, or tap a dot for a lively part';
    });

    // the gold fill follows the music inside the window
    let shown = false;
    const follow = () => {
        if (box.isConnected) shown = true;
        else if (shown) return;
        const mine = playing?.info === info;
        const part = mine ? (player.currentTime - info.start) / info.len : 0;
        win.firstChild.style.width = Math.max(0, Math.min(1, part)) * 100 + '%';
        requestAnimationFrame(follow);
    };
    new ResizeObserver(paint).observe(strip);
    requestAnimationFrame(follow);
    return box;
};

// ===== Animated skies: Lavender dusk and Lantern harbor =====
// "fireworks" keeps its key, so existing Fireworks skies get the new look.
(() => {
    // same seed, same scene, even after a repaint
    const seeded = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const layer = (w, h, dpr) => {
        const c = document.createElement('canvas');
        c.width = Math.max(1, Math.round(w * dpr));
        c.height = Math.max(1, Math.round(h * dpr));
        const g = c.getContext('2d');
        g.scale(dpr, dpr);
        return [c, g];
    };
    const gradient = (g, y0, y1, stops) => {
        const f = g.createLinearGradient(0, y0, 0, y1);
        stops.forEach(([at, color]) => f.addColorStop(at, color));
        return f;
    };
    const glow = (g, x, y, r, color) => {
        const f = g.createRadialGradient(x, y, 0, x, y, r);
        f.addColorStop(0, color);
        f.addColorStop(1, color.slice(0, 7) + '00');
        g.fillStyle = f;
        g.fillRect(x - r, y - r, r * 2, r * 2);
    };
    const shape = (g, color, points) => {
        g.fillStyle = color;
        g.beginPath();
        points.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y));
        g.closePath();
        g.fill();
    };

    // a paper lantern with its halo, drawn once and reused
    function lanternSprite(hot, mid, edge) {
        const [c, g] = layer(160, 190, 1);
        glow(g, 80, 100, 78, '#ff9a3c66');
        const body = () => {
            g.beginPath();
            g.moveTo(58, 62);
            g.quadraticCurveTo(80, 52, 102, 62);
            g.quadraticCurveTo(110, 96, 100, 134);
            g.quadraticCurveTo(80, 140, 60, 134);
            g.quadraticCurveTo(50, 96, 58, 62);
        };
        body();
        g.fillStyle = gradient(g, 56, 138, [[0, edge], [0.55, mid], [1, hot]]);
        g.fill();
        g.save();
        g.clip();
        glow(g, 80, 124, 36, '#fffbe6ee');
        const side = g.createLinearGradient(52, 0, 108, 0);
        side.addColorStop(0, '#5a150070');
        side.addColorStop(0.35, '#5a150000');
        side.addColorStop(0.65, '#5a150000');
        side.addColorStop(1, '#5a150070');
        g.fillStyle = side;
        g.fillRect(50, 50, 60, 95);
        g.strokeStyle = '#7a2a0840';
        [70, 90].forEach(x => { g.beginPath(); g.moveTo(x, 58); g.lineTo(x, 138); g.stroke(); });
        g.restore();
        g.fillStyle = '#8a3d12';
        g.fillRect(64, 134, 32, 3);
        return c;
    }

    // tiered castle with lit windows; (x, y) is the middle of its base
    function castle(g, x, y, size, color, light, seed) {
        const r = seeded(seed);
        const tower = (dx, w, h) => {
            const left = x + dx * size - w * size / 2, wide = w * size, top = y - h * size;
            g.fillStyle = color;
            g.fillRect(left, top, wide, h * size);
            g.fillRect(left - wide * 0.1, top, wide * 1.2, size * 0.025);
            shape(g, color, [[left - wide * 0.14, top], [left + wide / 2, top - wide * 1.7], [left + wide * 1.14, top]]);
            g.fillRect(left + wide / 2 - 0.5, top - wide * 1.7 - size * 0.05, 1, size * 0.06);
            g.fillStyle = light;
            for (let wy = top + size * 0.05; wy < y - size * 0.05; wy += size * 0.075) {
                for (let wx = left + wide * 0.2; wx < left + wide * 0.75; wx += wide * 0.34) {
                    if (r() > 0.45) g.fillRect(wx, wy, Math.max(1, wide * 0.13), Math.max(1.5, size * 0.024));
                }
            }
        };
        tower(-0.42, 0.11, 0.3);
        tower(0.4, 0.12, 0.34);
        tower(-0.24, 0.15, 0.44);
        tower(0.22, 0.14, 0.5);
        tower(0, 0.2, 0.68);
        tower(-0.11, 0.09, 0.62);
        tower(0.12, 0.08, 0.4);
        g.fillStyle = color;
        g.fillRect(x - size * 0.52, y - size * 0.15, size * 1.04, size * 0.15);
        for (let i = 0; i < 17; i++) g.fillRect(x - size * 0.52 + i * size * 0.063, y - size * 0.175, size * 0.034, size * 0.03);
        g.fillStyle = light;
        for (let i = 0; i < 11; i++) {
            const wx = x - size * 0.45 + i * size * 0.088;
            g.beginPath();
            g.arc(wx, y - size * 0.07, size * 0.014, Math.PI, 0);
            g.fillRect(wx - size * 0.014, y - size * 0.07, size * 0.028, size * 0.035);
            g.fill();
        }
    }

    const hills = (g, w, base, height, color, seed) => {
        const r = seeded(seed), points = [[0, base]];
        for (let i = 0; i <= 14; i++) points.push([w * i / 14, base - height * (0.25 + r() * 0.75)]);
        points.push([w, base]);
        shape(g, color, points);
    };
    const bushes = (g, x, y, spread, size, color, seed) => {
        const r = seeded(seed);
        g.fillStyle = color;
        for (let i = 0; i < 40; i++) {
            g.beginPath();
            g.arc(x + (r() - 0.5) * spread, y - r() * size, size * (0.35 + r() * 0.5), 0, 7);
            g.fill();
        }
    };
    const stars = (g, w, h, count, seed) => {
        const r = seeded(seed);
        for (let i = 0; i < count; i++) {
            g.fillStyle = `rgba(255,240,230,${0.2 + r() * 0.6})`;
            g.fillRect(r() * w, r() * h, 1 + r(), 1 + r());
        }
    };

    // one boat: it rides the swell, mirrors in the water and swings its lamp
    function vessel(g, x, y, s, time, way, moving) {
        const swell = px => (Math.sin(px * 0.024 + time * 1.4) * 2.4 + Math.sin(px * 0.013 - time * 0.9) * 1.6) * s / 100;
        const rear = swell(x - way * s * 0.7), nose = swell(x + way * s * 0.7), lift = (rear + nose) / 2;
        // a sailing boat also raises its nose and nods with each push
        const tilt = Math.atan2(nose - rear, s * 1.4) + (moving ? -0.02 + Math.sin(time * 1.8) * 0.012 : 0);
        const line = s * 0.19; // where the hull meets the water
        const hull = () => {
            g.beginPath();
            g.moveTo(-s, -s * 0.3);
            g.quadraticCurveTo(-s * 0.72, -s * 0.02, -s * 0.3, s * 0.01);
            g.lineTo(s * 0.45, 0);
            g.quadraticCurveTo(s * 0.82, -s * 0.06, s * 0.94, -s * 0.42);
            g.quadraticCurveTo(s * 1.04, -s * 0.03, s * 0.62, s * 0.21);
            g.quadraticCurveTo(0, s * 0.34, -s * 0.62, s * 0.2);
            g.quadraticCurveTo(-s * 0.94, s * 0.02, -s, -s * 0.3);
        };
        const ripple = (alpha, width) => {
            g.strokeStyle = `rgba(226,180,255,${alpha})`;
            g.lineWidth = width;
        };
        g.save();
        g.translate(x, y);
        g.scale(way, 1); // face the way it is going

        // broken reflection, one slice at a time
        for (let i = 0; i < 10; i++) {
            g.save();
            g.beginPath();
            g.rect(-s * 1.5, line + i * s * 0.055, s * 3, s * 0.04);
            g.clip();
            g.translate(Math.sin(time * 1.6 + i * 0.9) * (0.6 + i * 0.45), line * 2 + lift * 0.5);
            g.scale(1, -1);
            g.rotate(tilt);
            hull();
            g.fillStyle = `rgba(3,2,10,${0.6 - i * 0.052})`;
            g.fill();
            g.restore();
        }
        if (moving) { // wake spreading behind
            for (let i = 0; i < 4; i++) {
                const age = (time * 0.4 + i / 4) % 1, at = -s * (0.8 + age * 1.9);
                ripple((1 - age) * 0.3, 1.2);
                [1, -0.35].forEach(side => {
                    g.beginPath();
                    g.moveTo(at, line + side * age * s * 0.24);
                    g.quadraticCurveTo(at + s * 0.18, line + side * age * s * 0.14, at + s * 0.36, line + side * age * s * 0.18);
                    g.stroke();
                });
            }
        } else { // slow rings around the resting boat
            for (let i = 0; i < 2; i++) {
                const age = (time * 0.22 + i / 2) % 1;
                ripple((1 - age) * 0.24, 1);
                g.beginPath();
                g.ellipse(0, line + s * 0.04, s * (0.85 + age * 0.75), s * (0.07 + age * 0.15), 0, 0, 7);
                g.stroke();
            }
            g.fillStyle = '#0b0614'; // mooring post and rope
            g.fillRect(-s * 1.36, -s * 0.34, s * 0.07, s * 0.56);
            g.strokeStyle = '#a5705a';
            g.lineWidth = 1.2;
            g.beginPath();
            g.moveTo(-s * 1.32, -s * 0.28);
            g.quadraticCurveTo(-s * 1.17, -s * 0.05 - lift, -s * 0.98, -s * 0.27 + lift);
            g.stroke();
        }

        g.save();
        g.translate(0, lift);
        g.rotate(tilt);
        hull();
        g.fillStyle = '#080510';
        g.fill();
        g.strokeStyle = '#d9785a';
        g.lineWidth = 1.5;
        g.stroke();
        g.save(); // the part under water looks softer
        hull();
        g.clip();
        g.fillStyle = '#2a1650aa';
        g.fillRect(-s * 1.2, line - lift, s * 2.4, s);
        g.restore();
        // lamp hanging from a hook: it sways, leans back when sailing and flickers
        g.beginPath();
        g.moveTo(s * 0.94, -s * 0.42);
        g.quadraticCurveTo(s * 0.92, -s * 0.66, s * 0.72, -s * 0.54);
        g.stroke();
        g.translate(s * 0.72, -s * 0.54);
        const swing = Math.sin(time * 2.2 + (moving ? 0 : 2)) * 0.32 - tilt * 2 + (moving ? 0.26 : 0);
        g.rotate(swing);
        const flicker = 1 + Math.sin(time * 9) * 0.07 + Math.sin(time * 23) * 0.05;
        glow(g, 0, s * 0.2, s * 0.62 * flicker, '#ffb14a80');
        g.beginPath();
        g.moveTo(0, 0);
        g.lineTo(0, s * 0.12);
        g.stroke();
        g.fillStyle = '#ffd27a';
        g.beginPath();
        g.ellipse(0, s * 0.2, s * 0.058, s * 0.085, 0, 0, 7);
        g.fill();
        g.fillStyle = '#fff6d5';
        g.beginPath();
        g.ellipse(0, s * 0.215, s * 0.025 * flicker, s * 0.04 * flicker, 0, 0, 7);
        g.fill();
        g.restore();

        // water lapping against the hull
        for (let i = 0; i < 2; i++) {
            ripple(0.28 - i * 0.1, 1);
            g.beginPath();
            for (let px = -s * (0.85 - i * 0.12); px <= s * (0.8 - i * 0.1); px += s * 0.08) {
                const py = line + i * s * 0.05 + lift * 0.35 + Math.sin(px * 0.09 - time * (moving ? 3 : 1.6) + i * 2) * s * 0.008;
                g.lineTo(px, py);
            }
            g.stroke();
        }
        // the lamp light shimmering on the water
        for (let i = 0; i < 8; i++) {
            const wide = s * (0.2 - i * 0.014) * (1 + Math.sin(time * 5 + i * 2) * 0.35);
            g.fillStyle = `rgba(255,190,100,${0.45 - i * 0.05})`;
            g.fillRect(s * 0.72 - wide / 2 + Math.sin(time * 2.2 + i * 0.8) * (3 + i), line + s * (0.12 + i * 0.075), wide, 2);
        }
        g.restore();
    }

    const LOOKS = {
        // purple dusk, clouds and three castle islands on still water
        fireworks: {
            label: 'Lavender dusk', top: '#0f1036', low: '#4a2a66', horizon: 0.7, mist: '#f0a8b8',
            water: ['#6d4c86', '#2b2158', '#0c0a22'], ripple: '255,178,120', seed: 41,
            lantern: ['#ffe9a8', '#ffa64d', '#d9582b'], extras: false,
            paint(g, w, h, y) {
                g.fillStyle = gradient(g, 0, y, [[0, '#0f1036'], [0.4, '#2d3274'], [0.68, '#6a5298'], [0.86, '#b8749f'], [1, '#e8a08f']]);
                g.fillRect(0, 0, w, y);
                stars(g, w, y * 0.6, w * h / 6000, 5);
                const r = seeded(17);
                // soft cloud banks, heavier near the edges so the words stay clear
                for (let bank = 0; bank < 11; bank++) {
                    const cx = bank % 2 ? w * (0.55 + r() * 0.5) : w * (r() * 0.45);
                    const cy = y * (0.18 + r() * 0.68), size = Math.min(w, 900) * (0.08 + r() * 0.09);
                    for (let i = 0; i < 16; i++) {
                        const px = cx + (r() - 0.5) * size * 3, py = cy + (r() - 0.5) * size * 0.5;
                        glow(g, px, py + size * 0.12, size * 0.55, '#e48fb01c');
                        glow(g, px, py, size * (0.35 + r() * 0.35), '#1d17464d');
                    }
                }
                const s = Math.min(h * 0.27, w * 0.34);
                [[0.14, 0.72, 61], [0.5, 0.46, 62], [0.85, 1, 63]].forEach(([at, k, seed]) => {
                    glow(g, w * at, y, s * k * 0.9, '#ffb06a40');
                    castle(g, w * at, y - s * k * 0.06, s * k, '#241a46', '#ffc875', seed);
                    bushes(g, w * at - s * k * 0.42, y, s * k * 0.35, s * k * 0.13, '#1a1336', seed + 5);
                    bushes(g, w * at + s * k * 0.45, y, s * k * 0.3, s * k * 0.1, '#1a1336', seed + 9);
                    shape(g, '#1a1336', [[w * at - s * k * 0.75, y], [w * at - s * k * 0.5, y - s * k * 0.09],
                        [w * at + s * k * 0.45, y - s * k * 0.1], [w * at + s * k * 0.8, y]]);
                });
            },
            front(g, w, h) {
                const r = seeded(29);
                [[0.03, 0.87, 1.3], [0.11, 0.93, 0.8], [0.95, 0.91, 1.1], [0.72, 0.79, 0.4], [0.33, 0.76, 0.3]].forEach(([x, y, k]) => {
                    const s = Math.min(w, h) * 0.09 * k;
                    const points = [[w * x - s * 1.4, h * y]];
                    for (let i = 1; i < 7; i++) points.push([w * x - s * 1.4 + s * 2.8 * i / 7, h * y - s * (0.25 + r() * 0.5)]);
                    points.push([w * x + s * 1.4, h * y]);
                    shape(g, '#0e0b24', points);
                });
            }
        },
        // deep night harbor: castle on the hill, falling blossoms and a lone boat
        harbor: {
            label: 'Lantern harbor', top: '#070720', low: '#2a1248', horizon: 0.68, mist: '#a878d0', crowd: 0.82, calm: 0.5,
            water: ['#3b1f5c', '#1a1040', '#06050f'], ripple: '255,110,190', seed: 97,
            lantern: ['#fff0c4', '#ffae6a', '#d8567e'], extras: true,
            paint(g, w, h, y) {
                g.fillStyle = gradient(g, 0, y, [[0, '#070720'], [0.45, '#17195c'], [0.75, '#35307f'], [1, '#8a4f8e']]);
                g.fillRect(0, 0, w, y);
                stars(g, w, y * 0.85, w * h / 3500, 9);
                for (let i = 0; i < 9; i++) glow(g, w * (0.55 + i * 0.055), y * (0.74 + (i % 3) * 0.035), h * 0.08, '#b9a8ff30');
                hills(g, w, y, h * 0.16, '#272563', 3);
                const s = Math.min(h * 0.34, w * 0.62), x = w * (w < h ? 0.34 : 0.23);
                glow(g, x, y - s * 0.3, s, '#ff6f9140');
                shape(g, '#150c2c', [[0, y], [0, y - s * 0.24], [x - s * 0.5, y - s * 0.2], [x, y - s * 0.24],
                    [x + s * 0.5, y - s * 0.17], [x + s * 0.95, y]]);
                castle(g, x, y - s * 0.2, s, '#2a123d', '#ffb457', 71);
                bushes(g, x - s * 0.55, y, s * 0.7, s * 0.14, '#0d0a20', 12);
                bushes(g, x + s * 0.4, y, s * 0.6, s * 0.08, '#0d0a20', 13);
                castle(g, w * 0.91, y - 2, s * 0.34, '#1b1140', '#ffb457', 72);
                bushes(g, w * 0.97, y, s * 0.5, s * 0.09, '#0d0a20', 14);
            },
            front() {},
            boat(g, w, h, time) {
                const s = Math.max(70, Math.min(150, w * 0.11)), tall = w < h;
                // the resting boat, a little farther away
                vessel(g, w * (tall ? 0.3 : 0.2), h * (tall ? 0.82 : 0.76), s * 0.52, time, 1, false);
                // the sailing boat: across, a short wait, turn and come back
                const sail = 34, rest = 10, clock = time + 9;
                const way = Math.floor(clock / (sail + rest)) % 2 ? -1 : 1;
                const done = Math.min(1, (clock % (sail + rest)) / sail), span = w + s * 5.6;
                const x = way > 0 ? done * span - s * 2.8 : w + s * 2.8 - done * span;
                vessel(g, x + Math.sin(time * 1.8) * s * 0.015, h * (tall ? 0.93 : 0.94), s, time, way, true);
            }
        }
    };

    // build the still parts for one size, then return a function that draws a moment in time
    function build(key, w, h, dpr) {
        const look = LOOKS[key], y = Math.round(h * look.horizon);
        const [back, bg] = layer(w, h, dpr);
        look.paint(bg, w, h, y);
        // still water with a dimmed mirror of the land
        const [water, wg] = layer(w, h - y, dpr);
        wg.save();
        wg.scale(1, -1);
        wg.drawImage(back, 0, 0, back.width, y * dpr, 0, -y, w, y);
        wg.restore();
        wg.globalAlpha = 0.72;
        wg.fillStyle = gradient(wg, 0, h - y, [[0, look.water[0]], [0.4, look.water[1]], [1, look.water[2]]]);
        wg.fillRect(0, 0, w, h - y);
        const [front, fg] = layer(w, h, dpr);
        look.front(fg, w, h);

        const sprite = lanternSprite(...look.lantern), r = seeded(look.seed);
        const amount = Math.round(Math.max(24, Math.min(62, w * h / 17000)) * (look.crowd || 1));
        const lanterns = Array.from({ length: amount }, (_, i) => {
            const near = i < amount * 0.12 ? 0.75 + r() * 0.25 : r() ** 2.2 * 0.6;
            let x = r();
            // the big ones stay at the sides, away from the buttons
            if (near > 0.45) x = i % 2 ? r() * 0.22 : 0.78 + r() * 0.22;
            return { x, start: r(), near, speed: 4 + near * 13, phase: r() * 7, size: 20 + near * Math.min(150, Math.max(90, w * 0.1)) };
        }).sort((a, b) => a.near - b.near);
        const extras = Array.from({ length: look.extras ? Math.round(w / 16) : 26 }, () =>
            ({ x: r(), y: r(), s: 1.5 + r() * 3.5, v: 8 + r() * 18, p: r() * 7 }));

        return (g, time) => {
            g.setTransform(dpr, 0, 0, dpr, 0, 0);
            g.drawImage(back, 0, 0, w, h);
            // water, in thin strips that sway more the closer they are
            const deep = h - y;
            for (let row = 0; row < deep; row += 3) {
                const sway = Math.sin(row * 0.09 - time * 1.6) * (0.5 + row / deep * 5) * (look.calm || 1);
                g.drawImage(water, 0, row * dpr, water.width, Math.min(3 * dpr, water.height - row * dpr), sway - 8, y + row, w + 16, 3);
            }
            const span = y * 1.08;
            const placed = lanterns.map(l => {
                const up = (l.start * span + time * l.speed) % span;
                return {
                    ...l,
                    px: l.x * w + Math.sin(time * 0.35 + l.phase) * (6 + l.near * 16),
                    py: y - up,
                    alpha: Math.min(1, up / (span * 0.08)) * (0.74 + Math.min(0.26, l.near)),
                    wide: l.size * (1 + Math.sin(time * 3 + l.phase) * 0.012)
                };
            });
            // reflections first
            placed.forEach(l => {
                const mirror = y + (y - l.py) * 0.55;
                if (mirror > h + l.size) return;
                g.save();
                g.beginPath();
                g.rect(0, y, w, deep);
                g.clip();
                g.globalAlpha = l.alpha * 0.34;
                g.translate(l.px + Math.sin(mirror * 0.09 - time * 1.6) * 4, mirror);
                g.scale(1, -1.35);
                g.drawImage(sprite, -l.wide / 2, -l.wide * 0.6, l.wide, l.wide * 1.19);
                g.restore();
            });
            // glints on the water
            for (let i = 0; i < 70; i++) {
                const gy = y + 4 + ((i * 47) % 100) / 100 * (deep - 8);
                const long = 6 + (gy - y) / deep * 46;
                g.fillStyle = `rgba(${look.ripple},${Math.max(0, Math.sin(time * 1.3 + i * 2.1)) * 0.24})`;
                g.fillRect((i * 131.7) % w + Math.sin(time + i) * 8, gy, long, 1.5);
            }
            const mist = h * 0.035;
            g.fillStyle = gradient(g, y - mist, y + mist, [[0, look.mist + '00'], [0.5, look.mist + '55'], [1, look.mist + '00']]);
            g.fillRect(0, y - mist, w, mist * 2);
            g.drawImage(front, 0, 0, w, h);
            // a shooting star every few seconds
            const shot = (time % 7) / 0.9;
            if (shot < 1) {
                const sx = w * (0.1 + (Math.floor(time / 7) * 0.37) % 0.7) + shot * 180, sy = h * 0.06 + shot * 70;
                const tail = g.createLinearGradient(sx - 80, sy - 31, sx, sy);
                tail.addColorStop(0, '#ffffff00');
                tail.addColorStop(1, `rgba(255,244,220,${Math.sin(shot * Math.PI)})`);
                g.strokeStyle = tail;
                g.lineWidth = 2;
                g.beginPath();
                g.moveTo(sx - 80, sy - 31);
                g.lineTo(sx, sy);
                g.stroke();
            }
            placed.forEach(l => {
                g.globalAlpha = l.alpha;
                g.drawImage(sprite, l.px - l.wide / 2, l.py - l.wide * 0.6, l.wide, l.wide * 1.19);
            });
            g.globalAlpha = 1;
            if (look.boat) look.boat(g, w, h, time);
            extras.forEach((e, i) => {
                if (look.extras) { // blossoms drifting down
                    const py = (e.y * y + time * e.v) % y, px = e.x * w + Math.sin(time * 0.6 + e.p) * 18;
                    g.save();
                    g.translate(px, py);
                    g.rotate(time * 0.7 + e.p);
                    g.fillStyle = i % 3 ? '#c99bf0aa' : '#ffb3d1aa';
                    for (let k = 0; k < 5; k++) {
                        g.rotate(Math.PI * 0.4);
                        g.beginPath();
                        g.ellipse(0, -e.s * 0.7, e.s * 0.36, e.s * 0.7, 0, 0, 7);
                        g.fill();
                    }
                    g.restore();
                } else { // little sparks over the water
                    const py = y + deep * 0.3 - (e.y * deep + time * e.v * 0.5) % (deep * 0.8);
                    glow(g, e.x * w + Math.sin(time * 0.5 + e.p) * 12, py, e.s * 2.5,
                        Math.sin(time * 2 + e.p) > 0 ? '#ffd28acc' : '#ffd28a55');
                }
            });
        };
    }

    function animate(holder, key) {
        const canvas = document.createElement('canvas'), g = canvas.getContext('2d');
        canvas.setAttribute('aria-hidden', 'true');
        holder.append(canvas);
        const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
        let draw, size = '', last = 0;
        const frame = now => {
            if (!canvas.isConnected) return; // another sky was painted
            const w = holder.clientWidth, h = holder.clientHeight;
            if (w && h && (size !== w + 'x' + h || (!still && now - last > 30))) {
                if (size !== w + 'x' + h) {
                    size = w + 'x' + h;
                    const dpr = Math.min(devicePixelRatio || 1, 1.5);
                    canvas.width = Math.round(w * dpr);
                    canvas.height = Math.round(h * dpr);
                    draw = build(key, w, h, dpr);
                }
                last = now;
                draw(g, still ? 8 : now / 1000);
            }
            requestAnimationFrame(frame);
        };
        frame(performance.now());
    }

    // ----- plug into the existing sky system -----
    Object.entries(LOOKS).forEach(([key, look]) => {
        SCENES[key] = { label: look.label, top: look.top, low: look.low, art: '' };
    });
    BUTTON_COLORS.fireworks = ['#f3d1f4', '#c98bc4'];
    BUTTON_COLORS.harbor = ['#dcc4ff', '#a57be8'];

    const paintPlain = paintSky;
    paintSky = key => {
        paintPlain(key);
        document.body.classList.toggle('sky-live', !!LOOKS[key]);
        if (LOOKS[key]) animate($('scene'), key);
    };

    // in case the saved sky was painted before this file arrived
    if (LOOKS[currentSky] && $('scene')) paintSky(currentSky);
})();

// ===== Music: top songs, recent picks, full song player =====
(() => {
    const RECENT = 'liwanag_recent';
    const recent = () => {
        try { return JSON.parse(localStorage.getItem(RECENT)) || []; } catch (e) { return []; }
    };
    // ----- Apple's Philippine top songs chart -----
    let chart;
    const topSongs = () => chart || (chart = fetch('https://itunes.apple.com/ph/rss/topsongs/limit=20/json')
        .then(r => r.json())
        .then(data => [].concat(data.feed.entry || []).map(e => {
            const links = [].concat(e.link || []).map(l => l.attributes || {});
            const sound = links.find(l => (l.type || '').startsWith('audio'));
            const page = links.find(l => l.rel === 'alternate');
            return [e['im:name'].label, e['im:artist'].label, {
                img: e['im:image'].at(-1).label.replace(/\/\d+x\d+bb/, '/200x200bb'),
                preview: sound?.href, link: page?.href, start: 0, len: 15
            }];
        }))
        .catch(() => { chart = null; return []; }));

    const row = (s, rank) => {
        const b = press('hit', '', () => setSong([s[0], s[1], { ...s[2], start: 0, len: 15 }]));
        const cover = el('span', 'track-cover vinyl');
        cover.style.backgroundImage = `url("${fromHost(s[2].img, 'mzstatic.com')}")`;
        const words = el('span', 'track-words');
        words.append(el('b', '', s[0]), el('small', '', s[1]));
        b.append(...(rank ? [el('em', 'rank', rank)] : []), cover, words);
        return b;
    };

    async function showPicks() {
        clearTimeout(typing);
        const mine = ++latest, mineSongs = recent();
        const part = (title, songs, ranked) => songs.length
            ? [el('p', 'picks', title), ...songs.map((s, i) => row(s, ranked ? i + 1 : 0))] : [];
        $('hits').replaceChildren(...part('Your recent picks', mineSongs), el('p', 'nohit', 'Loading top songs…'));
        const top = await topSongs();
        if (mine !== latest) return; // they started typing or picked a song
        $('hits').replaceChildren(...part('Your recent picks', mineSongs),
            ...(top.length ? part('Top songs in the Philippines on Apple', top, true)
                : [el('p', 'nohit', 'Top songs didn’t load. Type to search instead.')]));
    }

    const search = $('q').oninput;
    $('q').oninput = () => $('q').value.trim() ? search() : showPicks();
    $('q').onfocus = $('q').onclick = () => { if (!$('q').value.trim() && !$('hits').children.length) showPicks(); };
    document.addEventListener('pointerdown', e => {
        if (!e.target.closest('.songbox')) { latest++; $('hits').replaceChildren(); }
    });

    const choose = setSong;
    setSong = s => {
        latest++;
        if (s?.[2]?.preview) {
            const others = recent().filter(x => x[0] !== s[0] || x[1] !== s[1]);
            try { localStorage.setItem(RECENT, JSON.stringify([s, ...others].slice(0, 4))); } catch (e) {}
        }
        choose(s);
    };

    // ----- the official player for the whole song -----
    function playerFor(link) {
        const safe = songLink(link);
        if (!safe) return null;
        const u = new URL(safe);
        if (u.hostname === 'open.spotify.com') {
            const id = u.pathname.match(/\/track\/([a-z0-9]+)/i);
            return id && { src: 'https://open.spotify.com/embed/track/' + id[1], height: 152, name: 'Spotify' };
        }
        u.hostname = 'embed.music.apple.com';
        u.searchParams.delete('uo');
        return { src: u.href, height: 175, name: 'Apple Music' };
    }

    // ----- full song button on the song card -----
    const plainTrack = card;
    card = (s, remove) => {
        const box = plainTrack(s, remove), info = s[2];
        if (!info) return box;

        const full = playerFor(info.link);
        if (full) {
            const button = press('full-song', '♫ Full song on ' + full.name, () => {
                const open = box.querySelector('iframe');
                if (open) {
                    open.remove();
                    button.textContent = '♫ Full song on ' + full.name;
                    return;
                }
                stopSong();
                const frame = el('iframe', 'full');
                frame.src = full.src;
                frame.height = full.height;
                frame.title = s[0] + ' on ' + full.name;
                frame.allow = 'autoplay; encrypted-media';
                button.textContent = 'Close full song';
                button.after(frame, el('small', 'full-note', `Log in to ${full.name} to hear the whole song. Otherwise it may play a short preview.`));
            });
            button.addEventListener('click', () => {
                if (!box.querySelector('iframe')) box.querySelector('.full-note')?.remove();
            });
            const after = box.querySelector('.track-remove');
            after ? after.before(button) : box.append(button);
        }
        return box;
    };

    // closing a window stops the full song too
    ['make', 'read'].forEach(id => $(id).addEventListener('close', () =>
        $(id).querySelectorAll('iframe.full').forEach(f => f.remove())));
})();

// ===== Song picker: search, then choose your favorite part =====
(() => {
    const clamp = (n, low, high) => Math.max(low, Math.min(high, Number(n) || 0));
    const time = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
    const CLIP = 30; // Apple previews are 30 seconds long

    const cover = info => fromHost(info?.img, 'mzstatic.com');
    const clipUrl = info => fromHost(info?.preview, 'apple.com');
    const youtubeId = text => String(text || '').match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:[^\s#]*&)?v=|shorts\/|embed\/|live\/))([\w-]{11})(?![\w-])/i)?.[1] || '';
    const FULL_SONGS = false; // true brings back pasted YouTube and Spotify links
    const savedYouTube = info => FULL_SONGS && /^[\w-]{11}$/.test(info?.yt || '') ? info.yt : '';

    const spotifyId = text => String(text || '').match(/(?:open\.spotify\.com\/(?:intl-[a-z-]+\/)?track\/|^spotify:track:)([A-Za-z0-9]{22})(?![A-Za-z0-9])/)?.[1] || '';
    const savedSpotify = info => FULL_SONGS && /^[A-Za-z0-9]{22}$/.test(info?.sp || '') ? info.sp : '';

    let spotifyApi;
    const loadSpotify = () => spotifyApi || (spotifyApi = new Promise(done => {
        const fail = () => { spotifyApi = null; script.remove(); done(null); };
        const timer = setTimeout(fail, 8000);
        const script = document.createElement('script');
        window.onSpotifyIframeApiReady = api => { clearTimeout(timer); done(api); };
        script.src = 'https://open.spotify.com/embed/iframe-api/v1';
        script.onerror = () => { clearTimeout(timer); fail(); };
        document.head.append(script);
    }));

    // Spotify's player, with a button that plays just the favorite part
    function spotifyBox(id, title, info) {
        const box = el('div', 'st-sp');
        const slot = el('div'), holder = el('div');
        holder.append(slot);
        const note = el('small', 'st-note');
        let controller, from = 0, playing = false;
        const label = () => playing ? '❚❚ Pause'
            : info.ytStart ? '▶ Play my part (' + time(info.ytStart) + ')' : '▶ Play my part';
        const button = press('st-watch', 'Loading Spotify…', () => {
            if (!controller) return;
            if (playing) return controller.pause();
            stopSong();
            from = info.ytStart || 0;
            controller.loadUri('spotify:track:' + id, false, from);
            controller.play();
            note.textContent = 'If nothing plays, press play on the Spotify player above.';
        });
        button.disabled = true;
        const open = el('a', 'st-open-sp', 'Open in Spotify ↗');
        open.href = 'https://open.spotify.com/track/' + id;
        open.target = '_blank';
        open.rel = 'noopener';
        box.append(holder, button, note, open);

        loadSpotify().then(api => {
            if (!api) {
                button.hidden = true;
                note.textContent = 'The Spotify player didn’t load. Use Open in Spotify.';
                return;
            }
            api.createController(slot, { uri: 'spotify:track:' + id, height: 80, width: '100%' }, made => {
                controller = made;
                button.disabled = false;
                button.textContent = label();
                made.addListener('playback_update', ({ data }) => {
                    if (!box.isConnected || !box.offsetParent) { if (!data.isPaused) made.pause(); return; }
                    playing = !data.isPaused;
                    button.textContent = label();
                    if (!playing) return;
                    // Spotify plays only a short sample to people it won't give the full song
                    if (data.duration && data.duration <= 31000) {
                        note.textContent = 'Spotify is only playing a short sample here, not your part. Log in to Spotify in this browser, or use a YouTube link.';
                        return;
                    }
                    note.textContent = '';
                    if (data.position / 1000 >= from + info.len) made.pause();
                });
            });
        });
        return box;
    }

    // keeps old or unusual saved values inside safe limits
    function tidy(info) {
        info.len = clamp(info.len || 15, 5, CLIP);
        info.start = clamp(info.start, 0, CLIP - info.len);
        info.ytStart = Math.floor(clamp(info.ytStart, 0, 36000));
        return info;
    }

    function vinyl(info) {
        const disc = el('span', 'st-vinyl');
        disc.setAttribute('aria-hidden', 'true');
        const label = el('i');
        if (cover(info)) label.style.backgroundImage = `url("${cover(info)}")`;
        disc.append(label);
        return disc;
    }

    // the moving time, e.g. 0:07 counting up to 0:22, then starting again
    function follow(box, info, paint) {
        let seen = false;
        const step = () => {
            if (box.isConnected) seen = true;
            else if (seen) return;
            const on = playing?.info === info;
            const now = on ? clamp(player.currentTime, info.start, info.start + info.len) : info.start;
            paint(now, on);
            requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
    }

    function playButton(box, info, title) {
        const button = press('st-play', '▶', () => {
            if (playing?.button === button) return stopSong();
            box.querySelector('.st-spot')?.replaceChildren(); // never two songs at once
            playSong(box, button, info);
        });
        button.setAttribute('aria-label', 'Play or pause ' + title);
        return button;
    }

    // ----- YouTube's official player: whole songs, starting at any second -----
    let youtubeApi;
    const loadYouTube = () => youtubeApi || (youtubeApi = new Promise(done => {
        if (window.YT?.Player) return done(window.YT);
        const script = document.createElement('script');
        const fail = () => { youtubeApi = null; script.remove(); done(null); };
        const timer = setTimeout(fail, 8000);
        window.onYouTubeIframeAPIReady = () => { clearTimeout(timer); done(window.YT); };
        script.src = 'https://www.youtube.com/iframe_api';
        script.onerror = () => { clearTimeout(timer); fail(); };
        document.head.append(script);
    }));

    // when an upload refuses to play here, stay on the site and offer Apple's preview
    const blockedVideo = (title, artist) => {
        const box = el('div', 'st-blocked');
        const text = el('p', '', 'This YouTube upload can’t play inside other websites. Looking for a preview…');
        box.append(text);
        const same = (a, b) => a.toLowerCase().includes(b.trim().toLowerCase());
        askApple(`${title} ${artist}`.trim(), 'PH').then(list => {
            const match = title && list?.find(r => r.previewUrl && same(r.trackName, title) && (!artist || same(r.artistName, artist)));
            if (!match) {
                text.textContent = 'This YouTube upload can’t play inside other websites. Try another upload of the song.';
                return;
            }
            text.textContent = 'This YouTube upload can’t play here, so this is the song’s short preview.';
            const info = { preview: match.previewUrl, start: 0, len: 30 };
            const button = press('st-preview', '▶ Play preview', () => {
                if (playing?.button === button) {
                    stopSong();
                    button.textContent = '▶ Play preview';
                    return;
                }
                playSong(box, button, info);
                button.textContent = '❚❚ Pause';
                player.addEventListener('pause', () => button.textContent = '▶ Play preview', { once: true });
            });
            box.append(button);
        });
        return box;
    };

    // fills "holder" with the player, playing from "start" (to "end" if given)
    async function youtubePlayer(holder, id, { start = 0, end, autoplay, onTime, onEnd, onFail }) {
        const slot = el('div');
        holder.replaceChildren(slot);
        const api = await loadYouTube();
        if (!slot.isConnected) return;
        const playerVars = { start, playsinline: 1, rel: 0, ...(end ? { end } : {}), ...(autoplay ? { autoplay } : {}) };
        if (!api) {
            const frame = el('iframe', 'st-frame');
            frame.src = `https://www.youtube.com/embed/${id}?${new URLSearchParams(playerVars)}`;
            frame.height = 200;
            frame.allow = 'autoplay; encrypted-media';
            frame.title = 'YouTube player';
            return slot.replaceWith(frame);
        }
        let timer;
        new api.Player(slot, {
            videoId: id, width: '100%', height: 200, playerVars,
            events: {
                onReady: ({ target }) => {
                    if (!onTime) return;
                    timer = setInterval(() => {
                        if (!target.getIframe()?.isConnected) return clearInterval(timer);
                        onTime(target.getCurrentTime() || 0);
                    }, 250);
                },
                onStateChange: ({ data }) => { if (data === 1) stopSong(); if (data === 0) onEnd?.(); }, // one sound at a time
                onError: () => onFail?.()
            }
        });
    }

    // ----- the song card inside a letter, and the small ticket in the maker -----
    const oldCard = card;
    card = (s, remove) => {
        const info = s?.[2];
        const id = info && savedYouTube(info), sp = info && !id && savedSpotify(info);
        const clip = info && !id && !sp && clipUrl(info);
        if (!info || (!clip && !id && !sp)) return oldCard(s, remove); // songs sent before, or Apple links
        tidy(info);

        const box = el('div', remove ? 'st-ticket' : 'st-card');
        const words = el('span', 'st-words');
        words.append(el('b', '', s[0]), el('small', '', s[1]));
        const disc = el('span', 'st-discwrap');
        const top = el('div', 'st-row');
        disc.append(vinyl(info));
        top.append(disc, words);
        box.append(top);

        // the play button sits on the disc itself
        const onDisc = button => {
            button.className = 'st-ondisc';
            button.setAttribute('aria-label', 'Play or pause ' + s[0]);
            disc.append(button);
        };

        if (clip) onDisc(playButton(box, info, s[0]));
        if (id) {
            const spot = el('div', 'st-spot small');
            const note = el('small', 'st-note');
            const stop = () => {
                spot.replaceChildren();
                button.textContent = '▶';
                box.classList.remove('on');
            };
            const button = press('', '▶', () => {
                if (spot.children.length) return stop();
                stopSong();
                note.textContent = '';
                button.textContent = '❚❚';
                box.classList.add('on');
                youtubePlayer(spot, id, {
                    start: info.ytStart, end: info.ytStart + info.len, autoplay: 1,
                    onEnd: stop,
                    onFail: () => {
                        spot.replaceChildren(blockedVideo(s[0], s[1]));
                        button.textContent = '▶';
                        box.classList.remove('on');
                    }
                }).then(() => spot.scrollIntoView({ behavior: 'smooth', block: 'nearest' }));
            });
            // closing the window empties the video, so reset the button too
            new MutationObserver(() => { if (!spot.children.length) { button.textContent = '▶'; box.classList.remove('on'); } })
                .observe(spot, { childList: true });
            onDisc(button);
            box.append(spot, note);
        }
        if (sp) {
            const player = spotifyBox(sp, s[0], info);
            const inner = player.querySelector('.st-watch');
            const button = press('', '▶', () => {
                if (inner.disabled) return;
                player.classList.add('live');
                inner.click();
            });
            new MutationObserver(() => {
                const on = inner.textContent.startsWith('❚❚');
                button.textContent = on ? '❚❚' : '▶';
                box.classList.toggle('on', on);
                if (!on && !inner.disabled && inner.textContent.startsWith('▶') && button.dataset.was) player.classList.remove('live');
                button.dataset.was = on ? '1' : '';
            }).observe(inner, { childList: true });
            onDisc(button);
            box.append(player);
        }
        if (remove) {
            const actions = el('div', 'st-actions');
            actions.append(
                press('st-link', 'Edit my part', () => openStudio(s)),
                press('st-link', 'Remove', () => { stopSong(); remove(); }));
            box.append(actions);
        }
        return box;
    };

    // ----- the small card for choosing the part -----
    const studio = el('dialog');
    studio.id = 'studio';
    studio.setAttribute('aria-labelledby', 'stTitle');
    studio.innerHTML = `<div class="st-head">
            <h2 id="stTitle">Choose your part</h2>
            <button type="button" class="st-close" aria-label="Close">✕</button>
        </div>
        <div class="st-deck"></div>`;
    document.body.append(studio);

    // ----- the search bar, right on the message screen -----
    const finder = el('div', 'st-find');
    finder.innerHTML = `<p class="st-prompt" id="stPrompt">A song that reminds me of you</p>
        <div class="st-drop" hidden>
            <p class="st-status" aria-live="polite"></p>
            <div class="st-list"></div>
        </div>
        <div class="st-search" role="search">
            <span class="st-disc" aria-hidden="true"></span>
            <input type="search" aria-labelledby="stPrompt" placeholder="Search a song or artist" autocomplete="off" enterkeyhint="search">
            <button type="button" class="st-seek" aria-label="Search">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="6"/><path d="M20 20l-4.5-4.5"/></svg>
            </button>
        </div>`;
    document.querySelector('.songbox').prepend(finder);

    const find = q => studio.querySelector(q);
    const look = q => finder.querySelector(q);
    const input = look('input'), deck = find('.st-deck'), list = look('.st-list'), status = look('.st-status'), drop = look('.st-drop');
    let asked = 0, wait;

    const hideList = () => {
        clearTimeout(wait);
        asked++;
        drop.hidden = true;
        finder.classList.remove('busy');
    };
    const shut = () => { stopSong(); deck.replaceChildren(); studio.close(); };
    find('.st-close').onclick = shut;
    studio.oncancel = e => { e.preventDefault(); shut(); };

    function results(songs, title) {
        status.textContent = title;
        finder.classList.remove('busy');
        list.scrollTop = 0;
        list.replaceChildren(...songs.map(s => {
            const b = press('st-item', '', () => load(s));
            const art = el('span', 'st-art');
            if (cover(s[2])) art.style.backgroundImage = `url("${cover(s[2])}")`;
            const words = el('span', 'st-words');
            words.append(el('b', '', s[0]), el('small', '', s[1]));
            b.append(art, words);
            return b;
        }));
        if (FULL_SONGS) list.append(press('st-item st-missing', 'Can’t find your song? Add a YouTube or Spotify link', () => load(custom())));
    }
    const custom = (info = {}) => ['', '', info];

    const fromApple = r => [r.trackName, r.artistName, {
        img: String(r.artworkUrl100 || '').replace('100x100', '200x200'),
        preview: r.previewUrl, link: r.trackViewUrl, start: 0, len: 15
    }];

    async function search(term) {
        const mine = ++asked;
        status.textContent = 'Searching…';
        finder.classList.add('busy');
        list.replaceChildren();
        let found = await askApple(term, 'PH');
        if (found && !found.length) found = await askApple(term, 'US');
        if (mine !== asked) return;
        if (!found) return results([], 'The search didn’t load. Please try again.');
        results(found.map(fromApple), found.length ? 'Results' : 'Nothing found. Try another word.');
    }

    async function chart() {
        const mine = ++asked;
        let recent = [];
        try { recent = JSON.parse(localStorage.getItem('liwanag_recent')) || []; } catch (e) {}
        if (recent.length) results(recent, 'Your recent picks');
        else { list.replaceChildren(); status.textContent = 'Loading top songs…'; }
        try {
            const data = await (await fetch('https://itunes.apple.com/ph/rss/topsongs/limit=12/json')).json();
            if (mine !== asked || recent.length) return;
            results([].concat(data.feed.entry || []).map(e => {
                const links = [].concat(e.link || []).map(l => l.attributes || {});
                return [e['im:name'].label, e['im:artist'].label, {
                    img: e['im:image'].at(-1).label.replace(/\/\d+x\d+bb/, '/200x200bb'),
                    preview: links.find(l => (l.type || '').startsWith('audio'))?.href,
                    link: links.find(l => l.rel === 'alternate')?.href, start: 0, len: 15
                }];
            }), 'Top songs in the Philippines');
        } catch (e) {
            if (mine === asked && !recent.length) status.textContent = 'Search a song to begin.';
        }
    }

    // a YouTube link pasted into the search bar
    function loadLink(info) {
        load(custom(info));
    }

    function typed() {
        clearTimeout(wait);
        finder.classList.remove('busy');
        drop.hidden = false;
        const term = input.value.trim();
        if (!FULL_SONGS && /^(https?:|spotify:)/i.test(term)) return results([], 'Type the song title or artist instead.');
        const id = youtubeId(term);
        if (id) { input.value = ''; return loadLink({ yt: id }); }
        const sp = spotifyId(term);
        if (sp) { input.value = ''; return loadLink({ sp }); }
        if (/^(https?:|spotify:)/i.test(term)) return results([], 'Paste a YouTube link, or a Spotify song link.');
        if (term.length < 2) return chart();
        wait = setTimeout(search, 450, term);
    }
    input.oninput = typed;
    input.onfocus = input.onclick = () => { if (drop.hidden) typed(); };
    look('.st-seek').onclick = () => { input.focus(); typed(); };
    input.onkeydown = e => {
        if (e.key === 'Enter') { e.preventDefault(); typed(); }
        if (e.key === 'Escape' && !drop.hidden) { e.preventDefault(); hideList(); }
    };
    document.addEventListener('pointerdown', e => { if (!e.target.closest('.st-find')) hideList(); });
    $('make').addEventListener('close', () => { hideList(); input.value = ''; });

    // ----- the chosen song: pick the favorite part -----
    function load(s) {
        stopSong();
        const info = tidy({ ...s[2] });
        const clip = clipUrl(info);
        const isCustom = !clip;
        // a song chosen from the preview reopens on the preview; everything else starts on the full song
        let mode = clip && (!FULL_SONGS || s[2].used === 'preview') ? 'preview' : 'full';
        const panel = el('div', 'st-chosen');

        const art = el('span', 'st-art');
        if (cover(info)) art.style.backgroundImage = `url("${cover(info)}")`;
        const words = el('span', 'st-words');
        let title, artist;
        if (isCustom) { // the person names a song we could not find
            [title, artist] = ['Song title', 'Artist'].map((label, i) => {
                const field = el('input', 'st-name');
                field.placeholder = label;
                field.maxLength = 80;
                field.value = s[i];
                field.setAttribute('aria-label', label);
                return field;
            });
            words.append(title, artist);
        } else {
            words.append(el('b', '', s[0]), el('small', '', s[1]));
        }
        const name = () => isCustom
            ? [title.value.trim() || 'A song for you', artist.value.trim() || 'My pick']
            : [s[0], s[1]];
        const song = el('div', 'st-row');
        song.append(art, words);
        panel.append(song);
        deck.replaceChildren(panel);
        hideList();
        input.blur();
        if (!studio.open) studio.showModal();

        const full = el('div', 'st-full'), preview = el('div', 'st-preview');
        const tabs = el('div', 'st-tabs'), lengths = el('div', 'st-lengths');
        const use = press('st-use', '', () => {
            stopSong();
            const chosen = { ...info, used: mode };
            if (mode === 'preview') { delete chosen.yt; delete chosen.sp; }
            setSong([...name(), chosen]);
            input.value = '';
            shut();
        });
        const ready = () => {
            const linked = savedYouTube(info) || savedSpotify(info);
            use.disabled = mode === 'full' && !linked;
            use.textContent = use.disabled ? 'Paste a link to continue'
                : mode === 'preview' ? 'Use this music'
                : info.ytStart ? 'Use this song · starts ' + time(info.ytStart) : 'Use this song';
        };
        const show = next => {
            mode = next;
            stopSong();
            full.hidden = mode !== 'full';
            preview.hidden = mode !== 'preview';
            panel.classList.toggle('full-mode', mode === 'full');
            [...tabs.children].forEach(b => b.setAttribute('aria-pressed', b.dataset.mode === mode));
            if (mode === 'preview') full.querySelector('.st-spot').replaceChildren();
            full.dispatchEvent(new Event('shown'));
            ready();
        };

        if (clip && FULL_SONGS) {
            [['full', 'Full song'], ['preview', '30s preview']].forEach(([key, label]) => {
                const b = press('st-tab', label, () => show(key));
                b.dataset.mode = key;
                tabs.append(b);
            });
            panel.append(tabs);
        }
        panel.append(full, preview);
        fullPicker(full, info, name, ready, () => mode);
        const repaint = clip ? clipPicker(panel, preview, lengths, info, s[0], () => mode) : null;
        if (!repaint) {
            [5, 10, 15, 20, 25, 30].forEach(n => lengths.append(press('st-length', n + 's', () => {
                info.len = n;
                [...lengths.children].forEach(b => b.setAttribute('aria-pressed', b.textContent === n + 's'));
                full.dispatchEvent(new Event('shown'));
            })));
            [...lengths.children].forEach(b => b.setAttribute('aria-pressed', b.textContent === info.len + 's'));
        }
        panel.append(el('small', 'st-note', 'How long your part plays'), lengths, use);
        show(mode);
        studio.scrollTop = 0;
    }

    function clipPicker(panel, pane, lengths, info, title, mode) {
        const clock = el('output', 'st-clock');
        const range = el('span', 'st-range');
        const button = playButton(panel, info, title);
        panel.querySelector('.st-art').append(button); // play sits on the cover
        const times = el('div', 'st-times');
        times.append(clock, range);

        const wave = el('div', 'st-wave');
        wave.tabIndex = 0;
        wave.setAttribute('role', 'slider');
        wave.setAttribute('aria-label', 'Where your part starts');
        wave.setAttribute('aria-valuemin', 0);
        for (let i = 0; i < 60; i++) {
            const bar = el('i');
            bar.style.height = 25 + Math.abs(Math.sin(i * 1.7) * Math.cos(i * .45)) * 70 + '%';
            wave.append(bar);
        }
        const windowBox = el('span', 'st-window'), needle = el('span', 'st-needle');
        wave.append(windowBox, needle);

        const paint = () => {
            windowBox.style.left = info.start / CLIP * 100 + '%';
            windowBox.style.width = info.len / CLIP * 100 + '%';
            range.textContent = `${time(info.start)} – ${time(info.start + info.len)}`;
            wave.setAttribute('aria-valuemax', CLIP - info.len);
            wave.setAttribute('aria-valuenow', info.start);
            [...lengths.children].forEach(b => b.setAttribute('aria-pressed', b.textContent === info.len + 's'));
        };
        const play = () => { if (mode() === 'preview') playSong(panel, button, info); };
        let touched = false;
        const move = start => {
            touched = true;
            info.start = clamp(Math.round(start), 0, CLIP - info.len);
            paint();
        };
        [5, 10, 15, 20, 25, 30].forEach(n => lengths.append(press('st-length', n + 's', () => {
            info.len = n;
            move(info.start);
            play();
            pane.parentElement.querySelector('.st-full').dispatchEvent(new Event('shown'));
        })));

        let dragging = false;
        const drag = e => {
            const area = wave.getBoundingClientRect();
            move((e.clientX - area.left) / area.width * CLIP - info.len / 2);
        };
        wave.onpointerdown = e => { dragging = true; wave.setPointerCapture(e.pointerId); drag(e); };
        wave.onpointermove = e => { if (dragging) drag(e); };
        wave.onpointerup = () => { if (dragging) { dragging = false; play(); } };
        wave.onpointercancel = () => dragging = false;
        wave.onkeydown = e => {
            const step = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
            if (!step) return;
            e.preventDefault();
            move(info.start + step);
            play();
        };

        wave.title = 'Drag to the part you love';
        pane.append(wave, times);
        paint();
        follow(panel, info, (now, on) => {
            clock.textContent = time(now);
            needle.style.left = now / CLIP * 100 + '%';
            needle.hidden = !on;
        });
        study(info.preview).then(result => {
            if (!result || !panel.isConnected) return;
            const bars = wave.querySelectorAll('i');
            bars.forEach((bar, i) => bar.style.height = result.heights[Math.floor(i * 1.5)] + '%');
            if (!touched && result.dots.length) { // suggest a lively part, likely the chorus
                info.start = clamp(Math.round(result.dots[0]), 0, CLIP - info.len);
                paint();
                if (playing?.info === info) player.currentTime = info.start;
            }
        });
        return paint;
    }

    function fullPicker(box, info, name, changed, mode) {
        const finds = el('div', 'st-finds');
        [['Find on YouTube ↗', q => 'https://www.youtube.com/results?search_query=' + q],
         ['Find on Spotify ↗', q => 'https://open.spotify.com/search/' + q]].forEach(([label, url]) => {
            const a = el('a', 'st-yt', label);
            a.target = '_blank';
            a.rel = 'noopener';
            a.href = url('');
            a.onclick = () => a.href = url(encodeURIComponent(name().join(' ').replace('A song for you My pick', '')));
            finds.append(a);
        });
        const link = el('input', 'st-url');
        link.type = 'url';
        link.placeholder = 'Paste a YouTube or Spotify link';
        link.setAttribute('aria-label', 'YouTube or Spotify link');

        const spot = el('div', 'st-spot');
        const help = el('small', 'st-note');
        const chosen = el('input');
        chosen.inputMode = 'numeric';
        chosen.placeholder = '1:05';
        chosen.setAttribute('aria-label', 'Your part starts at, minutes and seconds');
        chosen.value = info.ytStart ? time(info.ytStart) : '';
        chosen.oninput = () => {
            const [a, b] = chosen.value.split(':');
            info.ytStart = Math.floor(clamp(b === undefined ? a : Number(a) * 60 + Number(b), 0, 36000));
            changed();
        };
        chosen.onchange = () => { if (savedYouTube(info)) { spot.replaceChildren(); show(); } };
        let at = 0;
        const here = press('st-here', 'Start my part here', () => {
            info.ytStart = Math.floor(at);
            chosen.value = time(info.ytStart);
            help.textContent = `Saved ✓ Your part starts at ${chosen.value}.`;
            changed();
        });
        const label = el('label', '', 'Starts at ');
        label.append(chosen);
        const row = el('div', 'st-mark');
        row.append(here, label);

        let loaded = '';
        const show = () => {
            const yt = savedYouTube(info), sp = !yt && savedSpotify(info);
            row.hidden = !yt && !sp;
            here.hidden = !yt;
            row.classList.toggle('typed', !yt);
            help.textContent = yt
                ? `Play the video, then tap the button when your favorite part starts. It plays for ${info.len}s.`
                : sp ? 'Type when your part starts (like 1:05), then tap Play my part to check it.'
                : 'In the YouTube or Spotify app: Share, then Copy link.';
            const want = yt || sp || '';
            if (mode() !== 'full' || !want || (loaded === want && spot.children.length)) return;
            loaded = want;
            if (sp) return spot.replaceChildren(spotifyBox(sp, name()[0], info));
            here.disabled = true;
            youtubePlayer(spot, yt, {
                start: info.ytStart,
                onTime: now => {
                    at = now;
                    here.disabled = now < 1;
                    here.textContent = now < 1 ? 'Start my part here' : 'Start my part at ' + time(now);
                },
                onFail: () => spot.replaceChildren(blockedVideo(...name()))
            });
        };
        link.oninput = () => {
            const text = link.value.trim();
            const yt = youtubeId(text), sp = spotifyId(text);
            delete info.yt;
            delete info.sp;
            if (yt) info.yt = yt;
            if (sp) info.sp = sp;
            spot.replaceChildren();
            show();
            if (text && !yt && !sp) help.textContent = 'That isn’t a YouTube or Spotify song link yet. Use the full link.';
            changed();
        };
        if (savedYouTube(info)) link.value = 'https://youtu.be/' + info.yt;
        else if (savedSpotify(info)) link.value = 'https://open.spotify.com/track/' + info.sp;
        box.addEventListener('shown', show);
        box.append(finds, link, help, spot, row);
    }

    function openStudio(current) {
        load(current);
    }

    // closing a window stops the video too
    ['make', 'read'].forEach(id => $(id).addEventListener('close', () =>
        $(id).querySelectorAll('.st-spot').forEach(spot => spot.replaceChildren())));
})();

// ===== Album pictures glow when pressed (works with touch and mouse) =====
document.addEventListener('pointerdown', event => {
    const disc = event.target.closest('.st-vinyl, .st-disc, .st-chosen .st-art');
    if (!disc) return;
    disc.classList.add('glow');
    setTimeout(() => disc.classList.remove('glow'), 700);
});