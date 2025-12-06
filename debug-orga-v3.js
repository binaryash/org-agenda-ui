import { parse } from 'orga';

const sample = `* TODO Headline 1 :mytag:
SCHEDULED: <2023-01-01 Mon>
Body content paragraph 1.
`;

const ast = parse(sample);
console.log(JSON.stringify(ast, null, 2));
