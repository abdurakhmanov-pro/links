import { supabase, routes, showMessage } from './app.js';

const emailEl = document.getElementById('email');
const passwordEl = document.getElementById('password');
const roleEl = document.getElementById('role');
const messageEl = document.getElementById('authMessage');

async function redirectIfLoggedIn() {
  const { data: { session } } = await supabase.auth.getSession();
  if (session) {
    const role = session.user.user_metadata.role;
    window.location.href = routes[role] || '/auth.html';
  }
}
redirectIfLoggedIn();

async function signup() {
  const { error } = await supabase.auth.signUp({
    email: emailEl.value,
    password: passwordEl.value,
    options: { data: { role: roleEl.value } }
  });
  if (error) return showMessage(messageEl, error.message, true);
  showMessage(messageEl, "Ro'yxatdan o'tildi. Email tasdiqlashni tekshiring.");
}

async function login() {
  const { data, error } = await supabase.auth.signInWithPassword({
    email: emailEl.value,
    password: passwordEl.value
  });
  if (error) return showMessage(messageEl, error.message, true);
  const role = data.user.user_metadata.role;
  window.location.href = routes[role] || '/auth.html';
}

document.getElementById('signupBtn').addEventListener('click', signup);
document.getElementById('loginBtn').addEventListener('click', login);
