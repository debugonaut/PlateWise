// Login session helpers (token + user kept in localStorage).
const KEY = 'platewise_session';

export const getSession = () => {
  try {
    return JSON.parse(localStorage.getItem(KEY) || 'null');
  } catch {
    return null;
  }
};

export const saveSession = (session) => {
  try {
    localStorage.setItem(KEY, JSON.stringify(session));
  } catch {
    // storage can be blocked; the session still works for this tab
  }
};

export const clearSession = () => {
  try {
    localStorage.removeItem(KEY);
  } catch {
    // ignore
  }
};

export const authHeaders = () => {
  const session = getSession();
  return session && session.token ? { Authorization: `Bearer ${session.token}` } : {};
};

export const authFetch = (url, options = {}) =>
  fetch(url, {
    ...options,
    headers: { ...(options.headers || {}), ...authHeaders() },
  });
