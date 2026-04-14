const screens = ['feed', 'new-order', 'calendar', 'my-work'];

function showScreen(hash) {
  const target = hash.replace('#', '') || 'feed';
  screens.forEach(id => {
    const el = document.getElementById(`screen-${id}`);
    if (el) el.classList.toggle('active', id === target);
  });

  document.querySelectorAll('nav a').forEach(a => {
    a.classList.toggle('active', a.getAttribute('href') === `#${target}`);
  });
}

export function initRouter() {
  window.addEventListener('hashchange', () => showScreen(location.hash));
  showScreen(location.hash);
}
