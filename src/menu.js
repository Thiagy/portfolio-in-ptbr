const header = document.querySelector('.site-header');
const toggle = document.getElementById('menu-toggle');
const navigation = document.getElementById('site-nav');
const mobile = window.matchMedia('(max-width: 740px)');

function setMenu(open) {
    toggle.setAttribute('aria-expanded', String(open));
    navigation.hidden = mobile.matches && !open;
}

function fitMenu() {
    toggle.hidden = !mobile.matches;
    setMenu(false);
}

toggle.addEventListener('click', () => setMenu(toggle.getAttribute('aria-expanded') === 'false'));
navigation.addEventListener('click', event => {
    if (event.target.closest('a')) setMenu(false);
});
document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
        setMenu(false);
        toggle.focus();
    }
});
document.addEventListener('click', event => {
    if (!header.contains(event.target) && !navigation.hidden && mobile.matches) setMenu(false);
});
mobile.addEventListener('change', fitMenu);
fitMenu();
