const STORAGE_KEY = 'silgan_current_user';

export function getCurrentUser() {
  const stored = localStorage.getItem(STORAGE_KEY);
  return stored ? JSON.parse(stored) : null;
}

export function setCurrentUser(person) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(person));
}

export function clearCurrentUser() {
  localStorage.removeItem(STORAGE_KEY);
}
