import { formatDate, formatTime } from './format.js';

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

export function buildMatchCard(match) {
    const card = document.createElement('div');
    card.className = 'card matchCard';
    if (match.stage === 'playoff') card.classList.add('playoff');
    const sets = [...match.sets].sort((a, b) => a.set_number - b.set_number);

    const meta = document.createElement('div');
    meta.className = 'matchMeta';

    const metaParts = [
        formatDate(match.match_date),
        formatTime(match.start_time),
        match.court ? 'Court ' + match.court : '',
        match.pools?.name ? 'Pool ' + match.pools.name : '',
        match.stage === 'playoff' ? 'Playoff' : '',
    ];

    meta.textContent = metaParts.filter((part) => part !== '').join(' · ');
    card.append(meta);

    const homeScores = sets.map((s) => s.points_home);
    const awayScores = sets.map((s) => s.points_away);

    const homeSetsWon = sets.filter((s) => s.points_home > s.points_away).length;
    const awaySetsWon = sets.filter((s) => s.points_away > s.points_home).length;

    card.append(
        buildTeamLine(match.home?.name ?? 'TBD', homeScores, homeSetsWon > awaySetsWon),
        buildTeamLine(match.away?.name ?? 'TBD', awayScores, awaySetsWon > homeSetsWon),
    );

    if (match.label) {
        const note = document.createElement('div');
        note.className = 'matchNote';
        note.textContent = match.label;
        card.append(note);
    }

    return card;
}

export function buildTournamentCard(tournament, onEdit, onDelete) {
    const card = document.createElement('div');
    card.className = 'card tournamentCard';

    // 1. Title: cohort and type
    const title = document.createElement('div');
    title.className = 'cardTitle';
    title.textContent = tournament.cohorts.name + ' · ' + (tournament.kind === 'season' ? 'Season' : 'Tournament');
    card.append(title);

    // 2. When: date (if any) and times
    const when = document.createElement('div');
    const whenParts = [
        formatDate(tournament.date),
        formatTime(tournament.start_time) + ' – ' + formatTime(tournament.end_time),
    ];
    when.textContent = whenParts.filter((part) => part !== '').join(' · ');
    card.append(when);

    // 3. Where (only if there's a location) and the season
    if (tournament.locations) {
        const where = document.createElement('div');
        where.textContent = tournament.locations.name;
        card.append(where);
    }
    const season = document.createElement('div');
    season.className = 'cardMuted';
    season.textContent = tournament.seasons.name;
    card.append(season);

    // 4. Footer: links on the left, buttons on the right
    const footer = document.createElement('div');
    footer.className = 'cardFooter';

    const links = document.createElement('div');
    const manageLink = document.createElement('a');
    manageLink.href = 'manage.html?id=' + tournament.id;
    manageLink.textContent = 'Manage';
    manageLink.target = '_blank';
    const viewLink = document.createElement('a');
    viewLink.href = 'tournament.html?id=' + tournament.public_id;
    viewLink.textContent = 'View';
    viewLink.target = '_blank';
    links.append(manageLink, ' · ', viewLink);

    const actions = document.createElement('div');

    if (onEdit && onDelete) {
        const editButton = document.createElement('button');
        editButton.className = 'iconButton';
        editButton.textContent = '✏️';
        editButton.addEventListener('click', () => onEdit(tournament));
        const deleteButton = document.createElement('button');
        deleteButton.className = 'iconButton';
        deleteButton.textContent = '🗑️';
        deleteButton.addEventListener('click', () => onDelete(tournament));
        actions.append(editButton, deleteButton);
    }

    footer.append(links, actions);
    card.append(footer);

    return card;
}
