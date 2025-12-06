import { parse } from 'orga';

const sample = `* TODO Headline 1 :mytag:
SCHEDULED: <2023-01-01 Mon>
Body content paragraph 1.

Body content paragraph 2.
** Subheadline
Content of subheadline.
`;

const ast = parse(sample);

// Helper to print depth
const printNode = (node, depth = 0) => {
    const indent = '  '.repeat(depth);
    console.log(`${indent}${node.type} (${node.value || ''})`);

    // Print interesting props
    if (node.keyword) console.log(`${indent}  keyword: ${node.keyword}`);
    if (node.tags) console.log(`${indent}  tags: ${node.tags.join(', ')}`);
    if (node.planning) {
        console.log(`${indent}  planning:`, JSON.stringify(node.planning));
    }

    // Recurse
    if (node.children) {
        node.children.forEach(c => printNode(c, depth + 1));
    }
};

printNode(ast);
