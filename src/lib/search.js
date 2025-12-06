export const filterItems = (items, query) => {
    if (!query) return items;

    // Split query into tokens
    const tokens = query.toLowerCase().split(/\s+/).filter(Boolean);

    return items.filter(item => {
        return tokens.every(token => {
            // 1. Keyword filter (s.todo or t.todo or i.todo shorthand? Orgzly uses i.todo usually or s.todo)
            // Let's support simple syntax first

            // k.TODO -> keyword
            if (token.startsWith('k.')) {
                return item.keyword && item.keyword.toLowerCase() === token.slice(2);
            }

            // p.A -> priority
            if (token.startsWith('p.')) {
                return item.priority && item.priority.toLowerCase() === token.slice(2);
            }

            // t.tag -> tag
            if (token.startsWith('t.')) {
                return item.tags && item.tags.some(t => t.toLowerCase() === token.slice(2));
            }

            // Property filter: prop.KEY=VALUE or prop.KEY (exists)
            if (token.startsWith('prop.')) {
                const propPart = token.slice(5); // KEY=VALUE or KEY
                const [key, val] = propPart.split('=');

                if (!item.properties) return false;

                // Case insensitive key search
                const propValue = Object.keys(item.properties).find(k => k.toLowerCase() === key);
                if (!propValue) return false; // Key not found

                if (val) {
                    return item.properties[propValue].toLowerCase().includes(val);
                }
                return true; // Key exists
            }

            // Default: Search title and body
            const searchText = token;
            const titleMatch = item.title.toLowerCase().includes(searchText);
            const bodyMatch = item.body.some(b => b.toLowerCase().includes(searchText));

            return titleMatch || bodyMatch;
        });
    });
};
