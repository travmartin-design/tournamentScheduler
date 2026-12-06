// 1. Imports

import { supabase } from './supabaseClient.js';

// 2. Reading the link + page elements

const params = new URLSearchParams(location.search);
const publicId = params.get('id');
const adminMenu = document.querySelector('#adminMenu');

const tournamentTitle = document.querySelector('#tournamentTitle');
const tournamentDate = document.querySelector('#tournamentDate');
const tournamentTime = document.querySelector('#tournamentTime');
const tournamentLocation = document.querySelector('#tournamentLocation');
const tournamentBody = document.querySelector('#tournamentBody');
const scheduleTab = document.querySelector('#scheduleTab');
const standingsTab = document.querySelector('#standingsTab');
const scheduleSection = document.querySelector('#scheduleSection');
const standingsSection = document.querySelector('#standingsSection');
const standingsBody = document.querySelector('#standingsBody');


// 3. Functions

function formatTime(time) {
    if (!time) return '';
    const [hours, minutes] = time.split(':').map(Number);
    const date = new Date();
    date.setHours(hours, minutes);
    return date.toLocaleTimeString('en-CA', { hour: 'numeric', minute: '2-digit' });
}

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
        timeCell.textContent = m.start_time ? formatTime(m.start_time) : '';
        tableRow.append(timeCell);

        const courtCell = document.createElement('td');
        courtCell.textContent = m.court ?? '';
        tableRow.append(courtCell);

        const stageCell = document.createElement('td');
        stageCell.textContent = m.stage;
        tableRow.append(stageCell);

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

        const noteCell = document.createElement('td');
        noteCell.textContent = m.label ?? '';
        tableRow.append(noteCell);

        tournamentBody.append(tableRow);
    }
    renderStandings(data);
}

function showTab(tab) {
    const showSchedule = tab === 'schedule';
    scheduleSection.hidden = !showSchedule;
    standingsSection.hidden = showSchedule;
    scheduleTab.classList.toggle('active', showSchedule);
    standingsTab.classList.toggle('active', !showSchedule);
}

function renderStandings(matches) {
    const tally = {};

    function getTeam(id, name) {
        if (!tally[id]) {
            tally[id] = { name: name, setsWon: 0, setsLost: 0, pointsFor: 0, pointsAgainst: 0 };
        }
        return tally[id];
    }

    for (const m of matches) {
        if (m.stage !== 'pool' || !m.home || !m.away) continue;

        const home = getTeam(m.home_team_id, m.home.name);
        const away = getTeam(m.away_team_id, m.away.name);

        for (const s of m.sets) {
            home.pointsFor += s.points_home;
            home.pointsAgainst += s.points_away;
            away.pointsFor += s.points_away;
            away.pointsAgainst += s.points_home;

            if (s.points_home > s.points_away) {
                home.setsWon++;
                away.setsLost++;
            } else if (s.points_away > s.points_home) {
                away.setsWon++;
                home.setsLost++;
            }
        }
    }

    const rows = Object.values(tally);
    for (const r of rows) {
        const setsPlayed = r.setsWon + r.setsLost;
        r.setRatio = setsPlayed === 0 ? 0 : r.setsWon / setsPlayed;
        const pointsPlayed = r.pointsFor + r.pointsAgainst;
        r.pointRatio = pointsPlayed === 0 ? 0 : r.pointsFor / pointsPlayed;
    }

    rows.sort((a, b) =>
        (b.setsWon - a.setsWon) ||
        (b.setRatio - a.setRatio) ||
        (b.pointRatio - a.pointRatio)
    );

    const show = (x) => Number.isFinite(x) ? x.toFixed(3) : '—';

    standingsBody.replaceChildren();
    rows.forEach((r, i) => {
        const tableRow = document.createElement('tr');
        for (const value of [i + 1, r.name, r.setsWon, r.setsWon + '-' + r.setsLost, show(r.setRatio), show(r.pointRatio)]) {
            const cell = document.createElement('td');
            cell.textContent = value;
            tableRow.append(cell);
        }
        standingsBody.append(tableRow);
    });
}

// 4. What runs when the page loads

const { data: { session } } = await supabase.auth.getSession();   // section 4
if (session) {
    adminMenu.hidden = false;
}

const { data, error } = await supabase
    .from('tournaments')
    .select('*, cohorts(name), locations(name, address, city, map)')
    .eq('public_id', publicId)
    .single();

if (error) {
    tournamentTitle.textContent = 'Tournament not found.';
    console.error(error);
} else {
    const date = new Date(data.date + 'T00:00');
    tournamentTitle.textContent = 'Maverick RTC Invitational – ' + data.cohorts.name;
    tournamentDate.textContent = '📅 ' + date.toLocaleDateString('en-CA', {
        weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
    });

    tournamentTime.textContent = '🕗 ' + formatTime(data.start_time) + ' – ' + formatTime(data.end_time);

    tournamentLocation.textContent = '📍 ' + data.locations.name + ', ' + data.locations.address + ', ' + data.locations.city;
    tournamentLocation.href = data.locations.map;
    await loadMatches(data.id);
    supabase.channel('tournament-updates')
    .on('postgres_changes', { event: '*', schema: 'public', table: 'sets' }, () => loadMatches(data.id))
    .on('postgres_changes', { event: '*', schema: 'public', table: 'matches' }, () => loadMatches(data.id))
    .subscribe();
    setInterval(() => loadMatches(data.id), 300000);
}

//5. Event listeners

scheduleTab.addEventListener('click', () => showTab('schedule'));

standingsTab.addEventListener('click', () => showTab('standings'));

document.addEventListener('click', (event) => {
    if (!adminMenu.contains(event.target)) {
        adminMenu.open = false;
    }
});

