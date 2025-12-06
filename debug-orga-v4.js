import { parse } from 'orga';

const sample = `* TODO Headline 1
SCHEDULED: <2023-01-01 Mon>
`;

const ast = parse(sample);
const section = ast.children[0];
const children = section.children;

console.log('Section children types:', children.map(c => c.type));

const headline = children.find(c => c.type === 'headline');
if (headline) {
    console.log('Headline properties keys:', Object.keys(headline));
    console.log('Headline planning prop:', headline.planning);
}

const planning = children.find(c => c.type === 'planning');
if (planning) {
    console.log('Planning node found.');
    console.log('Planning keys:', Object.keys(planning));
    console.log('Planning scheduled:', planning.scheduled);
}
