// 1. Imports

import { supabase } from './supabaseClient.js';
import { renderStandings, computeStandings, renderPoolStandings } from './standings.js';
import { formatDate, formatTime } from './format.js';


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

const poolStandingsTab = document.querySelector('#poolStandingsTab');
const poolStandingsSection = document.querySelector('#poolStandingsSection');
const poolStandingsContainer = document.querySelector('#poolStandingsContainer');

const scheduleCards = document.querySelector('#scheduleCards');

let rankingRules = undefined;


// 3. Functions

async function loadMatches(tournamentId) {
    const { data, error } = await supabase
        .from('matches')
        .select('*, home:teams!home_team_id(name), away:teams!away_team_id(name), sets(set_number, points_home, points_away), pools(name)')
        .eq('tournament_id', tournamentId)
        .order('match_date')
        .order('start_time')
        .order('court');

    if (error) {
        console.error(error);
        return;
    }

    tournamentBody.replaceChildren();
    scheduleCards.replaceChildren();

    for (const m of data) {
        const tableRow = document.createElement('tr');

        const dateCell = document.createElement('td');
        dateCell.className = 'seasonOnly';
        dateCell.textContent = formatDate(m.match_date ?? '');
        tableRow.append(dateCell);
        
        const timeCell = document.createElement('td');
        timeCell.textContent = m.start_time ? formatTime(m.start_time) : '';
        tableRow.append(timeCell);

        const courtCell = document.createElement('td');
        courtCell.className = 'center';
        courtCell.textContent = m.court ?? '';
        tableRow.append(courtCell);

        const stageCell = document.createElement('td');
        stageCell.className = 'center';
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

        const card = document.createElement('div');
        card.className = 'matchCard';

        const meta = document.createElement('div');
        meta.className = 'matchMeta';

        const metaParts = [
            formatDate(m.match_date),
            formatTime(m.start_time),
            m.court ? 'Court ' + m.court : '',
            m.pools?.name ? 'Pool ' + m.pools.name : ''
        ];

        meta.textContent = metaParts.filter(part => part !== '').join(' · ');
        card.append(meta);

        const homeScores = sets.map(s => s.points_home);
        const awayScores = sets.map(s => s.points_away);

        const homeSetsWon = sets.filter(s => s.points_home > s.points_away).length;
        const awaySetsWon = sets.filter(s => s.points_away > s.points_home).length;

        card.append(
            buildTeamLine(m.home?.name ?? 'TBD', homeScores, homeSetsWon > awaySetsWon),
            buildTeamLine(m.away?.name ?? 'TBD', awayScores, awaySetsWon > homeSetsWon)
        );

        if (m.label) {
            const note = document.createElement('div');
            note.className = 'matchNote';
            note.textContent = m.label;
            card.append(note);
        }

        scheduleCards.append(card);

    }

    const rows = computeStandings(data, rankingRules);

    renderStandings(rows, standingsBody);
    renderPoolStandings(rows, poolStandingsContainer);
}

function showTab(tab) {

    scheduleSection.hidden = tab !== 'schedule';
    standingsSection.hidden = tab !== 'standings';
    poolStandingsSection.hidden = tab !== 'pools'

    scheduleTab.classList.toggle('active', tab === 'schedule');
    standingsTab.classList.toggle('active', tab === 'standings');
    poolStandingsTab.classList.toggle('active', tab === 'pools');

    const activeButton = document.querySelector('.tabs button.active');
    const indicator = document.querySelector('.tabIndicator');
    indicator.style.left = activeButton.offsetLeft + 'px';
    indicator.style.width = activeButton.offsetWidth + 'px';


}

function buildTeamLine(name, scores, isWinner) {
    const line = document.createElement('div');
    line.className = 'matchTeam';
    if (isWinner) line.classList.add('winner');
    
    const nameSpan = document.createElement('span');
    nameSpan.className = 'teamName';
    nameSpan.textContent = name;
    line.append(nameSpan);

    const scoresSpan = document.createElement('span');
    scoresSpan.className = 'setScores';

    for (const score of scores) {
        const scoreSpan = document.createElement('span');
        scoreSpan.textContent = score;
        scoresSpan.append(scoreSpan);
    }

    line.append(scoresSpan);

    return line;
}

// 4. What runs when the page loads

const { data: { session } } = await supabase.auth.getSession();   // section 4
if (session) {
    adminMenu.hidden = false;
}

const { data, error } = await supabase
    .from('tournaments')
    .select('*, seasons(name), cohorts(name), locations(name, address, city, map)')
    .eq('public_id', publicId)
    .single();

if (error) {
    tournamentTitle.textContent = 'Tournament not found.';
    console.error(error);
} else {

    rankingRules = data.standings_rules?.ranking;

    showTab('schedule');

    if (data.kind === 'season') {
        tournamentTitle.textContent = data.seasons.name + ' Season – ' + data.cohorts.name;
        tournamentDate.hidden = true;
        tournamentTime.hidden = true;
        document.body.classList.toggle('season', data.kind === 'season');
    } else {

        const date = new Date(data.date + 'T00:00');
        tournamentTitle.textContent = 'Maverick RTC Invitational – ' + data.cohorts.name;
        tournamentDate.textContent = '📅 ' + date.toLocaleDateString('en-CA', {
            weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
        });

        tournamentTime.textContent = '🕗 ' + formatTime(data.start_time) + ' – ' + formatTime(data.end_time);
    }

    if (data.locations) {
        tournamentLocation.textContent = '📍 ' + data.locations.name + ', ' + data.locations.address + ', ' + data.locations.city;
        tournamentLocation.href = data.locations.map;
    } else {
        tournamentLocation.hidden = true;
    }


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

poolStandingsTab.addEventListener('click', () => showTab('pools'));

document.addEventListener('click', (event) => {
    if (!adminMenu.contains(event.target)) {
        adminMenu.open = false;
    }
});

