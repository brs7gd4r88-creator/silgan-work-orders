import { getOpenWorkOrders, acceptWorkOrder, assignWorkOrder, scheduleWorkOrder, startWorkOrder, completeWorkOrder, subscribeToWorkOrders } from './work-orders.js';
import { getCurrentUser } from './state.js';
import { showToast } from './app.js';

const feedList = () => document.getElementById('feed-list');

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

function renderCard(order) {
  const card = document.createElement('div');
  card.className = 'work-order-card';
  card.dataset.id = order.id;

  const user = getCurrentUser();
  const isManagement = user && user.group === 'management';

  let actionsHtml = '<div class="card-actions">';

  if (order.status === 'open') {
    actionsHtml += '<button class="btn-action btn-accept" data-action="accept">Accept</button>';
    if (isManagement) {
      actionsHtml += '<button class="btn-action btn-assign" data-action="assign">Assign</button>';
    }
  }

  if (order.status === 'accepted') {
    actionsHtml += '<button class="btn-action btn-accept" data-action="start">Start Work</button>';
    actionsHtml += '<button class="btn-action btn-schedule" data-action="schedule">Schedule</button>';
  }

  if (order.status === 'accepted' || order.status === 'in_progress') {
    actionsHtml += '<button class="btn-action btn-complete" data-action="complete">Complete</button>';
  }

  actionsHtml += '</div>';

  card.innerHTML = `
    <div class="card-header">
      <span class="card-line">Line ${order.line_number}</span>
      <span class="card-priority priority-${order.priority}">${order.priority}</span>
    </div>
    <div class="card-description">${escapeHtml(order.description)}</div>
    <div class="card-meta">
      <span>${escapeHtml(order.submitted_by)} · ${timeAgo(order.submitted_at)}</span>
      <span class="card-status status-${order.status}">${order.status.replace('_', ' ')}</span>
    </div>
    ${order.accepted_by ? `<div class="card-meta" style="margin-top:4px"><span>Accepted by: ${escapeHtml(order.accepted_by)}${order.assigned_by ? ` (assigned by ${escapeHtml(order.assigned_by)})` : ''}</span></div>` : ''}
    ${order.scheduled_date ? `<div class="card-meta" style="margin-top:4px"><span>Scheduled: ${order.scheduled_date}</span></div>` : ''}
    ${actionsHtml}
  `;

  card.addEventListener('click', (e) => {
    if (e.target.closest('.btn-action')) return;
    const actions = card.querySelector('.card-actions');
    actions.classList.toggle('visible');
  });

  card.querySelectorAll('.btn-action').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      handleAction(btn.dataset.action, order);
    });
  });

  return card;
}

async function handleAction(action, order) {
  const user = getCurrentUser();
  if (!user) return;

  const userName = user.title ? `${user.name} (${user.title})` : user.name;

  try {
    switch (action) {
      case 'accept':
        await acceptWorkOrder(order.id, userName);
        showToast('Work order accepted');
        break;
      case 'assign': {
        const assignee = prompt('Assign to (enter name):');
        if (assignee) {
          await assignWorkOrder(order.id, assignee, userName);
          showToast(`Assigned to ${assignee}`);
        }
        break;
      }
      case 'schedule': {
        const date = prompt('Schedule date (YYYY-MM-DD):');
        if (date) {
          await scheduleWorkOrder(order.id, date);
          showToast(`Scheduled for ${date}`);
        }
        break;
      }
      case 'start':
        await startWorkOrder(order.id);
        showToast('Work started');
        break;
      case 'complete':
        await completeWorkOrder(order.id);
        showToast('Work order completed');
        break;
    }
    await renderFeed();
  } catch (err) {
    showToast('Error: ' + err.message, true);
  }
}

async function renderFeed() {
  const container = feedList();
  const orders = await getOpenWorkOrders();

  if (orders.length === 0) {
    container.innerHTML = '<p class="empty-state">No open work orders.</p>';
    return;
  }

  container.innerHTML = '';
  orders.forEach(order => container.appendChild(renderCard(order)));
}

export async function initFeed() {
  await renderFeed();
  subscribeToWorkOrders(() => renderFeed());
}
