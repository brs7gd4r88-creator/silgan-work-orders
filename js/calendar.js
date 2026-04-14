import { getWorkOrdersForDate } from './work-orders.js';
import { supabase } from './supabase-client.js';

let currentYear;
let currentMonth;
let selectedDate = null;

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'];

function pad(n) { return String(n).padStart(2, '0'); }

function formatDate(y, m, d) {
  return `${y}-${pad(m + 1)}-${pad(d)}`;
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

async function getDatesWithOrders(year, month) {
  const startDate = formatDate(year, month, 1);
  const lastDay = new Date(year, month + 1, 0).getDate();
  const endDate = formatDate(year, month, lastDay);

  const { data } = await supabase
    .from('work_orders')
    .select('scheduled_date, completed_at')
    .or(`scheduled_date.gte.${startDate},completed_at.gte.${startDate}T00:00:00`)
    .or(`scheduled_date.lte.${endDate},completed_at.lte.${endDate}T23:59:59`);

  const dates = new Set();
  (data || []).forEach(row => {
    if (row.scheduled_date) dates.add(row.scheduled_date);
    if (row.completed_at) dates.add(row.completed_at.split('T')[0]);
  });
  return dates;
}

async function renderCalendar() {
  const grid = document.getElementById('calendar-grid');
  const label = document.getElementById('cal-month-label');
  const detail = document.getElementById('calendar-day-detail');

  label.textContent = `${MONTHS[currentMonth]} ${currentYear}`;
  detail.classList.add('hidden');
  detail.innerHTML = '';

  const datesWithOrders = await getDatesWithOrders(currentYear, currentMonth);

  const firstDayOfMonth = new Date(currentYear, currentMonth, 1).getDay();
  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
  const today = new Date();
  const todayStr = formatDate(today.getFullYear(), today.getMonth(), today.getDate());

  grid.innerHTML = '';

  DAYS.forEach(day => {
    const cell = document.createElement('div');
    cell.className = 'cal-header-cell';
    cell.textContent = day;
    grid.appendChild(cell);
  });

  for (let i = 0; i < firstDayOfMonth; i++) {
    const cell = document.createElement('div');
    cell.className = 'cal-cell other-month';
    grid.appendChild(cell);
  }

  for (let d = 1; d <= daysInMonth; d++) {
    const dateStr = formatDate(currentYear, currentMonth, d);
    const cell = document.createElement('div');
    cell.className = 'cal-cell';
    cell.textContent = d;

    if (dateStr === todayStr) cell.classList.add('today');
    if (datesWithOrders.has(dateStr)) cell.classList.add('has-orders');
    if (dateStr === selectedDate) cell.classList.add('selected');

    cell.addEventListener('click', () => showDayDetail(dateStr, d));
    grid.appendChild(cell);
  }
}

async function showDayDetail(dateStr, dayNum) {
  selectedDate = dateStr;
  const detail = document.getElementById('calendar-day-detail');

  document.querySelectorAll('.cal-cell.selected').forEach(c => c.classList.remove('selected'));
  document.querySelectorAll('.cal-cell').forEach(c => {
    if (c.textContent == dayNum && !c.classList.contains('other-month')) {
      c.classList.add('selected');
    }
  });

  try {
    const orders = await getWorkOrdersForDate(dateStr);

    if (orders.length === 0) {
      detail.innerHTML = '<p class="empty-state">No work orders for this date.</p>';
    } else {
      detail.innerHTML = '';
      orders.forEach(order => {
        const card = document.createElement('div');
        card.className = 'work-order-card';
        card.innerHTML = `
          <div class="card-header">
            <span class="card-line">Line ${order.line_number}</span>
            <span class="card-status status-${order.status}">${order.status.replace('_', ' ')}</span>
          </div>
          <div class="card-description">${escapeHtml(order.description)}</div>
          <div class="card-meta">
            <span>${escapeHtml(order.submitted_by)}</span>
            <span class="card-priority priority-${order.priority}">${order.priority}</span>
          </div>
          ${order.accepted_by ? `<div class="card-meta" style="margin-top:4px"><span>Handled by: ${escapeHtml(order.accepted_by)}</span></div>` : ''}
        `;
        detail.appendChild(card);
      });
    }

    detail.classList.remove('hidden');
  } catch (err) {
    detail.innerHTML = '<p class="empty-state">Error loading orders.</p>';
    detail.classList.remove('hidden');
  }
}

export function initCalendar() {
  const now = new Date();
  currentYear = now.getFullYear();
  currentMonth = now.getMonth();

  document.getElementById('cal-prev').addEventListener('click', () => {
    currentMonth--;
    if (currentMonth < 0) { currentMonth = 11; currentYear--; }
    selectedDate = null;
    renderCalendar();
  });

  document.getElementById('cal-next').addEventListener('click', () => {
    currentMonth++;
    if (currentMonth > 11) { currentMonth = 0; currentYear++; }
    selectedDate = null;
    renderCalendar();
  });

  window.addEventListener('hashchange', () => {
    if (location.hash === '#calendar') renderCalendar();
  });

  if (location.hash === '#calendar') renderCalendar();
}
