// 1. Imports
import { supabase } from './supabaseClient.js';
import { getMyRole } from './auth.js';
import { formatDate, formatTime } from './format.js';
import { buildTournamentCard } from './cards.js';

// 2. Page elements
const lblLoggedInUser = document.querySelector('#lblLoggedInUser');
const logoutButton = document.querySelector('#logoutButton');
const tournamentsTableBody = document.querySelector('#tournamentsTableBody');
const tournamentCards = document.querySelector('#tournamentCards');

// 3. Functions
async function loadMyTournaments(userId) {
    const { data, error } = await supabase
        .from('tournament_convenors')
        .select('tournaments(*, seasons(name), cohorts(name), locations(name))')
        .eq('user_id', userId);

    if (error) {
        tournamentsTableBody.textContent = 'Error loading tournaments.';
        console.error(error);
        return;
    }

    const tournaments = data.map((row) => row.tournaments);

    tournamentsTableBody.replaceChildren();
    tournamentCards.replaceChildren();

    for (const tournament of tournaments) {
        const tableRow = document.createElement('tr');

        const values = [
            tournament.seasons.name,
            tournament.kind === 'season' ? 'Season' : 'Tournament',
            formatDate(tournament.date),
            tournament.cohorts.name,
            tournament.locations?.name ?? '',
            formatTime(tournament.start_time),
            formatTime(tournament.end_time),
        ];
        for (const value of values) {
            const cell = document.createElement('td');
            cell.textContent = value;
            tableRow.append(cell);
        }

        const linksCell = document.createElement('td');
        const manageLink = document.createElement('a');
        manageLink.href = 'manage.html?id=' + tournament.id;
        manageLink.textContent = 'Manage';
        manageLink.target = '_blank';
        const viewLink = document.createElement('a');
        viewLink.href = 'tournament.html?id=' + tournament.public_id;
        viewLink.textContent = 'View';
        viewLink.target = '_blank';
        linksCell.append(manageLink, ' | ', viewLink);
        tableRow.append(linksCell);

        tournamentsTableBody.append(tableRow);
        tournamentCards.append(buildTournamentCard(tournament));
    }
}

// 4. What runs when the page loads
const {
    data: { session },
} = await supabase.auth.getSession();
const role = await getMyRole();

if (role !== 'convenor') {
    location.replace(role === 'admin' ? 'admin.html' : 'login.html');
} else {
    lblLoggedInUser.textContent = 'Logged in as ' + session.user.email;
    await loadMyTournaments(session.user.id);
}

// 5. Listeners
logoutButton.addEventListener('click', async () => {
    await supabase.auth.signOut();
    location.href = 'login.html';
});
