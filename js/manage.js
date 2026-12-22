// 1. Imports

import { supabase } from './supabaseClient.js';
import { friendlyError } from './errors.js';
import { renderStandings, computeStandings, renderPoolStandings } from './standings.js';
import { assignPlayoffBrackets, buildMatchups, renderPlayoffs } from './playoffs.js';
import { formatDate, formatTime } from './format.js';
import { buildMatchCard } from './cards.js';
import { getMyRole } from './auth.js';

// 2. Page elements

const tournamentId = Number(new URLSearchParams(location.search).get('id'));

const lblLoggedInUser = document.querySelector('#lblLoggedInUser');
const logoutButton = document.querySelector('#logoutButton');

const matchesTableBody = document.querySelector('#matchesTableBody');
const addMatchForm = document.querySelector('#addMatchForm');
const addMatchHome = document.querySelector('#addMatchHome');
const addMatchAway = document.querySelector('#addMatchAway');
const addMatchPool = document.querySelector('#addMatchPool');
const addMatchDate = document.querySelector('#addMatchDate');
const addMatchTime = document.querySelector('#addMatchTime');
const addMatchCourt = document.querySelector('#addMatchCourt');
const addMatchStage = document.querySelector('#addMatchStage');
const addMatchNote = document.querySelector('#addMatchLabel');
const addMatchMessage = document.querySelector('#addMatchMessage');

const tabButtons = document.querySelectorAll('.tabs button');
const tabSections = document.querySelectorAll('main > section');

const scoreDialog = document.querySelector('#scoreDialog');
const scoreForm = document.querySelector('#scoreForm');
const scoreHomeName = document.querySelector('#scoreHomeName');
const scoreAwayName = document.querySelector('#scoreAwayName');
const scoreMessage = document.querySelector('#scoreMessage');
const scoreCancel = document.querySelector('#scoreCancel');

const publicLink = document.querySelector('#publicLink');

const registrationsTableBody = document.querySelector('#registrationsTable tbody');
const addRegistrationForm = document.querySelector('#addRegistrationForm');
const addRegistrationTeam = document.querySelector('#addRegistrationTeam');
const registrationMessage = document.querySelector('#registrationMessage');

const manageTitle = document.querySelector('#manageTitle');

const standingsBody = document.querySelector('#standingsBody');

const editMatchDialog = document.querySelector('#editMatchDialog');
const editMatchForm = document.querySelector('#editMatchForm');
const editMatchDate = document.querySelector('#editMatchDate');
const editMatchTime = document.querySelector('#editMatchTime');
const editMatchCourt = document.querySelector('#editMatchCourt');
const editMatchHome = document.querySelector('#editMatchHome');
const editMatchAway = document.querySelector('#editMatchAway');
const editMatchStage = document.querySelector('#editMatchStage');
const editMatchPool = document.querySelector('#editMatchPool');
const editMatchNote = document.querySelector('#editMatchNote');
const editMatchMessage = document.querySelector('#editMatchMessage');
const editMatchCancel = document.querySelector('#editMatchCancel');

let currentMatch = null;

const poolStandingsContainer = document.querySelector('#poolStandingsContainer');

let rankingRules = undefined;
let standingsRules = {};
let maxSets = 3;

const tiebreakerList = document.querySelector('#tiebreakerList');
const availableTiebreakers = document.querySelector('#availableTiebreakers');

const TIEBREAKER_LABELS = {
    setsWon: 'Sets won',
    headToHead: 'Head-to-head',
    setRatio: 'Set ratio',
    pointRatio: 'Point ratio',
    matchPoints: 'Match points',
    pointDiff: 'Point differential'
};

const saveRulesButton = document.querySelector('#saveRulesButton');
const rulesMessage = document.querySelector('#rulesMessage');

const playoffsContainer = document.querySelector('#playoffsContainer');

const matchCards = document.querySelector('#matchCards');

const CONVENOR_TABS = ['tabMatches', 'tabStandings', 'tabPoolStandings', 'tabPlayoffs'];

const homeLink = document.querySelector('#homeLink');



// 3. Functions

