// 1. Imports
import { supabase } from './supabaseClient.js';
import { getMyRole } from './auth.js';

// 2. Page elements
const lblLoggedInUser = document.querySelector('#lblLoggedInUser');
const homeLink = document.querySelector('#homeLink');
const logoutButton = document.querySelector('#logoutButton');
const passwordForm = document.querySelector('#passwordForm');
const newPassword = document.querySelector('#newPassword');
const confirmPassword = document.querySelector('#confirmPassword');
const passwordMessage = document.querySelector('#passwordMessage');

// 4. What runs when the page loads
const {
    data: { session },
} = await supabase.auth.getSession();
const role = await getMyRole();

if (!role) {
    location.replace('login.html');
} else {
    lblLoggedInUser.textContent = 'Logged in as ' + session.user.email;
    homeLink.href = role === 'admin' ? 'admin.html' : 'convenor.html';
}

// 5. Listeners
logoutButton.addEventListener('click', async () => {
    await supabase.auth.signOut();
    location.href = 'login.html';
});

passwordForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    passwordMessage.textContent = '';

    if (newPassword.value !== confirmPassword.value) {
        passwordMessage.textContent = "The passwords don't match.";
        return;
    }

    const sendButton = passwordForm.querySelector('button');
    sendButton.disabled = true;

    const { error } = await supabase.auth.updateUser({
        password: newPassword.value,
    });

    sendButton.disabled = false;

    if (error) {
        passwordMessage.textContent = error.message;
        console.error(error);
    } else {
        passwordMessage.textContent = 'Password changed.';
        passwordForm.reset();
    }
});
