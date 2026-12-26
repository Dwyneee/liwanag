// ===== Owner page: minimalist layout =====
if (!friendSlug) {
    document.body.classList.add('owner');

    const top = document.createElement('header');
    top.id = 'top';
    top.innerHTML = '<div><p id="lights"></p></div><button id="dots" aria-label="Menu">⋯</button>';

    const menu = document.createElement('div');
    menu.id = 'menu';
    menu.hidden = true;

    document.querySelector('main').prepend(top, menu);
    top.firstChild.prepend($('title'));
    top.firstChild.append($('time'));
    menu.append($('mine').closest('label'), $('see'), $('code'));
    $('bar').prepend($('link'));
    $('link').textContent = 'Invite someone';

    // open and close the menu
    $('dots').onclick = event => {
        event.stopPropagation();
        menu.hidden = !menu.hidden;
    };
    menu.onclick = event => event.stopPropagation();
    document.addEventListener('click', () => menu.hidden = true);
    $('see').addEventListener('click', () => menu.hidden = true);

    // the lantern color tints the sky
    const tint = () => document.body.style.setProperty('--mine', $('mine').value);
    $('mine').addEventListener('input', tint);
    tint();

    const refresh = () => {
        const total = list.length;
        $('lights').textContent = total === 0
            ? 'No lanterns yet'
            : total + (total === 1 ? ' light' : ' lights') + ' in your sky';
        $('link').hidden = open;
        $('next').hidden = !open;
        $('next').textContent = 'Open a lantern';
    };
    refresh();
    setInterval(refresh, 500);
}