function openScoreDialog(match) {
    currentMatch = match;
    scoreForm.reset();
    scoreMessage.textContent = "";
    scoreHomeName.textContent = match.home?.name ?? 'Home';
    scoreAwayName.textContent = match.away?.name ?? 'Away';

    for (const set of match.sets) {
        scoreForm.elements['h' + set.set_number].value = set.points_home;
        scoreForm.elements['a' + set.set_number].value = set.points_away;
    }

    for (let n = 1; n <= 5; n++) {
        scoreForm.elements['h' + n].closest('tr').hidden = n > maxSets;
        scoreForm.elements['a' + n].enterKeyHint = n === maxSets ? 'done' : 'next';
    }

    scoreDialog.showModal();
}

function openEditMatchDialog(match) {
    currentMatch = match;
    editMatchMessage.textContent = '';

    editMatchDate.value = match.match_date ?? '';
    editMatchTime.value = match.start_time;
    editMatchCourt.value = match.court;
    editMatchHome.value = match.home_team_id ?? '';
    editMatchAway.value = match.away_team_id ?? '';
    editMatchStage.value = match.stage;
    editMatchPool.value = match.pool_id ?? '';
    editMatchNote.value = match.label ?? '';

    editMatchDialog.showModal();
}


function moveTiebreaker(index, direction) {
    const list = rankingRules.tiebreakers;
    const target = index + direction;          // -1 = up, +1 = down
    if (target < 0 || target >= list.length) return;
    [list[index], list[target]] = [list[target], list[index]];   // swap
    renderRules();
}

function addTiebreaker(name) {
    rankingRules.tiebreakers.push(name);
    renderRules();
}

function removeTiebreaker(index) {
    if (rankingRules.tiebreakers.length === 1) return;
    rankingRules.tiebreakers.splice(index, 1);
    renderRules();
}

function renderRules() {
    tiebreakerList.replaceChildren();

    rankingRules.tiebreakers.forEach((name, i) => {
        const li = document.createElement('li');

        const row = document.createElement('div');
        row.className = 'ruleRow';

        const label = document.createElement('span');


        label.textContent = TIEBREAKER_LABELS[name] ?? name;

        const buttons = document.createElement('span');
        buttons.className = 'ruleButtons';

        const up = document.createElement('button');
        up.textContent = '🔼';
        up.className = 'iconButton';
        up.disabled = i === 0;
        up.addEventListener('click', () => moveTiebreaker(i, -1));

        const down = document.createElement('button');
        down.textContent = '🔽';
        down.className = 'iconButton';
        down.disabled = i === rankingRules.tiebreakers.length - 1;
        down.addEventListener('click', () => moveTiebreaker(i, 1));

        const remove = document.createElement('button');
        remove.textContent = '➖'
        remove.className = 'iconButton';
        remove.title = 'Remove';
        remove.addEventListener('click', () => removeTiebreaker(i));

        buttons.append(up, down, remove);
        row.append(label, buttons);
        li.append(row);
        tiebreakerList.append(li);
    });

    availableTiebreakers.replaceChildren();
    const unused = Object.keys(TIEBREAKER_LABELS).filter(name => !rankingRules.tiebreakers.includes(name));

    for (const name of unused) {
        const li = document.createElement('li');
        li.textContent = TIEBREAKER_LABELS[name];

        const add = document.createElement('button');
        add.textContent = '➕';
        add.className = 'iconButton';
        add.title = 'Add';
        add.addEventListener('click', () => addTiebreaker(name));

        li.append(add);
        availableTiebreakers.append(li);
    }

}

function showTab(sectionId) {
    for (const section of tabSections) {
        section.hidden = section.id !== sectionId;
    }
    for (const button of tabButtons) {
        button.classList.toggle('active', button.dataset.tab === sectionId);
    }

    const activeButton = document.querySelector('.tabs button.active');
    const indicator = document.querySelector('.tabIndicator');
    indicator.style.left = activeButton.offsetLeft + 'px';
    indicator.style.width = activeButton.offsetWidth + 'px';

}

async function loadTeamOptions(tournamentId) {
    console.log('loadTeamOptions started', tournamentId);
    const { data, error } = await supabase
        .from('registrations')
        .select('team_id, teams(name)')
        .eq('tournament_id', tournamentId);

    if (error) {
        console.error(error);
        console.log('teams for tournament', tournamentId, data);
        return;
    }

    const teamSelects = [addMatchHome, addMatchAway, editMatchHome, editMatchAway];

    for (const select of teamSelects) {
        select.replaceChildren();

        for (const reg of data) {
            const option = document.createElement('option');
            option.value = reg.team_id;
            option.textContent = reg.teams.name;
            select.append(option);
        }

        const tbdOption = document.createElement('option');
        tbdOption.value = '';
        tbdOption.textContent = 'TBD';
        select.append(tbdOption);
    }



}

