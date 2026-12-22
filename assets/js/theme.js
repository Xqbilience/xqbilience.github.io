// Luka Homepage theme toggle, with a light default and local SVG icons.
(function() {
  const root = document.documentElement;
  const themeToggle = document.getElementById('themeToggle');

  function setTheme(isDark) {
    root.setAttribute('data-theme', isDark ? 'dark' : 'light');
    themeToggle.title = isDark ? '切换浅色模式' : '切换深色模式';
    themeToggle.setAttribute('aria-label', themeToggle.title);
  }

  setTheme(root.getAttribute('data-theme') === 'dark');
  themeToggle.addEventListener('click', () => {
    const isDark = root.getAttribute('data-theme') !== 'dark';
    setTheme(isDark);
    try { localStorage.setItem('theme', isDark ? 'dark' : 'light'); } catch (e) {}
  });
})();
