import { parse } from 'orga';

/**
 * Adapter to parse Org text using 'orga' and transform it into our App's internal format.
 * App expects:
 * {
 *   id: string,
 *   level: number,
 *   keyword: string | null,
 *   priority: string | null,
 *   title: string,
 *   tags: string[],
 *   body: string[],
 *   scheduled: string | null, // ISO string
 *   deadline: string | null, // ISO string
 * }
 */
export const parseOrgText = (text) => {
    const ast = parse(text);
    const items = [];

    const extractText = (nodes) => {
        if (!nodes) return '';
        return nodes.map(n => {
            if (n.type === 'text') return n.value;
            if (n.children) return extractText(n.children);
            return '';
        }).join('');
    };

    const processSection = (sectionNode) => {
        const children = sectionNode.children || [];
        const headline = children.find(c => c.type === 'headline');

        // If no headline, this might be a preamble section or something else
        // We only create items for headings
        if (!headline) {
            // but maybe it contains subsections?
            children.filter(c => c.type === 'section').forEach(processSection);
            return;
        }

        // 1. Metadata from Headline
        const level = headline.level;
        const keyword = headline.keyword || null;
        let priority = headline.priority || null;

        // Clean priority if it comes as "[#A]" or "A"
        if (priority) {
            // Remove brackets and # if present
            priority = priority.replace(/[\[\]#]/g, '');
        }

        const tags = headline.tags || [];

        // Title: content of headline (excluding keyword/priority/tags)
        const title = childrenToText(headline.children);

        // 2. Planning (Scheduled/Deadline)
        const planningNodes = children.filter(c => c.type === 'planning');
        let scheduled = null;
        let deadline = null;

        planningNodes.forEach(p => {
            if (p.keyword === 'SCHEDULED') {
                scheduled = formatOrgaDate(p.timestamp);
            } else if (p.keyword === 'DEADLINE') {
                deadline = formatOrgaDate(p.timestamp);
            }
        });

        // 3. Properties
        const properties = {};
        const drawer = children.find(c => c.type === 'drawer' && c.name === 'PROPERTIES');
        if (drawer && drawer.value) {
            const lines = drawer.value.split('\n');
            lines.forEach(line => {
                const match = line.match(/^\s*:([^:]+):\s*(.*)$/);
                if (match) {
                    properties[match[1]] = match[2].trim();
                }
            });
        }

        // 4. Body
        const bodyNodes = children.filter(c =>
            c.type !== 'headline' &&
            c.type !== 'planning' &&
            c.type !== 'section' &&
            c.type !== 'property_drawer' &&
            c.type !== 'drawer'
        );

        const body = bodyNodes.map(nodeToText).filter(Boolean);

        // Add Item
        items.push({
            id: `item-${items.length}-${Date.now()}`,
            level,
            keyword,
            priority,
            title,
            tags,
            properties,
            body,
            scheduled,
            deadline,
            raw: ''
        });

        // 5. Recurse into subsections
        children.filter(c => c.type === 'section').forEach(processSection);
    };

    const childrenToText = (nodes) => {
        if (!nodes) return '';
        // Exclude metadata nodes
        return nodes
            .filter(n => !['stars', 'todo', 'priority', 'tags'].includes(n.type))
            .map(n => {
                if (n.type === 'text') return n.value;
                if (n.children) return childrenToText(n.children);
                return '';
            })
            .join('').trim();
    };

    const nodeToText = (node) => {
        if (!node) return '';
        if (node.type === 'text') return node.value;
        if (node.type === 'paragraph' || node.children) {
            // Paragraph or other block with children
            return (node.children || []).map(nodeToText).join('');
        }
        return node.value || '';
    };

    // Start with root children
    if (ast.children) {
        ast.children.forEach(child => {
            if (child.type === 'section') processSection(child);
        });
    }

    return items;
};

const formatOrgaDate = (timestamp) => {
    if (!timestamp) return null;

    // Case 1: timestamp is an object with 'date' property (Orga v3)
    if (timestamp.date) {
        // value is a specific date object or string?
        // Let's assume it is a Date object or ISO string
        try {
            const date = new Date(timestamp.date);
            // Use local components to avoid UTC shift
            const p = n => (n || 0).toString().padStart(2, '0');
            return `${date.getFullYear()}-${p(date.getMonth() + 1)}-${p(date.getDate())}T${p(date.getHours())}:${p(date.getMinutes())}`;
        } catch {
            return null;
        }
    }

    // Case 2: old struct { year, month, day ... }
    const { year, month, day, hour, minute } = timestamp;
    if (year && month && day) {
        const p = (n) => (n || 0).toString().padStart(2, '0');
        let iso = `${year}-${p(month)}-${p(day)}`;

        if (hour !== undefined && minute !== undefined) {
            iso += `T${p(hour)}:${p(minute)}`;
        }
        return iso;
    }

    return null;
};

// Re-export SAMPLE_ORG_DATA from sample-data.js so existing code using sampleOrgFile still works
import { SAMPLE_ORG_DATA } from './sample-data';
export const sampleOrgFile = SAMPLE_ORG_DATA;