async function loadPoolOptions(tournamentId) {
    const { data, error } = await supabase
        .from('pools')
        .select('id, name')
        .eq('tournament_id', tournamentId)
        .order('name');
    if (error) { console.error(error); return; }

    const poolSelects = [addMatchPool, editMatchPool];

    for (const select of poolSelects) {
        select.replaceChildren();

        const noneOption = document.createElement('option');
        noneOption.value = '';
        noneOption.textContent = '(none)';
        select.append(noneOption);

        for (const pool of data) {
            const option = document.createElement('option');
            option.value = pool.id;
            option.textContent = pool.name;
            select.append(option);
        }
    }
}

async function loadMatches(tournamentId) {
    const { data, error } = await supabase
        .from('matches')
        .select('*, home:teams!home_team_id(name), away:teams!away_team_id(name), sets(set_number, points_home, points_away),pools(name)')
        .eq('tournament_id', tournamentId)
        .order('match_date')
        .order('start_time')
        .order('court');

    if (error) {
        matchesTableBody.textContent = "Error loading matches.";
        console.error(error);
        return;
    }

    matchesTableBody.replaceChildren();
    matchCards.replaceChildren();

    for (const match of data) {
        const tableRow = document.createElement('tr');

        const dateCell = document.createElement('td');
        dateCell.className = 'seasonOnly';
        dateCell.textContent = formatDate(match.match_date ?? '');
        tableRow.append(dateCell);

        const timeCell = document.createElement('td');
        timeCell.textContent = formatTime(match.start_time);
        tableRow.append(timeCell);

        const courtCell = document.createElement('td');
        courtCell.className = 'center';
        courtCell.textContent = match.court ?? '';
        tableRow.append(courtCell);

        const poolCell = document.createElement('td');
        poolCell.className = 'center';
        poolCell.textContent = match.pools?.name ?? '';
        tableRow.append(poolCell);

        const homeCell = document.createElement('td');
        homeCell.textContent = match.home?.name ?? 'TBD';
        tableRow.append(homeCell);

        const awayCell = document.createElement('td');
        awayCell.textContent = match.away?.name ?? 'TBD';
        tableRow.append(awayCell);

        const stageCell = document.createElement('td');
        stageCell.textContent = match.stage;
        tableRow.append(stageCell);

        const noteCell = document.createElement('td');
        noteCell.textContent = match.label ?? '';
        tableRow.append(noteCell);

        const sets = match.sets.sort((a, b) => a.set_number - b.set_number);
        const scoreText = sets.map(s => s.points_home + '-' + s.points_away).join(', ');

        const scoreCell = document.createElement('td');
        scoreCell.textContent = scoreText;
        tableRow.append(scoreCell);

        const actionCell = document.createElement('td');
        const scoreButton = document.createElement('button');
        scoreButton.className = 'iconButton';
        scoreButton.textContent = '🏁';
        scoreButton.title = 'Input score';
        scoreButton.setAttribute('aria-label', 'Input score');

        const editButton = document.createElement('button');
        editButton.className = 'iconButton';
        editButton.textContent = '✏️';
        editButton.title = 'Edit match';
        editButton.setAttribute('aria-label', 'Edit match');

        actionCell.append(scoreButton, editButton);
        tableRow.append(actionCell);

        scoreButton.addEventListener('click', () => openScoreDialog(match));

        editButton.addEventListener('click', () => openEditMatchDialog(match));

        matchesTableBody.append(tableRow);

        const card = buildMatchCard(match);

        const cardActions = document.createElement('div');
        cardActions.className = 'matchActions';

        const cardScoreButton = document.createElement('button');
        cardScoreButton.className = 'iconButton';
        cardScoreButton.textContent = '🏁';
        cardScoreButton.title = 'Input score';
        cardScoreButton.addEventListener('click', () => openScoreDialog(match));

        const cardEditButton = document.createElement('button');
        cardEditButton.className = 'iconButton';
        cardEditButton.textContent = '✏️';
        cardEditButton.title = 'Edit match';
        cardEditButton.addEventListener('click', () => openEditMatchDialog(match));

        cardActions.append(cardScoreButton, cardEditButton);
        card.append(cardActions);

        matchCards.append(card);
    }

    const rows = computeStandings(data, rankingRules);

    if (standingsRules.playoffs) {
        const { brackets, leftovers } = assignPlayoffBrackets(rows, standingsRules.playoffs);
        renderPlayoffs(brackets, leftovers, playoffsContainer);
    }
    renderStandings(rows, standingsBody, rankingRules);
    renderPoolStandings(rows, poolStandingsContainer, rankingRules);
}

