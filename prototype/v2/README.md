# Masoom M&E prototype v2

Open `index.html` in a browser. Nothing needs installing. After any change, run `node test.js`, and raise the `?v=` number on every line in `index.html` that has one. Otherwise browsers may mix old and new files.

## Where to make a change

| To change | Edit |
|---|---|
| Form names, categories, experiments, Marathi labels, rows per page | `config.js` |
| The fields or rules of a form | `forms.js` |
| The School Leader's screens | `school.js` |
| What each role can do, and which pages it gets | `access.js` |
| The office dashboards, schools, records, materials and assignments | `office.js` |
| Deliveries, stock, the lists of books, materials and standards, and choosing books in the textbook form | `supply.js` |
| The student list and pasting names | `students.js` |
| The sign-in screen | `login.js` |
| Colours and layout | `style.css` |
| Where data is loaded from and saved | `data.js` |
| Sample schools, students and records | `sample.js` |
| What a button does | `app.js` |

**Add a form that works like an existing one:** add one line to `FORMS` in `config.js` with a new id. For a science month, also add its experiments to `SCI`.

**Add a new kind of form:** add one entry to `TYPES` in `forms.js`; the comment at the top lists its parts. Its `same` part decides when the app warns about a possible duplicate.

## Roles

| Role | Sees | Can do |
|---|---|---|
| School Leader | Own school | Fill in forms, correct own records, count deliveries, keep the student list |
| Programme Manager | Assigned schools | Record deliveries, keep the item lists, view, export, copy reminders |
| Programme Head | Assigned schools | View, export, copy reminders, compare Programme Managers |
| Office Admin | No school records | Add, edit and remove staff and schools; assign schools; keep the item lists |

Nobody at the office can approve, return or change a record. The Office Admin keeps the list of which schools each person sees.

## Add, edit and remove

- **Records:** School Leaders add and correct them. Nobody can remove a record (decided 2026-12-23), so the app warns before saving something that seems to be recorded already. The leader can still save it.
- **School Leaders:** each school has exactly one, saved with the school. Add person or Edit replaces the old leader; past records keep the old name. To have no leader, close the school.
- **Office staff:** when someone is removed, their schools move to another person or stay unassigned. You cannot remove yourself, or the last Office Admin.
- **Schools:** a school with records can only be closed, which keeps its history. A school without records can be deleted.
- The Office Admin's dashboard lists every change to staff, schools and assignments.
- **Students:** the School Leader adds, edits or pastes them. A student in any record cannot be deleted, only marked as left; they can still return books.

## Deliveries and stock

1. The Programme Manager records what Masoom sent: school, date, and each book or material with its quantity.
2. The School Leader counts it. A different number needs a note. Counting again needs a reason.
3. The School Leader gives items to students in the usual forms. Textbooks are given book by book.
4. **Should be at school** = received - given + returned. It is negative, and red, when more was given than received.

- While giving out, the bar above Submit counts down what is left at school. For a return it counts down what students still hold. With nothing at school it counts down the students still to tick. It warns when more is given than the school has, but does not stop the record. `countdown()` in `forms.js` works it out.
- Before the count, the Programme Manager can change or cancel a delivery. After it, only quantities, date and note, with a reason. Every change is kept.
- The office adds a missing book, material or standard while recording a delivery, or on the Books and items page. A standard can be removed only while nothing uses it. Books and materials are never removed, only no longer used.
- `STDS` in `config.js` holds the fixed standards, 1 to 10. Show a standard with `stdName()` and list them with `stds()`, so added ones are included.
- `BOOKS` in `config.js` holds SAMPLE titles, and none for Std 1 to 7. Replace them with Masoom's real list before use.
- Older textbook records held a number of sets. They are read as every starting title of that standard.

Every button is checked against `NEEDS` in `access.js`; a new button that is not listed there is refused.

## Screen sizes

- One layout for every device: menu at the bottom on phones, a narrow side menu on tablets and phones held sideways, a full side menu on laptops. Tables turn into cards when there is no room for columns.
- `layout-check.js` opens every screen for every role and lists sideways scrolling, small buttons, tiny or cut-off text, unnamed controls and low contrast. It is not part of the app. After a layout change, open the app through a local web server, then in the browser console run `eval(await (await fetch('layout-check.js')).text()); await layoutCheck()` at several widths. An empty list means no problems. It signs in as each role, so finish any form first.
- The browser's Back button moves between screens, and leaving a changed form asks first. A new button that leaves a form belongs in `LEAVES` in `app.js`; one that opens a form belongs in `OPENS`.

## Search and export

- Search looks inside records: students, books, topics, teachers, minutes. All the words must be found together, so a first name and surname match one person only.
- Date filters use the date a record was **submitted**. The export also has the date of the activity.
- `out` in `forms.js` decides the export rows for each form. Keep `qty` a number so totals work in Excel.

## Rules that keep old records readable

- Never change or reuse a form id.
- Add new categories and experiments at the end of their lists.
- Student names and experiment titles are saved inside new records, so later changes to the lists do not alter them.

## What this prototype cannot do

It has no server. Everything entered, including students, stays in one browser on one device, and anyone can sign in as any of the sample people. The role checks run in the browser, so they show how access should work but do not protect data. Do not enter real student details.

The real app needs:

1. **A shared database** for records. It must hold records, students, deliveries, books, staff and schools.
2. **Logins**, with every rule in `access.js` enforced again on the server.
3. **A way to load the first student list**, for example from the Google Sheets, with one unique ID per student that never changes.
4. **Paging, search and totals done by the server**, so a browser never downloads every record.
5. **Daily backups**, and a correction history that nobody can edit.

`data.js` is the place to connect that server. Its functions answer immediately today; a server takes time to reply, so the screens will also need loading and "no connection" messages.
