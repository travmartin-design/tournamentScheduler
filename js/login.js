import { supabase } from './supabaseClient.js';

const { data: { session } } = await supabase.auth.getSession();
if (session) {
    location.replace('admin.html');
}

const loginForm = document.querySelector('#loginForm');
const loginMessage = document.querySelector('#loginMessage');

loginForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    loginMessage.textContent = "";

    const loginEmail = document.querySelector('#userEmail').value;
    const loginPassword = document.querySelector('#userPassword').value;
    const { data, error} = await supabase.auth.signInWithPassword({ email: loginEmail, password: loginPassword});
    if (error) {
        loginMessage.textContent = error.message;
    } else {
        location.href = 'admin.html';
    }

   
});