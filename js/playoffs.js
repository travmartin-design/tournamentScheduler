export function assignPlayoffBrackets(rows, playoffRules) {
    const taken = new Set();
    const brackets = [];

    for (const bracketRule of playoffRules.bracketRules) {
        const teams = [];

        for (const step of bracketRule.steps) {
            let candidates = rows.filter(r => r.poolPosition === step.position && !taken.has(r.id));
            if (step.count !== undefined) candidates = candidates.slice(0, step.count);

            for (const r of candidates) {
                teams.push(r);
                taken.add(r.id);
            }
        }

        brackets.push({ name: bracketRule.name, teams });
    }

    const leftovers = rows.filter(r => !taken.has(r.id));
    return { brackets, leftovers };
}

export function buildMatchups(teams) {
    const matchups = [];
    const teamCount = teams.length;

    for (let i = 0; i < teamCount/2; i++) {
        matchups.push([teams[i], teams[teamCount - 1 - i]]);
    }

    return matchups;
}