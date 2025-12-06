import { parse } from 'orga';

const sample = `* TODO Headline 1
SCHEDULED: <2023-01-01 Mon>
`;

const ast = parse(sample);
const planning = ast.children[0].children.find(c => c.type === 'planning');

console.log('Planning keys:', Object.keys(planning));
if (planning.children) {
    console.log('Planning children types:', planning.children.map(c => c.type));
}
// check items?
console.log('Full planning dump:', JSON.stringify(planning));
