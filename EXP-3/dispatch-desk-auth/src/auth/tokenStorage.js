// Centralizes token persistence so only this file knows which storage
// is in use. "Remember me" checked -> localStorage (survives closing the
// browser). Unchecked -> sessionStorage (cleared when the tab closes).
// Either way it's still just a JS-readable string in the browser, which
// is why real apps weigh this against httpOnly cookies — see README.md.

const STORAGE_KEY = 'dispatch-desk-token';

export function saveToken(token, remember) {
  clearToken();
  const storage = remember ? localStorage : sessionStorage;
  storage.setItem(STORAGE_KEY, token);
}

export function loadToken() {
  return localStorage.getItem(STORAGE_KEY) || sessionStorage.getItem(STORAGE_KEY) || null;
}

export function clearToken() {
  localStorage.removeItem(STORAGE_KEY);
  sessionStorage.removeItem(STORAGE_KEY);
}
