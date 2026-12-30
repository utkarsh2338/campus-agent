export async function ruleChooser({ searchResults }) {
    const choice = {};
    for (const [type, options] of Object.entries(searchResults)) {
        const cheapest = options.reduce((a, b) => (b.costPaise < a.costPaise ? b : a));
        choice[type] = cheapest.id;
    }
    return choice;
}