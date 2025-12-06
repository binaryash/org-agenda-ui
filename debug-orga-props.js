import { parse } from 'orga';

const sample = `* TODO Task with properties
:PROPERTIES:
:CREATED: <2023-01-01>
:CustomProp: Value
:END:
`;

const ast = parse(sample);
const section = ast.children[0];
const drawer = section.children.find(c => c.type === 'property_drawer' || c.type === 'drawer');

console.log('Drawer node:', JSON.stringify(drawer, null, 2));