async function loadRegistrations(tournamentId) {
    const { data, error } = await supabase.from('registrations').select('id, teams(name)').eq('tournament_id', tournamentId);
    //console.log('registrations:', data);
    data.sort((a, b) => a.teams.name.localeCompare(b.teams.name));
    registrationsTableBody.replaceChildren();

    for (const reg of data) {
        const tableRow = document.createElement('tr');

        const teamCell = document.createElement('td');
        teamCell.textContent = reg.teams.name;
        tableRow.append(teamCell);

        const removeCell = document.createElement('td');
        const removeButton = document.createElement('button');
        removeButton.textContent = "Remove";

        removeButton.addEventListener('click', async () => {
            if (!confirm('Remove ' + reg.teams.name + ' from this tournament?')) return;

            const { error } = await supabase
                .from('registrations')
                .delete()
                .eq('id', reg.id);

            if (error) {
                registrationMessage.textContent = friendlyError(error);
                console.error(error);
                return;
            }

            await loadTournamentData();

        });

        removeCell.append(removeButton);
        tableRow.append(removeCell);

        registrationsTableBody.append(tableRow);

    }

}

async function loadRegistrationOptions(tournamentId) {
    const { data: tournament, error: tournamentError } = await supabase
        .from('tournaments')
        .select('cohort_id, season_id')
        .eq('id', tournamentId)
        .single();

    if (tournamentError) {
        registrationMessage.textContent = friendlyError(tournamentError);
        console.error(tournamentError);
        return;
    }

    const { data: teams, error: teamsError } = await supabase
        .from('teams')
        .select('id, name')
        .eq('cohort_id', tournament.cohort_id)
        .eq('season_id', tournament.season_id)
        .order('name');

    if (teamsError) {
        registrationMessage.textContent = friendlyError(teamsError);
        console.error(teamsError);
        return;
    }

    const { data: registered, error: registeredError } = await supabase
        .from('registrations')
        .select('team_id')
        .eq('tournament_id', tournamentId)

    if (registeredError) {
        registrationMessage.textContent = friendlyError(registeredError);
        console.error(registeredError);
        return;
    }

    const registeredIds = registered.map(r => r.team_id);
    const available = teams.filter(t => !registeredIds.includes(t.id));

    addRegistrationTeam.replaceChildren();

    for (const team of available) {
        const option = document.createElement('option');
        option.value = team.id;
        option.textContent = team.name;
        addRegistrationTeam.append(option);
    }

}

async function loadTournamentData() {
    await loadTeamOptions(tournamentId);
    await loadPoolOptions(tournamentId);
    await loadMatches(tournamentId);
    await loadRegistrations(tournamentId);
    await loadRegistrationOptions(tournamentId);
    await loadPools(tournamentId);

}

async function loadTournamentHeader() {
    const { data, error } = await supabase.from('tournaments').select('kind, max_sets, date, public_id, standings_rules, cohorts(name), locations(name)').eq('id', tournamentId).single();
    if (error) {
        manageTitle.textContent = 'Tournament not found.';
        console.error(error);
        return;
    }

    document.body.classList.toggle('season', data.kind === 'season');
    standingsRules = data.standings_rules ?? {};
    rankingRules = standingsRules.ranking;
    maxSets = data.max_sets;
    renderRules();
    const place = data.locations?.name;
    manageTitle.textContent = (data.date ?? 'Season') + ' – ' + data.cohorts.name + (place ? ' @ ' + place : ''); publicLink.href = 'tournament.html?id=' + data.public_id;
}

