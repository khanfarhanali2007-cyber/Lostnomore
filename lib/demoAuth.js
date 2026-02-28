export function setDemoUser(user) {
  try {
    localStorage.setItem('demoUser', JSON.stringify(user));
  } catch (e) { }
}

export function getDemoUser() {
  try {
    const v = localStorage.getItem('demoUser');
    return v ? JSON.parse(v) : null;
  } catch (e) { return null; }
}

export function clearDemoUser() {
  try { localStorage.removeItem('demoUser'); } catch (e) { }
}
