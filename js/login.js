// 1. Imports

import { supabase } from './supabaseClient.js';
import { getMyRole } from './auth.js';

// 2. Page elements

const loginForm = document.querySelector('#loginForm');
const loginMessage = document.querySelector('#loginMessage');

// 3. Functions

async function goToHomePage() {
    const role = await getMyRole();

    if (role === 'admin') {
        location.replace('admin.html');
    } else if (role === 'convenor') {
        location.replace('convenor.html');
    } else {
        await supabase.auth.signOut();
        loginMessage.textContent = "This account doesn't have access yet. Please contact the administrator.";
    }
}

// 4. What runs when the page loads

const {
    data: { session },
} = await supabase.auth.getSession();
if (session) {
    await goToHomePage();
}

// 5. Listeners

loginForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    loginMessage.textContent = '';

    const loginEmail = document.querySelector('#userEmail').value;
    const loginPassword = document.querySelector('#userPassword').value;
    const { data, error } = await supabase.auth.signInWithPassword({
        email: loginEmail,
        password: loginPassword,
    });
    if (error) {
        loginMessage.textContent = error.message;
    } else {
        await goToHomePage();
    }
});