async function loadPools(tournamentId) {
    const { data: pools, error: poolsError } = await supabase
        .from('pools')
        .select('id, name')
        .eq('tournament_id', tournamentId)
        .order('name');

    if (poolsError) {
        poolMessage.textContent = friendlyError(poolsError);
        console.error(poolsError);
        return;
    }

    const { data: registrations, error: registrationsError } = await supabase
        .from('registrations')
        .select('id, pool_id, teams(name)')
        .eq('tournament_id', tournamentId);

    if (registrationsError) {
        poolMessage.textContent = friendlyError(registrationsError);
        console.error(registrationsError);
        return;
    }

    registrations.sort((a, b) => a.teams.name.localeCompare(b.teams.name));

    const unassigned = registrations.filter(reg => reg.pool_id === null);
    poolsContainer.replaceChildren();

    for (const pool of pools) {
        const poolTitle = document.createElement('h3');
        poolTitle.textContent = "Pool " + pool.name;
        poolsContainer.append(poolTitle);

        const poolTeams = registrations.filter(reg => reg.pool_id === pool.id);

        const poolTable = document.createElement('table');
        poolTable.className = 'poolTable';
        const poolTableBody = document.createElement('tbody');
        poolTable.append(poolTableBody);
        poolsContainer.append(poolTable);

        for (const reg of poolTeams) {
            const row = document.createElement('tr');
            const nameCell = document.createElement('td');
            nameCell.textContent = reg.teams.name;
            const removeCell = document.createElement('td');
            const removeButton = document.createElement('button');
            removeButton.textContent = "Remove";
            removeCell.append(removeButton);
            row.append(nameCell, removeCell);
            poolTableBody.append(row);

            removeButton.addEventListener('click', async () => {
                const { error } = await supabase
                    .from('registrations')
                    .update({ pool_id: null })
                    .eq('id', reg.id);

                if (error) {
                    poolMessage.textContent = friendlyError(error);
                    console.error(error);
                    return;
                }
                await loadTournamentData();

            });

        }

        const addRow = document.createElement('div');
        addRow.className = 'inlineForm';

        const addSelect = document.createElement('select');
        for (const reg of unassigned) {
            const option = document.createElement('option');
            option.value = reg.id;
            option.textContent = reg.teams.name;
            addSelect.append(option);
        }

        const addButton = document.createElement('button');
        addButton.textContent = 'Add to pool';

        addButton.addEventListener('click', async () => {
            if (addSelect.value === '') return;
            const { error } = await supabase
                .from('registrations')
                .update({ pool_id: pool.id })
                .eq('id', Number(addSelect.value));
            if (error) {
                poolMessage.textContent = friendlyError(error);
                console.error(error);
                return;
            }
            await loadTournamentData();
        });

        addRow.append(addSelect, addButton);
        poolsContainer.append(addRow);

    }
}

// 4. What runs when the page loads 

const { data: { session } } = await supabase.auth.getSession();
const role = await getMyRole();
const homePage = role === 'convenor' ? 'convenor.html' : 'admin.html';

if (!role) {
    location.replace('login.html');
} else if (!tournamentId) {
    location.replace(homePage);
} else {
    const { data: allowed } = await supabase.rpc('can_convene', { tid: Number(tournamentId) });

    if (!allowed) {
        location.replace(homePage);
    } else {
        if (role === 'convenor') {
            for (const button of tabButtons) {
                button.hidden = !CONVENOR_TABS.includes(button.dataset.tab);
            }
        }
        showTab(role === 'convenor' ? 'tabMatches' : 'tabRegistrations');
        lblLoggedInUser.textContent = "Logged in as " + session.user.email;
        homeLink.href = homePage;
        await loadTournamentHeader();
        loadTournamentData();
    }
}



// 5. Listeners

logoutButton.addEventListener('click', async () => {
    await supabase.auth.signOut();
    location.href = 'login.html';
});

addMatchForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const matchDate = addMatchDate.value || null;
    const startTime = addMatchTime.value;
    const court = Number(addMatchCourt.value);
    const homeId = addMatchHome.value ? Number(addMatchHome.value) : null;
    const awayId = addMatchAway.value ? Number(addMatchAway.value) : null;
    const stage = addMatchStage.value;
    const poolId = addMatchPool.value ? Number(addMatchPool.value) : null;
    const note = addMatchNote.value.trim() || null;

    if (homeId && awayId && homeId === awayId) {
        addMatchMessage.textContent = "A team can't play itself.";
        return;
    }

    const { error } = await supabase.from('matches').insert({
        tournament_id: tournamentId,
        match_date: matchDate,
        start_time: startTime,
        court: court,
        home_team_id: homeId,
        away_team_id: awayId,
        stage: stage,
        pool_id: poolId,
        label: note,
    });

    if (error) {
        addMatchMessage.textContent = friendlyError(error);
        console.error(error);
    } else {
        addMatchMessage.textContent = "Match added.";
        await loadMatches(tournamentId);
    }

});

