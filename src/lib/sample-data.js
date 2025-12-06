import { format, addDays } from 'date-fns';

const today = new Date();
const fmt = (d) => format(d, 'yyyy-MM-dd EEE');

export const SAMPLE_ORG_DATA = `
* TODO [#A] Project Kickoff Meeting :work:meeting:
SCHEDULED: <${fmt(addDays(today, 1))} 10:00>
:PROPERTIES:
:ID:       proj-kickoff-001
:LOCATION: Room 404
:END:
Discuss the roadmap for the new Org Agenda UI project.
- [ ] Define MVP scope
- [ ] Select tech stack (React, Vite, Tailwind)
- [ ] Assign roles

* DOING [#B] Refactor Core Parser :dev:
DEADLINE: <${fmt(addDays(today, 3))}>
Need to switch from regex to AST-based parser 'orga'.
This is critical for reliable property drawer parsing.

* DONE [#C] Setup Git Repository :admin:
CLOSED: [2023-10-25 Wed 14:00]
Repo initialized and initial commit pushed.

* TODO Buy Groceries :personal:
SCHEDULED: <${fmt(today)} 18:00>
- Milk
- Eggs
- Coffee beans
- Avocados

* WAITING [#A] Design Review Approval :design:work:
DEADLINE: <${fmt(addDays(today, 5))}>
Waiting for the design team to sign off on the new dark mode palette.

* TODO [#B] Write Documentation :docs:
SCHEDULED: <${fmt(addDays(today, 2))}>
:PROPERTIES:
:DocType:  Technical
:Reviewer: Alice
:END:
Create README.md and contributing guide.
Ensure to mention how to build the PWA.

* TODO Weekly Team Sync :work:meeting:
SCHEDULED: <${fmt(today)} 09:30>
Standard standup meeting.

* TODO [#C] Water Plants :home:
SCHEDULED: <${fmt(addDays(today, 0))}>
Don't forget the ferns!

* DOING Implement Search Feature :dev:feature:
DEADLINE: <${fmt(addDays(today, 4))}>
Add support for filtering by tags and properties.
Query syntax: "t.work p.A"
`;
