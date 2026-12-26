// ===== Background music: a soft instrumental "Auld Lang Syne" (traditional tune) =====
(() => {
    // Traditional tunes. Each: [note:beats] melody, one chord per bar, pace, pickup, beats per bar, instrument
    const song = (notes, chords, beat, pickup, bar, wave) => ({
        tune: notes.split(' ').map(x => x.split(':').map(Number)), chords: chords.split(' '), beat, pickup, bar, wave
    });
    const deck = '79:1.5 77:.5 76:1 74:1 72:1 74:1 76:1 72:1 74:.5 76:.5 77:.5 74:.5 76:1.5 74:.5 72:1 71:1 72:2';
    const merry = '72:1 72:.5 74:.5 72:.5 71:.5 69:1 69:1 69:1 74:1 74:.5 76:.5 74:.5 72:.5 71:1 67:1 67:1 76:1 76:.5 77:.5 76:.5 74:.5 72:1 69:1 67:.5 67:.5 69:1 74:1 71:1 72:2';
    const joy = '76:1 76:1 77:1 79:1 79:1 77:1 76:1 74:1 72:1 72:1 74:1 76:1';
    const jingle = '76:1 76:1 76:2 76:1 76:1 76:2 76:1 79:1 72:1.5 74:.5 76:4 77:1 77:1 77:1.5 77:.5 77:1 76:1 76:1 76:.5 76:.5';
    const named = (name, piece) => ({ ...piece, name });
    const SONGS_LIST = [
        // Auld Lang Syne
        named('Auld Lang Syne', song('67:1 72:1.5 72:.5 72:1 76:1 74:1.5 72:.5 74:1 76:1 72:1.5 72:.5 76:1 79:1 81:3 81:1 79:1.5 76:.5 76:1 72:1 74:1.5 72:.5 74:1 76:1 72:1.5 69:.5 69:1 67:1 72:3 81:1 79:1.5 76:.5 76:1 72:1 74:1.5 72:.5 74:1 81:1 79:1.5 76:.5 76:1 79:1 81:3 84:1 79:1.5 76:.5 76:1 72:1 74:1.5 72:.5 74:1 76:1 72:1.5 69:.5 69:1 67:1 72:4',
            'C G C F C G F C C G C F C G F C', .78, 1, 4, 'sine')),
        // We Wish You a Merry Christmas (and a happy New Year)
        named('We Wish You a Merry Christmas', song(`67:1 ${merry} 67:1 ${merry}`, 'C F D G Am F G C C F D G Am F G C', .66, 1, 3, 'triangle')),
        // Ode to Joy
        named('Ode to Joy', song(`${joy} 76:1.5 74:.5 74:2 ${joy} 74:1.5 72:.5 72:2`, 'C G C G C G C C', .72, 0, 4, 'triangle'))
    ];
    const shapes = { C: [48, 55, 64], F: [53, 57, 60], G: [55, 59, 62], Am: [57, 60, 64], D: [50, 54, 57],
        Cmaj7: [48, 55, 59, 64], Am7: [45, 55, 60, 64], Fmaj7: [41, 52, 57, 60], G6: [43, 50, 59, 64], Dm7: [50, 53, 57, 60], Em7: [52, 55, 59, 62] };
    const VOLUME = .6;
    let current = 0, turn = 0;

    // an original chill piece, different every time: soft chords and a wandering melody
    function chill() {
        const paths = ['Cmaj7 Am7 Fmaj7 G6', 'Fmaj7 Em7 Dm7 Cmaj7', 'Am7 Fmaj7 Cmaj7 G6'];
        const chords = `${rnd(paths)} ${rnd(paths)}`.split(' ');
        const scale = [67, 69, 72, 74, 76, 79, 81]; // notes that always sound good together
        const tune = [];
        let at = 3;
        for (let left = 32; left > 0;) {
            const beats = Math.min(left, rnd([1, 1, 1.5, 2, 3]));
            at = Math.max(0, Math.min(scale.length - 1, at + rnd([-2, -1, -1, 1, 1, 2])));
            tune.push([Math.random() < .25 ? 0 : scale[at], beats]); // 0 is a rest
            left -= beats;
        }
        return { name: 'Lantern Drift', tune, chords, beat: .8, pickup: 0, bar: 4, wave: 'sine' };
    }

    // another original: slow, sparse piano-like notes with room to breathe
    function quietStars() {
        const chords = 'Fmaj7 Cmaj7 Dm7 Am7 Fmaj7 Cmaj7 G6 Cmaj7'.split(' ');
        const tune = [];
        chords.forEach(() => tune.push([rnd([76, 79, 81]), 1.5], [rnd([72, 74, 76]), .5], [rnd([67, 69, 72]), 2], [0, rnd([0, 0, 1])]));
        return { name: 'Quiet Stars', tune: tune.filter(n => n[1]), chords, beat: .95, pickup: 0, bar: 4, wave: 'triangle' };
    }
    let on = true, ctx, master, nextAt = 0;
    function tone(note, at, length, loud, wave, attack = .06) {
        if (!note) return;
        [[1, loud], [2, loud * .18]].forEach(([times, level]) => { // a soft bell
            const osc = ctx.createOscillator(), gain = ctx.createGain();
            osc.type = wave;
            osc.frequency.value = 440 * 2 ** ((note - 69) / 12) * times;
            gain.gain.setValueAtTime(.0001, at);
            gain.gain.exponentialRampToValueAtTime(level, at + attack);
            gain.gain.exponentialRampToValueAtTime(.0001, at + length + .5);
            osc.connect(gain).connect(master);
            osc.start(at);
            osc.stop(at + length + .6);
        });
    }

    // one full round; the next is lined up by the audio clock, so pauses never overlap it
    function round() {
        const { name, tune, chords, beat, pickup, bar, wave } = turn % 2 ? (turn % 4 === 1 ? chill() : quietStars()) : SONGS_LIST[current];
        const start = Math.max(nextAt, ctx.currentTime + .1);
        queue.push({ at: start, name });
        let at = 0;
        tune.forEach(([note, beats]) => {
            tone(note, start + at * beat, beats * beat, .5, wave);
            at += beats;
        });
        chords.forEach((name, i) => shapes[name].forEach(note => tone(note, start + (pickup + i * bar) * beat, bar * beat, .1, 'sine', .5))); // chords swell in gently
        nextAt = start + at * beat + 1.5; // a short breath between songs
        // then any other song, never the same one twice in a row
        // a familiar tune, then a chill piece, and so on
        if (turn++ % 2 === 0) current = (current + 1 + Math.floor(Math.random() * (SONGS_LIST.length - 1))) % SONGS_LIST.length;
    }

    // ----- "Now playing" pop-up -----
    let queue = [], title = '', hideCard, was = false;
    const now = document.createElement('div');
    now.className = 'now';
    now.setAttribute('role', 'status');
    now.popover = 'manual'; // sits above pop-up windows too
    now.innerHTML = '<span class="eq" aria-hidden="true"><i></i><i></i><i></i></span><span><small>Now playing</small><b></b></span>';
    document.body.append(now);
    function announce() {
        if (!title) return;
        now.querySelector('b').textContent = title;
        try { now.hidePopover(); now.showPopover(); } catch (e) {}
        now.offsetWidth; // lets the entrance animate
        now.classList.add('show');
        clearTimeout(hideCard);
        hideCard = setTimeout(() => now.classList.remove('show'), 4000);
    }

    // a little lantern whose light dances with the music
    const ICON = `<svg viewBox="0 0 32 36" aria-hidden="true"><path class="body" d="M10 6H22C29 9 29 25 22 29H10C3 25 3 9 10 6Z"/><path class="rim" d="M11 4H21M11 31H21M16 31V35"/><g class="bars"><rect x="10" y="13" width="3" height="9" rx="1.5"/><rect x="14.5" y="10" width="3" height="15" rx="1.5"/><rect x="19" y="13" width="3" height="9" rx="1.5"/></g><path class="slash" d="M4 4L28 32"/></svg>`;
    const buttons = [];
    // a letter or a chosen song has the stage
    const busy = () => !player.paused || !!$('opening')?.open || !!document.querySelector('iframe.full, .st-spot iframe');
    const active = () => on && !!ctx && (ctx.state === 'running' || busy()); // not muted by the person
    const playing = () => active() && !busy(); // what the button shows
    const FADE = .8;
    let fading = 0; // timer for the pause after a fade-out

    // pause (not just silence) while another song plays, so we carry on from the same spot
    function sync() {
        paint();
        if (!ctx || !on) return;
        const level = master.gain;
        if (busy()) {
            if (ctx.state !== 'running' || fading) return;
            level.cancelScheduledValues(ctx.currentTime);
            level.setValueAtTime(level.value, ctx.currentTime);
            level.linearRampToValueAtTime(0, ctx.currentTime + FADE); // fade out, then pause
            fading = setTimeout(() => { fading = 0; if (busy()) ctx?.suspend(); else sync(); }, FADE * 1000);
        } else if (ctx.state !== 'running' || fading || level.value === 0) {
            clearTimeout(fading);
            fading = 0;
            level.cancelScheduledValues(ctx.currentTime);
            level.setValueAtTime(level.value, ctx.currentTime);
            level.linearRampToValueAtTime(VOLUME, ctx.currentTime + FADE);
            ctx.resume();
        }
    }

    // hold the chosen song back until the background has faded, then start its part from the beginning
    let waiting;
    player.addEventListener('play', () => {
        clearTimeout(waiting);
        if (!on || ctx?.state !== 'running') return void (player.muted = false);
        const from = player.currentTime, source = player.src;
        player.muted = true; // muting (not delaying play) keeps phones happy
        waiting = setTimeout(() => {
            if (player.src === source) player.currentTime = from;
            player.muted = false;
        }, FADE * 1000);
    });
    const paint = () => {
        const is = playing();
        if (is && !was) announce(); // started, unmuted, or back after another song
        if (!is) now.classList.remove('show');
        was = is;
        buttons.forEach(b => {
        b.classList.toggle('playing', playing());
        b.setAttribute('aria-pressed', playing());
        b.title = playing() ? 'Mute background music' : 'Play background music';
        b.setAttribute('aria-label', b.title);
        });
    };

    function begin() {
        const Audio = window.AudioContext || window.webkitAudioContext;
        if (!ctx) {
            ctx = new Audio();
            master = ctx.createGain();
            master.gain.value = VOLUME;
            const warm = ctx.createBiquadFilter(); // takes the sharp edge off
            warm.type = 'lowpass';
            warm.frequency.value = 1800;
            master.connect(warm).connect(ctx.destination);
            nextAt = 0;
            turn = 0;
            queue = [];
            ctx.onstatechange = paint;
            round();
        }
        if (!busy()) ctx.resume();
        sync();
    }
    // pause keeps our place in the song, so playing again carries on from there
    function end() {
        ctx?.suspend();
    }
    function toggle(event) {
        event.stopPropagation();
        // if the browser is still holding it back, this tap starts it
        on = !active();
        on ? begin() : end();
        try { localStorage.setItem('liwanag_music', on ? '1' : '0'); } catch (e) {}
        paint();
    }
    const create = (cls, parent) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'sound ' + cls;
        b.innerHTML = ICON;
        b.onclick = toggle;
        buttons.push(b);
        parent?.append(b);
        return b;
    };

    // beside the ⋯ menu for owners; in the corner for friends and the welcome page
    if ($('dots')) {
        const pair = document.createElement('div');
        pair.className = 'top-pair';
        $('dots').before(pair);
        pair.append(create('in-header'), $('dots'));
        create('on-welcome', document.body);
    } else create('floating', document.body);
    create('in-maker', $('make')); // while writing a lantern

    // play straight away unless they muted it before
    try { on = localStorage.getItem('liwanag_music') !== '0'; } catch (e) {}
    if (on) begin();
    paint();
    // most browsers hold sound until the first tap or key press
    ['pointerup', 'touchend', 'click', 'keydown'].forEach(type => document.addEventListener(type, event => {
        if (on && !event.target.closest?.('.sound')) begin();
    }, true));

    ['play', 'pause'].forEach(type => player.addEventListener(type, sync));
    setInterval(() => {
        if (!ctx) return;
        if (ctx.state === 'running' && ctx.currentTime > nextAt - 5) round(); // early, as hidden tabs run timers slowly
        // a new piece has begun
        while (ctx.state === 'running' && queue[0] && ctx.currentTime >= queue[0].at) {
            title = queue.shift().name;
            if (playing()) announce();
        }
        sync();
    }, 300);
})();