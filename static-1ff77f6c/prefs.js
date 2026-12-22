// Language and colours. This runs before the page is drawn, so it never shows
// the wrong ones first. The browser settings apply until the reader chooses.
(() => {
  const root = document.documentElement;
  const system = matchMedia('(prefers-color-scheme: dark)');

  const spoken = navigator.languages.map((tag) => tag.slice(0, 2)).find((tag) => tag === 'en' || tag === 'de');
  const wanted = localStorage.getItem('munchies.lang') ?? spoken ?? 'en';
  if (wanted !== root.lang) {
    location.replace(document.querySelector(`link[hreflang="${wanted}"]`).href + location.search);
    return;
  }

  const isDark = () => (localStorage.getItem('munchies.theme') ?? (system.matches ? 'dark' : 'light')) === 'dark';
  const apply = () => { root.style.colorScheme = localStorage.getItem('munchies.theme') ?? ''; };
  apply();

  document.addEventListener('DOMContentLoaded', () => {
    const button = document.querySelector('#theme');
    const label = () => {
      button.textContent = isDark() ? '☀️' : '🌙';
      button.title = isDark() ? button.dataset.light : button.dataset.dark;
      button.ariaLabel = button.title;
    };
    button.hidden = false;
    label();
    system.addEventListener('change', label);
    button.addEventListener('click', () => {
      const next = isDark() ? 'light' : 'dark';
      // Back at the system setting, the page follows the system again.
      if ((next === 'dark') === system.matches) localStorage.removeItem('munchies.theme');
      else localStorage.setItem('munchies.theme', next);
      apply();
      label();
    });

    document.querySelector('#lang').addEventListener('click', (e) => {
      e.preventDefault();
      localStorage.setItem('munchies.lang', e.currentTarget.lang);
      // Replace, because going back to the other language would redirect here.
      location.replace(e.currentTarget.href + location.search);
    });
  });
})();
