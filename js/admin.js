// 1. Imports

import { supabase } from './supabaseClient.js';
import { friendlyError } from './errors.js';

// 2. Page elements

const lblLoggedInUser = document.querySelector('#lblLoggedInUser');
const logoutButton = document.querySelector('#logoutButton');
const seasonsTableBody = document.querySelector('#seasonsTableBody');
const addSeasonForm = document.querySelector('#addSeasonForm');
const addSeasonName = document.querySelector('#addSeasonName');
const addSeasonMessage = document.querySelector('#addSeasonMessage');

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

// 5. Listeners

addSeasonForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const seasonName = addSeasonName.value.trim();
    if (seasonName === "") {
        addSeasonMessage.textContent = "Please enter a season name.";
        return;
    }
    const { error } = await supabase.from('seasons').insert({ name: seasonName });
    if (error) {
        addSeasonMessage.textContent = friendlyError(error);
        console.error(error);
    } else {
        addSeasonMessage.textContent = "Season added.";
        addSeasonForm.reset();
        await loadSeasons();
    }

});