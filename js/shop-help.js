import { supabase } from './supabase-client.js';
import { getCurrentUser } from './state.js';
import { showToast } from './app.js';

export function initShopHelp() {
  const btn = document.getElementById('shop-help-btn');
  const modal = document.getElementById('shop-help-modal');
  const cancelBtn = document.getElementById('shop-help-cancel');
  const sendBtn = document.getElementById('shop-help-send');
  const lineSelect = document.getElementById('shop-help-line');
  const noteInput = document.getElementById('shop-help-note');

  btn.addEventListener('click', () => {
    modal.classList.remove('hidden');
    lineSelect.value = '';
    noteInput.value = '';
  });

  cancelBtn.addEventListener('click', () => {
    modal.classList.add('hidden');
  });

  sendBtn.addEventListener('click', async () => {
    const user = getCurrentUser();
    if (!user) {
      showToast('Please select your identity first', true);
      return;
    }

    const line = parseInt(lineSelect.value);
    if (!line) {
      showToast('Please select a line', true);
      return;
    }

    const userName = user.title ? `${user.name} (${user.title})` : user.name;

    sendBtn.disabled = true;
    sendBtn.textContent = 'Sending...';

    try {
      const { error } = await supabase
        .from('shop_help_requests')
        .insert({
          line_number: line,
          requested_by: userName,
          note: noteInput.value.trim() || null
        });

      if (error) throw error;

      modal.classList.add('hidden');
      showToast('Shop help request sent!');
    } catch (err) {
      showToast('Error: ' + err.message, true);
    } finally {
      sendBtn.disabled = false;
      sendBtn.textContent = 'Send Alert';
    }
  });

  modal.addEventListener('click', (e) => {
    if (e.target === modal) modal.classList.add('hidden');
  });
}
