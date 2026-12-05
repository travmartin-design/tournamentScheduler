// 1. Imports

import { supabase } from './supabaseClient.js';

// 2. Page elements

const lblLoggedInUser = document.querySelector('#lblLoggedInUser');
const logoutButton = document.querySelector('#logoutButton');
const seasonsTableBody = document.querySelector('#seasonsTableBody');

// 3. Functions

async function loadSeasons() {
    const { data, error } = await supabase.from('seasons').select('*').order('name');
    if (error) {
        seasonsTableBody.textContent = "Error loading seasons.";
        console.error(error);
        return;
    }

    seasonsTableBody.replaceChildren();

    for (const season of data) {
        const tableRow = document.createElement('tr');
        const tableCell = document.createElement('td');
        tableCell.textContent = season.name;
        tableRow.append(tableCell);
        seasonsTableBody.append(tableRow);
        
        
    }
}

// 4. What runs when the page loads 

const { data: { session } } = await supabase.auth.getSession();

if (!session) {
    location.href = 'login.html';
} else {
    lblLoggedInUser.textContent = "Logged in as " + session.user.email;
    loadSeasons();
}

logoutButton.addEventListener('click', async () => {
    await supabase.auth.signOut();
    location.href = 'login.html';
});