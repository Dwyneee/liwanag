// ===== New Year opening (owner page only) =====
(() => {
    if (friendSlug) return;

    const rehearsing = new URLSearchParams(location.search).has('rehearse');
    const store = 'liwanag_opened_' + slug;
    let opened = new Set();
    try { opened = new Set(JSON.parse(localStorage.getItem(store)) || []); } catch (e) {}

    const make = (tag, cls, text) => {
        const node = document.createElement(tag);
        if (cls) node.className = cls;
        if (text) node.textContent = text;
        return node;
    };

    // ----- practice letters: open your page with ?rehearse at the end -----
    const samples = [['Ana', 'paper', 'red', 'flowers', 'both'], ['Jay', 'sky', 'orange', 'stars', 'fringe'], ['Anonymous', 'garlic', 'violet', 'hearts', 'long']]
        .map(([n, shape, color, pattern, tassel], id) => ({
            id, n, d: { shape, color, pattern, tassel, candle: 'orange' },
            a: 'A practice memory from 2026.', b: 'A practice message. Happy New Year!', c: 'A practice resolution.'
        }));

    // lanterns are only for looking at: no tapping, no keyboard opening
    $('sky').classList.add('look-only');
    // before midnight, a tap only shows a short reminder
    const toast = make('div', 'op-toast');
    toast.setAttribute('role', 'status');
    document.body.append(toast);
    let hideToast;
    $('sky').addEventListener('click', e => {
        e.stopPropagation();
        if (open || !e.target.closest('.l')) return;
        toast.textContent = 'This lantern can be opened on January 1 at midnight.';
        toast.classList.add('show');
        clearTimeout(hideToast);
        hideToast = setTimeout(() => toast.classList.remove('show'), 3000);
    }, true);

    let fetched = false;
    const baseDraw = draw;
    draw = () => {
        if (rehearsing) list = samples;
        else list.forEach(m => { if (opened.has(m.id)) m.seen = true; });
        baseDraw();
        $('sky').querySelectorAll('button').forEach(b => b.tabIndex = -1);
        if (!open) return;
        $('note').textContent = rehearsing ? 'Practice mode. These are sample letters.' : 'Press the button to open a lantern.';
        if (!fetched && !rehearsing) {
            fetched = true;
            loadSky(); // get the letters right at midnight
        }
    };

    // ----- the opening screen (your chosen sky stays behind it) -----
    const stage = make('dialog');
    stage.id = 'opening';
    stage.setAttribute('aria-label', 'Lantern letter');
    document.body.append(stage);

    const sound = new Audio();
    let clip = null, fade, button;
    const hush = () => { clearInterval(fade); sound.pause(); };
    const label = () => { if (button) button.textContent = sound.paused ? 'Play' : 'Pause'; };
    sound.onplay = sound.onpause = label;
    sound.ontimeupdate = () => {
        if (clip && (sound.currentTime >= clip.start + clip.len || sound.currentTime < clip.start - 1)) sound.currentTime = clip.start;
    };
    sound.onended = () => { sound.currentTime = clip.start; sound.play().catch(label); };

    // must run straight from the tap, or phones block the sound
    function startSong(m) {
        hush();
        stopSong();
        const info = m.song?.[2], url = info && fromHost(info.preview, 'apple.com');
        clip = url ? { start: Number(info.start) || 0, len: Number(info.len) || 30 } : null;
        if (!url) return;
        sound.src = url;
        sound.currentTime = clip.start;
        sound.volume = 0;
        sound.play().catch(label); // if blocked, the Play button still works
        fade = setInterval(() => {
            sound.volume = Math.min(1, sound.volume + .05);
            if (sound.volume === 1) clearInterval(fade);
        }, 100);
    }

    function songRow(m) {
        if (!clip) return m.song ? card(m.song) : null;
        const row = make('div', 'op-song'), disc = make('span', 'op-disc'), words = make('span', 'op-words');
        const img = fromHost(m.song[2].img, 'mzstatic.com');
        if (img) disc.style.backgroundImage = `url("${img}")`;
        const bar = make('span', 'op-bar');
        bar.append(make('i'));
        words.append(make('b', '', m.song[0]), make('small', '', m.song[1]), bar);
        button = make('button', 'op-quiet');
        button.onclick = () => sound.paused ? sound.play() : sound.pause();
        label();
        row.append(disc, words, button);
        const move = () => {
            if (!row.isConnected) return;
            bar.firstChild.style.width = Math.max(0, Math.min(100, (sound.currentTime - clip.start) / clip.len * 100)) + '%';
            row.classList.toggle('paused', sound.paused);
            requestAnimationFrame(move);
        };
        requestAnimationFrame(move);
        return row;
    }

    function render(m) {
        const lantern = make('div', 'op-lantern');
        lantern.innerHTML = art(m.d);
        const letter = make('div', 'op-letter');
        const parts = [['h2', 'From ' + m.n],
            ['h3', 'A 2026 moment I’ll always keep', m.a],
            ['h3', 'Message', m.b],
            ['h3', 'New Year resolution', m.c]].map(([tag, title, text]) => {
            const part = make('div', 'op-part');
            part.append(make(tag, '', title));
            if (text) part.append(make('p', '', text));
            return part;
        });
        parts.push(make('div', 'op-part'), make('div', 'op-part op-actions'));
        const music = songRow(m);
        if (music) parts.at(-2).append(music);
        const next = make('button', '', list.some(x => !x.seen) ? 'Next lantern' : 'Finish');
        const shut = make('button', 'op-quiet', 'Close letter');
        next.onclick = () => list.some(x => !x.seen) ? openRandom() : leave(true);
        shut.onclick = () => leave(false);
        parts.at(-1).append(next, shut);
        parts.forEach((part, i) => part.style.animationDelay = .9 + i * .7 + 's');
        letter.append(...parts);
        letter.onclick = () => letter.classList.add('all'); // tap to read right away
        stage.className = '';
        stage.replaceChildren(lantern, letter);
        stage.scrollTop = 0;
    }

    let swap;
    function openLetter(m) {
        if (!open) {
            $('note').textContent = 'This one is a surprise. It opens at midnight.';
            return;
        }
        if (!m.n) {
            $('note').textContent = 'The letters are still arriving. Try again in a moment.';
            loadSky();
            return;
        }
        clearTimeout(swap);
        m.seen = true;
        if (!rehearsing) {
            opened.add(m.id);
            try { localStorage.setItem(store, JSON.stringify([...opened])); } catch (e) {}
        }
        startSong(m);
        draw();
        if (!stage.open) {
            stage.showModal();
            render(m);
        } else {
            stage.className = 'leaving'; // the old lantern floats away first
            swap = setTimeout(render, 700, m);
        }
    }

    function openRandom() {
        if (!list.length) {
            $('note').textContent = 'No lanterns yet.';
            return;
        }
        const unread = list.filter(m => !m.seen);
        openLetter(rnd(unread.length ? unread : list));
    }

    function leave(finished) {
        clearTimeout(swap);
        hush();
        stage.className = 'leaving';
        swap = setTimeout(() => {
            stage.close();
            if (finished) {
                $('note').textContent = 'You’ve read them all.';
                fireworks();
            }
        }, 700);
    }
    stage.addEventListener('close', () => { hush(); clearTimeout(swap); stage.replaceChildren(); });

    show = openLetter; // "Opened letters" uses the new screen too
    $('next').onclick = openRandom;

    if (rehearsing) {
        pass = ''; // stops real letters from loading while practising
        open = true;
        $('time').textContent = 'Happy New Year 2027';
        draw();
        fireworks();
    } else draw();
})();