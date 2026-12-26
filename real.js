// ===== Create and unlock your sky =====
let slug = localStorage.getItem('liwanag_slug') || '';
$('key').maxLength = 10;

$('make_sky').onclick = async () => {
    const name = $('me').value.trim();
    if (!name)
        return;
    $('make_sky').disabled = true;
    const { data, error } = await db.rpc('create_sky', { p_name: name });
    $('make_sky').disabled = false;
    if (error) {
        console.error(error);
        $('wrong').textContent = 'Could not create your sky. Try again.';
        return;
    }
    owner = name;
    slug = data[0].sky_link;
    pass = data[0].sky_key;
    localStorage.setItem('liwanag_owner', owner);
    localStorage.setItem('liwanag_slug', slug);
    localStorage.setItem('liwanag_code', pass);
    name_sky();
    $('who').close();
    $('note').textContent = 'Save your key: ' + pass;
};

$('unlock').onclick = async () => {
    const key = $('key').value.trim().toUpperCase();
    const { data, error } = await db.rpc('check_key', { p_slug: slug, p_key: key });
    if (error || !data) {
        $('wrong').textContent = 'That key doesn’t match.';
        return;
    }
    pass = key;
    localStorage.setItem('liwanag_code', pass);
    $('who').close();
    role(false);
};

$('link').onclick = async () => {
    const url = location.hostname === '127.0.0.1'
        ? location.origin + location.pathname + '?s=' + slug
        : location.origin + '/a/' + slug;
    await navigator.clipboard.writeText(url);
    $('note').textContent = 'Link copied: ' + url;
};

if (!slug && !$('who').open)
    $('who').showModal();

// ===== Friend page: send a lantern =====
const friendSlug = new URLSearchParams(location.search).get('s')
  || location.pathname.match(/^\/a\/([a-z0-9-]+)/)?.[1];

async function friendPage() {
    $('who').close();
    const { data, error } = await db.rpc('sky_info', { p_slug: friendSlug });
    if (error || !data.length) {
        document.body.textContent = 'This lantern sky could not be found.';
        return;
    }
    owner = data[0].owner_name;
    name_sky();
    role(true);
    $('owner').hidden = true;
    $('send').onclick = async () => {
        const sender = $('n').value.trim(), count = chars();
        const boxes = ['a', 'b', 'c'];
        const empty = boxes.findIndex(id => !$(id).value.trim());
        const missing = !sender ? 'Add your name or “Anonymous”.'
            : empty >= 0 ? 'Please fill in ' + ['Moment', 'Message', 'Resolution'][empty] + '.'
            : count > 4000 ? 'Please keep it within 4,000 characters.'
            : !song ? 'Pick a song to release your lantern.' : '';
        if (missing) {
            // jump to whatever still needs filling in
            if (!sender) $('n').focus();
            else if (empty >= 0) {
                writeTab(empty);
                $(boxes[empty]).focus();
            }
            $('count').textContent = missing;
            return;
        }
        $('send').disabled = true;
        const { error } = await db.rpc('send_lantern', {
            p_slug: friendSlug, p_sender: sender,
            p_moment: $('a').value, p_heart: $('b').value, p_promise: $('c').value,
            p_design: pick, p_song: song
        });
        $('send').disabled = false;
        if (error) {
            console.error(error);
            $('count').textContent = 'Not sent yet. Your message is still here, so try again.';
            return;
        }
        ['n', 'a', 'b', 'c'].forEach(i => $(i).value = '');
        setSong(null);
        $('make').close();
        $('note').textContent = 'Your lantern is on its way to ' + owner + '.';
    };
}

if (friendSlug)
    friendPage();

// ===== Owner page: load real lanterns =====
async function loadSky() {
    if (friendSlug || !slug || !pass)
        return;
    const { data, error } = await db.rpc('open_sky', { p_slug: slug, p_key: pass });
    if (error) {
        console.error(error);
        return;
    }
    const old = new Map(list.map(m => [m.id, m]));
    list = data.map(r => Object.assign(old.get(r.id) || {}, {
        id: r.id, d: r.design, n: r.sender,
        a: r.moment, b: r.heart, c: r.promise, song: r.song
    }));
    draw();
}

const openLetter = show;

show = m => {
    if (open && !m.n) {
        $('note').textContent = 'Still waiting for midnight. Try again in a moment.';
        return;
    }
    openLetter(m);
};

if (!friendSlug) {
    $('test').hidden = true;
    $('add').hidden = true;
    list = [];
    draw();
    loadSky();
    setInterval(loadSky, 15000);
}

// ===== Friend page: floating lantern count =====
async function showCrowd() {
    const { data, error } = await db.rpc('sky_designs', { p_slug: friendSlug });
    if (error) { console.error(error); return; }

    let box = $('crowd');
    if (!box) {
        box = document.createElement('section');
        box.id = 'crowd';
        box.innerHTML = '<p></p><div></div>';
        document.querySelector('main').append(box);
    }

    const total = data.length;
    box.firstChild.textContent = total === 0
        ? 'Be the first to light this sky.'
        : total === 1
            ? '1 lantern is floating above the sky'
            : total + ' lanterns are floating above the sky';

    // draw each sender's real design, adding only the new ones
    const sky = box.lastChild;
    data.slice(sky.children.length).forEach(row => {
        const lantern = document.createElement('div');
        lantern.className = 'l';
        lantern.innerHTML = art(row.design);
        lantern.style.animationDelay = -Math.random() * 5 + 's';
        sky.append(lantern);
    });
}

if (friendSlug) {
    showCrowd();
    setInterval(showCrowd, 10000);
}

// ===== Owner page: lantern count =====
const drawSky = draw;
draw = () => {
    drawSky();
    if (friendSlug) return;

    const total = list.length;
    const text = total === 0
        ? 'No lanterns yet. Invite someone to light your sky.'
        : total === 1
            ? '1 lantern is floating above your sky'
            : total + ' lanterns are floating above your sky';

    let label = $('ownerCount');
    if (!label) {
        label = document.createElement('p');
        label.id = 'ownerCount';
        $('sky').before(label);
    }
    label.textContent = text;

    if (!open) {
        $('total').textContent = total === 1 ? '1 light in your sky' : total + ' lights in your sky';
    }
};
draw();