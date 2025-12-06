import { parse } from 'orga';

const sample = `* TODO Headline 1
SCHEDULED: <2023-01-01 Mon> DEADLINE: <2023-01-02 Tue>
`;

const ast = parse(sample);
const section = ast.children[0];
const planningNodes = section.children.filter(c => c.type === 'planning');

console.log('Number of planning nodes:', planningNodes.length);
planningNodes.forEach((p, i) => {
    console.log(`Planning node ${i}: keyword=${p.keyword}`);
    console.log(`Timestamp:`, JSON.stringify(p.timestamp));
});
