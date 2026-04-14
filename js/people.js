import { supabase } from './supabase-client.js';
import { getCurrentUser, setCurrentUser } from './state.js';

let allPeople = [];

export async function loadPeople() {
  const { data, error } = await supabase
    .from('people')
    .select('*')
    .order('group')
    .order('line_number')
    .order('name');

  if (error) {
    console.error('Failed to load people:', error);
    return;
  }

  allPeople = data;
}

export function getPeople() {
  return allPeople;
}

export function getPeopleByGroup(group) {
  return allPeople.filter(p => p.group === group);
}

function formatPersonName(person) {
  if (person.title) return `${person.name} (${person.title})`;
  return person.name;
}

export function initIdentityPicker() {
  const overlay = document.getElementById('identity-picker');
  const select = document.getElementById('person-select');
  const confirmBtn = document.getElementById('person-confirm');
  const changeBtn = document.getElementById('change-user');
  const nameDisplay = document.getElementById('current-user-name');

  function populateSelect() {
    select.innerHTML = '<option value="">Select your name...</option>';

    const groups = [
      { key: 'management', label: 'Management' },
      { key: 'shop', label: 'Shop' },
      { key: 'line', label: 'Line Mechanics' }
    ];

    groups.forEach(({ key, label }) => {
      const group = document.createElement('optgroup');
      group.label = label;
      allPeople
        .filter(p => p.group === key)
        .forEach(p => {
          const opt = document.createElement('option');
          opt.value = p.id;
          opt.textContent = formatPersonName(p);
          group.appendChild(opt);
        });
      select.appendChild(group);
    });
  }

  function showPicker() {
    populateSelect();
    overlay.classList.remove('hidden');
  }

  function hidePicker() {
    overlay.classList.add('hidden');
  }

  function updateHeader() {
    const user = getCurrentUser();
    if (user) {
      nameDisplay.textContent = formatPersonName(user);
    }
  }

  const existing = getCurrentUser();
  if (!existing) {
    showPicker();
  } else {
    updateHeader();
  }

  select.addEventListener('change', () => {
    confirmBtn.disabled = !select.value;
  });

  confirmBtn.addEventListener('click', () => {
    const person = allPeople.find(p => p.id === parseInt(select.value));
    if (person) {
      setCurrentUser(person);
      updateHeader();
      hidePicker();
    }
  });

  changeBtn.addEventListener('click', showPicker);
}
