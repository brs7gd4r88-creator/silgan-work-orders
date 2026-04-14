import { initRouter } from './router.js';
import { loadPeople, initIdentityPicker } from './people.js';
import { initFeed } from './feed.js';
import { initNewOrderForm } from './new-order.js';
import { initMyWork } from './my-work.js';
import { initCalendar } from './calendar.js';
import { initShopHelp } from './shop-help.js';
import { initNotifications } from './notifications.js';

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
  await initFeed();
  initNewOrderForm();
  initMyWork();
  initCalendar();
  initShopHelp();
  initNotifications();
});
