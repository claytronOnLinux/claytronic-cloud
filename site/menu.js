// Keep the navigation usable even if this script never loads.
(() => {
  const button = document.querySelector('.menu-toggle');
  const header = button.closest('header');
  const narrow = matchMedia('(max-width: 720px)');
  const open = () => button.getAttribute('aria-expanded') === 'true';
  const close = () => button.setAttribute('aria-expanded', 'false');

  button.addEventListener('click', () => button.setAttribute('aria-expanded', String(!open())));
  document.addEventListener('click', event => {
    if (!header.contains(event.target) || event.target.closest('a')) close();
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
  narrow.addEventListener('change', close);
  button.hidden = false;
})();
