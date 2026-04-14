import { initRouter } from './router.js';
import { loadPeople, initIdentityPicker } from './people.js';

export function showToast(message, isError = false) {
  let toast = document.querySelector('.toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.className = 'toast';
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.classList.toggle('error', isError);
  toast.classList.add('visible');
  setTimeout(() => toast.classList.remove('visible'), 3000);
}

document.addEventListener('DOMContentLoaded', async () => {
  await loadPeople();
  initIdentityPicker();
  initRouter();
});
