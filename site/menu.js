// The link and :target work from first paint, even without this script.
(() => {
  const fallback = document.querySelector('a.menu-toggle');
  if (!fallback) return;
  const header = fallback.closest('header');
  const nav = header.querySelector('nav');
  const narrow = matchMedia('(max-width: 720px)');
  const button = document.createElement('button');
  button.className = fallback.className;
  button.type = 'button';
  button.setAttribute('aria-controls', nav.id);
  button.setAttribute('aria-expanded', String(narrow.matches && nav.matches(':target')));
  const open = () => button.getAttribute('aria-expanded') === 'true';
  const close = () => button.setAttribute('aria-expanded', 'false');

  button.addEventListener('click', () => button.setAttribute('aria-expanded', String(!open())));
  document.addEventListener('click', event => {
    const link = event.target.closest('a');
    if (!header.contains(event.target) || link) close();
    // A closed mobile menu must not leave focus on a hidden contact link.
    if (link && header.contains(link) && link.hash === '#contact' && link.pathname === location.pathname) {
      const target = document.getElementById(link.hash.slice(1));
      if (target) {
        target.tabIndex = -1;
        target.focus({ preventScroll: true });
      }
    }
  });
  document.addEventListener('focusin', event => {
    if (!header.contains(event.target)) close();
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && open()) {
      close();
      button.focus();
    }
  });
  narrow.addEventListener('change', () => {
    if (narrow.matches && nav.contains(document.activeElement)) button.focus();
    close();
  });
  const restoreFocus = document.activeElement === fallback;
  button.append(...fallback.childNodes);
  fallback.replaceWith(button);
  if (restoreFocus) button.focus({ preventScroll: true });
})();
