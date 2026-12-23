// 1. Module-wide variables

const show = (x) => (Number.isFinite(x) ? (x * 100).toFixed(2) + '%' : '—');
const DEFAULT_RANKING = {
    tiebreakers: ['setsWon', 'headToHead', 'setRatio', 'pointRatio'],
};
const DEFAULT_MATCH_POINTS = {
    '3-0': 3,
    '3-1': 3,
    '3-2': 2,
    '2-3': 1,
    '1-3': 0,
    '0-3': 0,
};
const STAT_COLUMNS = {
    setsWon: { label: 'Sets won', value: (r) => r.setsWon },
    setRatio: { label: 'Set ratio', value: (r) => show(r.setRatio) },
    pointRatio: { label: 'Point ratio', value: (r) => show(r.pointRatio) },
    matchPoints: { label: 'Match pts', value: (r) => r.matchPoints },
    pointDiff: {
        label: 'Point diff',
        value: (r) => (r.pointDiff > 0 ? '+' : '') + r.pointDiff,
    },
};

// 2. Functions

function statColumns(rules) {
    return rules.tiebreakers.map((name) => STAT_COLUMNS[name]).filter((column) => column);
}

export function computeStandings(matches, rules = DEFAULT_RANKING) {
    const tally = {};
    const headToHead = {};
    const headToHeadPairKey = (x, y) => Math.min(x, y) + '-' + Math.max(x, y);
    const pointsTable = rules.matchPoints ?? DEFAULT_MATCH_POINTS;

    function getTeam(id, name, pool) {
        if (!tally[id]) {
            tally[id] = {
                id: id,
                name: name,
                pool: pool,
                setsWon: 0,
                setsLost: 0,
                pointsFor: 0,
                pointsAgainst: 0,
                matchPoints: 0,
            };
        }
        return tally[id];
    }

    for (const m of matches) {
        // This loop loads each match's data set and point data into tally
        if (m.stage !== 'pool' || !m.home || !m.away) continue;

        const home = getTeam(m.home_team_id, m.home.name, m.pools?.name ?? '');
        const away = getTeam(m.away_team_id, m.away.name, m.pools?.name ?? '');

        let homeSets = 0,
            awaySets = 0;

        for (const s of m.sets) {
            home.pointsFor += s.points_home;
            home.pointsAgainst += s.points_away;
            away.pointsFor += s.points_away;
            away.pointsAgainst += s.points_home;

            if (s.points_home > s.points_away) {
                home.setsWon++;
                away.setsLost++;
                homeSets++;
            } else if (s.points_away > s.points_home) {
                away.setsWon++;
                home.setsLost++;
                awaySets++;
            }
        }

        const homeScore = homeSets + '-' + awaySets;
        const awayScore = awaySets + '-' + homeSets;
        home.matchPoints += pointsTable[homeScore] ?? 0;
        away.matchPoints += pointsTable[awayScore] ?? 0;

        const key = headToHeadPairKey(m.home_team_id, m.away_team_id);
        if (homeSets > awaySets) headToHead[key] = m.home_team_id;
        if (awaySets > homeSets) headToHead[key] = m.away_team_id;
    }

    const rows = Object.values(tally);

    for (const r of rows) {
        const setsPlayed = r.setsWon + r.setsLost;
        r.setRatio = setsPlayed === 0 ? null : r.setsWon / setsPlayed;
        const pointsPlayed = r.pointsFor + r.pointsAgainst;
        r.pointRatio = pointsPlayed === 0 ? null : r.pointsFor / pointsPlayed;
        r.pointDiff = r.pointsFor - r.pointsAgainst;
    }

    function compareHeadToHead(a, b) {
        const above = rules.tiebreakers.slice(0, rules.tiebreakers.indexOf('headToHead'));
        const tiedTeams = rows.filter(
            (r) => r.pool === a.pool && above.every((name) => comparators[name](a, r) === 0),
        ).length;
        if (tiedTeams !== 2) return 0;
        const winner = headToHead[headToHeadPairKey(a.id, b.id)];
        if (winner === a.id) return -1;
        if (winner === b.id) return 1;
        return 0;
    }

    const comparators = {
        setsWon: (a, b) => b.setsWon - a.setsWon,
        headToHead: compareHeadToHead,
        setRatio: (a, b) => b.setRatio - a.setRatio,
        pointRatio: (a, b) => b.pointRatio - a.pointRatio,
        matchPoints: (a, b) => b.matchPoints - a.matchPoints,
        pointDiff: (a, b) => b.pointDiff - a.pointDiff,
    };

    function compareTeams(a, b) {
        for (const name of rules.tiebreakers) {
            const result = comparators[name](a, b);
            if (result !== 0) return result;
        }
        return 0;
    }

    const poolNames = [...new Set(rows.map((r) => r.pool))];
    for (const poolName of poolNames) {
        const poolRows = rows.filter((r) => r.pool === poolName).sort(compareTeams);
        poolRows.forEach((r, i) => (r.poolPosition = i + 1));
    }

    rows.sort(compareTeams);
    return rows;
}

export function renderStandings(rows, tableBody, rules = DEFAULT_RANKING) {
    const rankingColumns = statColumns(rules);

    const headerRow = document.createElement('tr');
    for (const label of [
        '#',
        'Team',
        'Pool',
        'Pool standing',
        'Sets',
        ...rankingColumns.map((column) => column.label),
    ]) {
        const th = document.createElement('th');
        th.textContent = label;
        headerRow.append(th);
    }
    tableBody.closest('table').querySelector('thead').replaceChildren(headerRow);

    tableBody.replaceChildren();
    rows.forEach((r, i) => {
        const tableRow = document.createElement('tr');
        for (const value of [
            i + 1,
            r.name,
            r.pool,
            r.poolPosition,
            r.setsWon + '-' + r.setsLost,
            ...rankingColumns.map((column) => column.value(r)),
        ]) {
            const cell = document.createElement('td');
            cell.textContent = value;
            tableRow.append(cell);
        }
        tableBody.append(tableRow);
    });
}

export function renderPoolStandings(rows, container, rules = DEFAULT_RANKING) {
    container.replaceChildren();
    const rankingColumns = statColumns(rules);

    const poolNames = [...new Set(rows.map((r) => r.pool))].sort();

    for (const poolName of poolNames) {
        const heading = document.createElement('h3');
        heading.textContent = 'Pool ' + poolName;
        container.append(heading);

        const table = document.createElement('table');
        table.className = 'standingsTable';

        const thead = document.createElement('thead');
        const headRow = document.createElement('tr');
        for (const label of ['#', 'Team', 'Sets', ...rankingColumns.map((column) => column.label)]) {
            const th = document.createElement('th');
            th.textContent = label;
            headRow.append(th);
        }
        thead.append(headRow);

        const tbody = document.createElement('tbody');
        table.append(thead, tbody);
        container.append(table);

        const poolRows = rows.filter((r) => r.pool === poolName).sort((a, b) => a.poolPosition - b.poolPosition);

        for (const r of poolRows) {
            const tableRow = document.createElement('tr');
            for (const value of [
                r.poolPosition,
                r.name,
                r.setsWon + '-' + r.setsLost,
                ...rankingColumns.map((column) => column.value(r)),
            ]) {
                const cell = document.createElement('td');
                cell.textContent = value;
                tableRow.append(cell);
            }
            tbody.append(tableRow);
        }
    }
}
