// 1. Imports

import { supabase } from './supabaseClient.js';

// 2. Reading the link + page elements

const params = new URLSearchParams(location.search);
const publicId = params.get('id');

const tournamentTitle = document.querySelector('#tournamentTitle');
const tournamentDetails = document.querySelector('#tournamentDetails');
const tournamentBody = document.querySelector('#tournamentBody');

// 3. Functions

async function loadMatches(tournamentId) {
    const { data, error } = await supabase
        .from('matches')
        .select('*, home:teams!home_team_id(name), away:teams!away_team_id(name), sets(set_number, points_home, points_away)')
        .eq('tournament_id', tournamentId)
        .order('start_time')
        .order('court');

    if (error) {
        console.error(error);
        return;
    }

    tournamentBody.replaceChildren();

    for (const m of data) {
        const tableRow = document.createElement('tr');

        const timeCell = document.createElement('td');
        timeCell.textContent = m.start_time ? m.start_time.slice(0, 5) : '';
        tableRow.append(timeCell);

        const courtCell = document.createElement('td');
        courtCell.textContent = m.court ?? '';
        tableRow.append(courtCell);

        const homeCell = document.createElement('td');
        homeCell.textContent = m.home?.name ?? 'TBD';
        tableRow.append(homeCell);

        const awayCell = document.createElement('td');
        awayCell.textContent = m.away?.name ?? 'TBD';
        tableRow.append(awayCell);

        const sets = m.sets.sort((a, b) => a.set_number - b.set_number);
        const scoreText = sets.map(s => s.points_home + '–' + s.points_away).join(', ');

        const scoreCell = document.createElement('td');
        scoreCell.textContent = scoreText;
        tableRow.append(scoreCell);

        tournamentBody.append(tableRow);
    }
}

// 4. What runs when the page loads

const { data, error } = await supabase
    .from('tournaments')
    .select('*, cohorts(name), locations(name, address, city)')
    .eq('public_id', publicId)
    .single();

if (error) {
    tournamentTitle.textContent = 'Tournament not found.';
    console.error(error);
} else {
    tournamentTitle.textContent = 'Maverick RTC Invitational – ' + data.cohorts.name;
    tournamentDetails.textContent =
        data.date + ' · ' + data.start_time.slice(0, 5) + '–' + data.end_time.slice(0, 5) +
        ' · ' + data.locations.name + ', ' + data.locations.address + ', ' + data.locations.city;
    await loadMatches(data.id);
    setInterval(() => loadMatches(data.id), 60000);
}

