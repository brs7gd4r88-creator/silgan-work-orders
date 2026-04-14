import { createWorkOrder } from './work-orders.js';
import { getCurrentUser } from './state.js';
import { showToast } from './app.js';

export function initNewOrderForm() {
  const form = document.getElementById('new-order-form');

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const user = getCurrentUser();
    if (!user) {
      showToast('Please select your identity first', true);
      return;
    }

    const userName = user.title ? `${user.name} (${user.title})` : user.name;

    const line_number = parseInt(document.getElementById('order-line').value);
    const description = document.getElementById('order-description').value.trim();
    const priority = document.getElementById('order-priority').value;

    if (!line_number || !description) {
      showToast('Please fill in all fields', true);
      return;
    }

    const submitBtn = form.querySelector('button[type="submit"]');
    submitBtn.disabled = true;
    submitBtn.textContent = 'Submitting...';

    try {
      await createWorkOrder({
        line_number,
        description,
        priority,
        submitted_by: userName
      });

      showToast('Work order submitted');
      form.reset();
      location.hash = '#feed';
    } catch (err) {
      showToast('Error: ' + err.message, true);
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = 'Submit Work Order';
    }
  });
}
