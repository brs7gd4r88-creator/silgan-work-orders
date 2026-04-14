import { getWorkOrdersByPerson, subscribeToWorkOrders } from './work-orders.js';
import { getCurrentUser } from './state.js';

function timeAgo(dateStr) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

async function renderMyWork() {
  const container = document.getElementById('my-work-list');
  const user = getCurrentUser();

  if (!user) {
    container.innerHTML = '<p class="empty-state">Select your identity to see your work.</p>';
    return;
  }

  const userName = user.title ? `${user.name} (${user.title})` : user.name;

  try {
    const orders = await getWorkOrdersByPerson(userName);

    if (orders.length === 0) {
      container.innerHTML = '<p class="empty-state">No work orders assigned to you.</p>';
      return;
    }

    container.innerHTML = '';
    orders.forEach(order => {
      const card = document.createElement('div');
      card.className = 'work-order-card';

      const role = order.accepted_by === userName ? 'Accepted by you' : 'Submitted by you';

      card.innerHTML = `
        <div class="card-header">
          <span class="card-line">Line ${order.line_number}</span>
          <span class="card-priority priority-${order.priority}">${order.priority}</span>
        </div>
        <div class="card-description">${escapeHtml(order.description)}</div>
        <div class="card-meta">
          <span>${role} · ${timeAgo(order.submitted_at)}</span>
          <span class="card-status status-${order.status}">${order.status.replace('_', ' ')}</span>
        </div>
        ${order.scheduled_date ? `<div class="card-meta" style="margin-top:4px"><span>Scheduled: ${order.scheduled_date}</span></div>` : ''}
      `;

      container.appendChild(card);
    });
  } catch (err) {
    container.innerHTML = '<p class="empty-state">Error loading work orders.</p>';
  }
}

export function initMyWork() {
  window.addEventListener('hashchange', () => {
    if (location.hash === '#my-work') renderMyWork();
  });

  subscribeToWorkOrders(() => {
    if (location.hash === '#my-work') renderMyWork();
  });

  if (location.hash === '#my-work') renderMyWork();
}
