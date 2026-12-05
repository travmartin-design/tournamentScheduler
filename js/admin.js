import { supabase } from './supabaseClient.js';
const { data: {session} } = await supabase.auth.getSession();

const lblLoggedInUser = document.querySelector('#lblLoggedInUser');
const logoutButton = document.querySelector('#logoutButton');

if (!session) {
    location.href = 'login.html';
} else {
    lblLoggedInUser.textContent = "Logged in as " + session.user.email;
}

logoutButton.addEventListener('click', async () => {
    await supabase.auth.signOut();
    location.href = 'login.html';
});
