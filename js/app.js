const SUPABASE_URL = 'https://YOUR_PROJECT.supabase.co';
const SUPABASE_ANON_KEY = 'YOUR_SUPABASE_ANON_KEY';

export const supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

export const routes = {
  client: '/client-dashboard.html',
  driver: '/driver-dashboard.html'
};

export function showMessage(el, msg, isError = false) {
  if (!el) return;
  el.textContent = msg;
  el.style.color = isError ? '#ff6b8a' : '#7CFFB2';
}

export function formatMoney(amount) {
  return new Intl.NumberFormat('uz-UZ', { style: 'currency', currency: 'UZS', maximumFractionDigits: 0 }).format(amount);
}

export async function requireSession(expectedRole) {
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) {
    window.location.href = '/auth.html';
    return null;
  }
  if (expectedRole && session.user.user_metadata.role !== expectedRole) {
    window.location.href = routes[session.user.user_metadata.role] ?? '/auth.html';
    return null;
  }
  return session;
}