for (const button of tabButtons) {
    button.addEventListener('click', () => showTab(button.dataset.tab));
}

scoreCancel.addEventListener('click', () => {
    scoreDialog.close();
});

scoreForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const sets = [];

    for (let n = 1; n <= maxSets; n++) {
        const h = scoreForm.elements['h' + n].value;
        const a = scoreForm.elements['a' + n].value;
        if (h === '' && a === '') {
            continue;
        } else if (h === '' || a === '') {
            scoreMessage.textContent = 'Set ' + n + ' needs both scores.';
            return;
        } else {
            sets.push({
                match_id: currentMatch.id,
                set_number: n,
                points_home: Number(h),
                points_away: Number(a)
            })
        }
    }

    const { error: deleteError } = await supabase.from('sets').delete().eq('match_id', currentMatch.id);
    if (deleteError) {
        scoreMessage.textContent = friendlyError(deleteError);
        console.error(deleteError);
        return;
    }

    if (sets.length > 0) {
        const { error: insertError } = await supabase.from('sets').insert(sets);
        if (insertError) {
            scoreMessage.textContent = friendlyError(insertError);
            console.error(insertError);
            return;
        }
    }

    scoreDialog.close();
    await loadMatches(tournamentId);
    // delete, insert, close, reload
});

addRegistrationForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    registrationMessage.textContent = '';

    const teamValue = addRegistrationTeam.value;

    if (teamValue === '') {
        registrationMessage.textContent = 'Choose a team to add to the tournament.';
        return;
    }

    const { error } = await supabase
        .from('registrations')
        .insert({ tournament_id: tournamentId, team_id: Number(teamValue) });

    if (error) {
        registrationMessage.textContent = friendlyError(error);
        console.error(error);
        return;
    }

    loadTournamentData();

});

addPoolForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    poolMessage.textContent = '';
    const name = addPoolName.value.trim();
    if (name === '') {
        poolMessage.textContent = 'The pool name cannot be blank.';
        return;
    }

    const { error } = await supabase.from('pools').insert({
        tournament_id: tournamentId,
        name: name
    });

    if (error) {
        poolMessage.textContent = friendlyError(error);
        console.error(error);
        return;
    }

    addPoolForm.reset();
    await loadTournamentData();

});

editMatchForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const matchDate = editMatchDate.value || null;
    const startTime = editMatchTime.value;
    const court = Number(editMatchCourt.value);
    const homeId = editMatchHome.value ? Number(editMatchHome.value) : null;
    const awayId = editMatchAway.value ? Number(editMatchAway.value) : null;
    const stage = editMatchStage.value;
    const poolId = editMatchPool.value ? Number(editMatchPool.value) : null;
    const note = editMatchNote.value.trim() || null;

    if (homeId && awayId && homeId === awayId) {
        editMatchMessage.textConten = "A team can't play itself.";
        return;
    }

    const { error } = await supabase
        .from('matches').update({
            match_date: matchDate,
            start_time: startTime,
            court: court,
            home_team_id: homeId,
            away_team_id: awayId,
            stage: stage,
            pool_id: poolId,
            label: note,
        })
        .eq('id', currentMatch.id);

    if (error) {
        editMatchMessage.textContent = friendlyError(error);
        console.error(error);
    } else {
        editMatchDialog.close();
        editMatchMessage.textContent = "Match edited.";
        await loadMatches(tournamentId);
    }

});

editMatchCancel.addEventListener('click', () => editMatchDialog.close());

saveRulesButton.addEventListener('click', async () => {
    const { error } = await supabase
        .from('tournaments')
        .update({ standings_rules: standingsRules })
        .eq('id', tournamentId);

    if (error) {
        rulesMessage.textContent = friendlyError(error);
        return;
    }
    rulesMessage.textContent = 'Rules saved.';
    await loadMatches(tournamentId);
});

scoreForm.addEventListener('keydown', (event) => {
    if (event.key !== 'Enter') return;

    const inputs = [...scoreForm.querySelectorAll('input')]
        .filter(input => !input.closest('tr').hidden);
    const index = inputs.indexOf(event.target);

    if (index >= 0 && index < inputs.length - 1) {
        event.preventDefault();
        inputs[index + 1].focus();
    }
});