// Loads in <head> without defer so dark mode applies before first paint (no white flash).

// localStorage can be blocked (private windows, some browsers on file://),
// so every read and write is wrapped in try/catch.
function loadSetting(name) {
  try {
    return localStorage.getItem(name);
  } catch (error) {
    return null;
  }
}

function saveSetting(name, value) {
  try {
    localStorage.setItem(name, value);
  } catch (error) {
  }
}

const page = document.documentElement;

const systemTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
page.dataset.theme = loadSetting('theme') || systemTheme;

if (loadSetting('promo-closed')) {
  page.classList.add('promo-closed');
}

function showThemeButton() {
  document.querySelectorAll('.theme-toggle').forEach(function (button) {
    button.setAttribute('aria-pressed', page.dataset.theme === 'dark');
  });
}

document.addEventListener('DOMContentLoaded', showThemeButton);

document.addEventListener('click', function (event) {
  if (event.target.closest('.theme-toggle')) {
    page.dataset.theme = page.dataset.theme === 'dark' ? 'light' : 'dark';
    saveSetting('theme', page.dataset.theme);
    showThemeButton();
  }

  if (event.target.closest('.promo-close')) {
    page.classList.add('promo-closed');
    saveSetting('promo-closed', 'yes');
  }
});
