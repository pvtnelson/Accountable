# Spec: the Accountable MVP

Source: `docs/intent.md` (what and why), `docs/TECH_STACK.md` (stack), `docs/BRAND.md` and `.claude/Skills/brand/SKILL.md` (look; the two brand files are identical). This spec says what to build and how. Where the intent was silent, the spec decides and marks it **[decision]**, so it can be challenged.

## Concerns

Ordered by how much they could change the build.

1. **Fonts vs offline.** The brand says "from Google Fonts", but the app must work without internet. Spec: bundle the fonts with npm packages (`@fontsource`), never load them from Google at runtime.
2. **Brand colors fail contrast for text.** Measured against WCAG (computed, not estimated):
   - Sea Green on white is 1.89:1 and Marigold on white is 1.62:1, so they cannot be used as text. The brand already says to darken them.
   - Cerulean with white text is 3.96:1 and Raspberry with white text is 3.62:1. Both are below 4.5:1 for normal-size text, so the brand's "white text" rule is only safe for large or bold text.
   - Spec: solid brand fills only for buttons, charts and large numbers. Small labels (chips, badges) use a light tint with Midnight text and a colored dot. Text-colored variants are defined in the design tokens below.
3. **Six stages, five brand colors.** The brand names an order for three to five things side by side. Six stages don't fit it. **[decision]** New is Sea Mist, Qualified Cerulean, Proposal Marigold, Negotiation Coral, Won Sea Green, Lost Raspberry. This keeps green for "good" and raspberry for "bad", and departs from the brand's literal order. Stage is always written out, so color is never the only cue.
4. **"Funnel of value reaching each stage" is ambiguous.** True reach needs stage history, and Lost deals would count as having passed earlier stages. **[decision]** Funnel = value of deals currently at that stage or any later open stage or Won; Lost is excluded. This understates reach slightly. Confirm if you want history-based reach instead (more data, more seed work).
5. **Activities link to a contact, a deal, or both.** The intent doesn't say whether a note logged on a deal shows on the contact. **[decision]** Every activity has a contact (required) and optionally a deal. Logging from a deal uses the deal's main contact. A contact's timeline shows all activities for that contact, and a deal's shows all for that deal. Side effect: deleting a contact also deletes activities linked to deals through that contact.
6. **System entries for stage changes.** The intent lists activity types note, call and email, and also wants automatic "Moved from X to Y" entries. **[decision]** A fourth, system-only kind, `stage_change`. It can't be edited or deleted on its own and goes away with its deal.
7. **Won and Lost dates.** The intent says "expected or actual close date" without a rule. **[decision]** Moving a deal to Won or Lost sets its close date to today. Moving it back out leaves the date as it is.
8. **Contact deletion rule.** Confirmed by you: deleting a contact who is the main contact of any deal is blocked, same as organizations.
9. **"One command" vs install step.** Success criterion 1 says one documented command. A first run also needs Node, uv and a one-time `npm install`. **[decision]** `npm install` is one-time setup and `npm run dev` is the one start command. Node and uv must already be installed; the app can't avoid that.
10. **Localhost safety without sign-in.** The API has no authentication. Spec: bind it to `127.0.0.1` only, serve it to the browser through the Vite proxy (same origin), and enable no CORS. Other websites can then not call it from the user's browser.
11. **Contact status vs deal stage naming.** "Qualified" is both a contact status and a deal stage. They are separate fields, but the UI labels must say which one is meant ("Contact status", "Deal stage").
12. **`Node.js 26, the current LTS`** in `TECH_STACK.md` is unverified by me. Check with `node --version` before the build; the doc says 24 or later works.
13. **Seed data ages.** Dates in the sample data are relative to the day it's created. After a few weeks, "late" and "overdue" items drift, until `npm run seed` is run again. Acceptable for a course project, but worth knowing.

## 1. Scope

In scope: the five sections in the intent (Dashboard, Organizations, Contacts, Deals, Pipeline), four records, sample data, reset command, light mode for laptop and desktop.

Out of scope (from the intent): sign-in or users, dark mode, phone layout, AI, integrations, other currencies, extra reports, tags or custom fields, editable stages, import and export.

## 2. Requirements

Each requirement has an ID that tests refer to. The numbers in brackets are the intent's success criteria.

### Running and data

- **R1** One setup step (`npm install`) and one start command (`npm run dev`) that start the backend and the frontend together on Mac, Linux and Windows. It opens at `http://localhost:5173` and lands on the dashboard. [1]
- **R2** On first start, with no database, the backend creates it and fills it with the sample data. [1]
- **R3** Every create, edit, delete, drag and follow-up change is written to the database before the UI treats it as saved. It survives refresh and restart. [2]
- **R4** `npm run seed` resets all data to the sample data. It works while the app is running. [2]
- **R5** Nothing at runtime needs the internet. Fonts, charts and icons are bundled. [1]
- **R6** Tests use their own database file and never touch the user's data.

### Organizations, contacts and deals (tables and pages)

- **R7** Each of the three tables has: a search box, sortable columns (click a heading; click again to reverse), an add button, and edit and delete on each row. Search matches any visible text column and is case-insensitive. [2]
- **R8** Adding and editing happen in a dialog over the table, with validation messages next to the fields. [2]
- **R9** Delete always asks first. The dialog states what happens:
  - Organization with contacts or deals: not allowed. The dialog says how many contacts and deals block it and offers no delete button. [2]
  - Contact: deletes the contact and its activities, and says how many. Blocked if the contact is the main contact of a deal (concern 8). [2]
  - Deal: deletes the deal and its activities, including stage-change entries, and says how many. [2]
- **R10** The Contacts table has a status filter (All, Lead, Qualified, Customer) next to the search box. [3]
- **R11** Open a row to get its page:
  - Organization: details, its contacts, its deals. [3]
  - Contact: details, its organization (link), its deals, and its timeline. [3]
  - Deal: details, organization and main contact (links), and its timeline. [3]
- **R12** Deals table columns: name, organization, main contact, stage, probability, value, expected close date. A deal that is open and past its close date is marked **Late** in the table. [4]

### Rules

- **R13** Stage probabilities: New 10, Qualified 25, Proposal 50, Negotiation 75, Won 100, Lost 0. When a deal's stage changes, by drag or by editing, its probability is set to the new stage's value. A probability typed by hand stays until the stage changes. [4]
- **R14** Open deals are New, Qualified, Proposal and Negotiation. Expected revenue of a deal is `value × probability / 100`. [4, 6]
- **R15** A deal is late when it is open and its close date is before today's date on the computer running Accountable. This is my assumed answer to the intent's open "overdue" question, and it applies to follow-ups too. [4]
- **R16** A deal's main contact must belong to the deal's organization. The contact picker only offers those contacts. If the organization changes in the form, the contact is cleared and must be picked again. A contact's organization can't be changed while the contact is the main contact of any deal, so the rule never breaks. [2]
- **R16a** A deal whose stage is changed in the edit form goes to the bottom of its new column, the same as a new deal, and follows R13, R17 and R27 like a drag does.
- **R17** Moving a deal to Won or Lost sets its close date to today. [concern 7]
- **R18** Value is a whole number of US dollars, 0 or more. Probability is a whole number from 0 to 100.

### Pipeline

- **R19** One column per stage, in order New, Qualified, Proposal, Negotiation, Won, Lost. Each column header shows the stage, the number of deals and, for the four open stages, total value and expected revenue. Won and Lost show count and total value only. [4]
- **R20** Cards show deal name, organization, value and close date. A late deal's card shows a Raspberry **Late** label. [4]
- **R21** Drag a card to another column: its stage changes and so does its probability (R13). Drag within a column: its position changes. A card can be dropped between any two cards or at either end. The position is saved and still there after refresh. [4]
- **R22** The board header shows total value and expected revenue of all open deals. The header and column totals update as soon as the card is dropped, before the server answers, and are corrected if the server disagrees. [4]
- **R23** Each column has an add-deal button that opens the deal dialog with the stage fixed to that column. The new deal appears at the bottom of that column. [4]
- **R24** Cards can also be moved with the keyboard (focus a card, space to lift, arrows to move, space to drop).

### Activities and follow-ups

- **R25** On any contact or deal page there's a **Log activity** button: type (note, call, email), description, date and time (defaults to now), optional follow-up date. Activities can be edited and deleted (with confirmation). [5]
- **R26** Timelines are newest first. They show activities and, on deals, stage-change entries ("Moved from Proposal to Negotiation"). [5]
- **R27** Every stage change, from the pipeline or the edit form, creates a `stage_change` entry on the deal, with the contact set to the deal's main contact, so it also shows on that contact's timeline and in the dashboard's recent activity. [5]
- **R28** An activity with a follow-up date and not done is a task. It can be ticked done on the dashboard and on its timeline, and un-ticked again. [5]

### Dashboard

- **R29** Four figures at the top: open pipeline value, expected revenue, won this month (revenue and number of deals), and win rate (Won ÷ Won plus Lost deals closed in the last 12 months; "No closed deals yet" if none). [6]
- **R30** Line chart: revenue won per month for the last 12 months, including the current month. A deal counts in the month of its close date. [6]
- **R31** Bar chart: number of deals won per month, same 12 months. [6]
- **R32** Pipeline visual: a funnel of the four open stages plus Won, showing value per stage by concern 4. [6]
- **R33** Follow-ups list: overdue first, then upcoming for the next 14 days. Each row shows the activity, the contact or deal, the date and a done checkbox. Overdue ones are marked. [5]
- **R34** Recent activity: the latest 10 entries (activities and stage changes), newest first. [5]
- **R35** All dashboard figures come from the same data as the other screens and change when a deal is marked Won or a follow-up is added. [6]

### Quality

- **R36** Every screen follows the brand (section 5), is sharp at 1280 px wide and up, and has no browser console errors or warnings in normal use. [7, 8]
- **R37** Every list has an empty state with a one-line message and an add button. Every failed save shows a message that says what failed and keeps the user's input.
- **R38** Text contrast is at least 4.5:1, and 3:1 for large text and chart marks. Focus is always visible. [7]

## 3. Design: architecture

```
browser (React, Vite, :5173)
   │  /api/*  (Vite dev proxy, same origin)
   ▼
FastAPI (127.0.0.1:8000)  ──►  SQLAlchemy Core  ──►  SQLite file (data/accountable.db)
```

- Repo layout: `frontend/`, `backend/`, `e2e/`, `package.json` at the root with `frontend` as a workspace, `pyproject.toml` and `uv.lock` at the root.
- `npm run dev` uses `concurrently` to start `uv run uvicorn` (backend, `--host 127.0.0.1`) and `vite`. `npm run seed` runs `uv run python -m accountable.seed`. `npm test` runs Vitest, pytest and Playwright in turn and fails on the first failure.
- The database path comes from `ACCOUNTABLE_DB` (default `data/accountable.db`, git-ignored). Tests set it to a temporary file.
- `seed` drops and recreates the tables in place instead of deleting the file, so it works while the server runs and on Windows, where open files can't be deleted.
- Backend uses SQLAlchemy Core table definitions and expressions only, no raw SQL, no ORM. `PRAGMA foreign_keys=ON` on every connection.
- Dates: `date` columns are ISO `YYYY-MM-DD`. Timestamps are stored in UTC and shown in the browser's local time. "Today" is the server's local date; backend and browser run on the same computer, so they agree.

### Libraries (popular and maintained, per the tech stack)

| Need | Choice |
| --- | --- |
| Routing | React Router |
| Server data | TanStack Query |
| Tables | TanStack Table |
| Forms and validation | React Hook Form with Zod |
| Drag and drop | dnd-kit (supports pointer and keyboard) |
| Charts | Recharts (line, bar, funnel) |
| Dialogs, menus, selects | Radix UI primitives |
| Styling | Tailwind CSS with the brand tokens in section 5 |
| Icons | Lucide |
| Fonts | `@fontsource-variable/instrument-sans`, `@fontsource/instrument-serif`, `@fontsource-variable/jetbrains-mono` |
| Backend validation | Pydantic (comes with FastAPI) |

Versions are pinned by the lockfiles when the build starts; I haven't checked current versions.

## 4. Design: data and API

### Tables

| Table | Columns |
| --- | --- |
| `organizations` | id, name (required, unique), website, industry, notes, created_at, updated_at |
| `contacts` | id, organization_id (required, FK, restrict), name, email, phone, job_title, status (`lead`, `qualified`, `customer`), created_at, updated_at |
| `deals` | id, name, organization_id (FK, restrict), contact_id (FK to contacts, restrict), stage, value (integer USD), probability (0 to 100), close_date, position (integer, order within the stage), created_at, updated_at |
| `activities` | id, kind (`note`, `call`, `email`, `stage_change`), contact_id (FK, cascade), deal_id (nullable FK, cascade), description, occurred_at, follow_up_date (nullable), follow_up_done (boolean), created_at, updated_at |

Check constraints cover the stage, status and kind values and the ranges in R18. The rule in R16 (contact belongs to the deal's organization) is enforced in the API, because SQLite can't check it across tables without raw SQL.

### Endpoints

All JSON, under `/api`. Validation errors return 422 with the field names. Blocked deletes return 409 with the counts.

| Method and path | Purpose |
| --- | --- |
| `GET /organizations`, `POST /organizations` | list (with contact and deal counts), create |
| `GET/PATCH/DELETE /organizations/{id}` | detail with its contacts and deals, edit, delete (409 if it has any) |
| `GET /contacts?status=`, `POST /contacts` | list (with organization name), create |
| `GET/PATCH/DELETE /contacts/{id}` | detail with deals and timeline, edit, delete (409 if main contact of a deal) |
| `GET /deals`, `POST /deals` | list, create (appended to the end of its stage column) |
| `GET/PATCH/DELETE /deals/{id}` | detail with timeline, edit (a stage change goes through the same stage-change code as a move), delete |
| `POST /deals/{id}/move` | body `{stage, index}`: moves the card, renumbers positions in the columns involved, applies R13 and R17, writes the stage-change entry. One transaction. Returns the affected deals. |
| `GET /deals/{id}/delete-impact`, `GET /contacts/{id}/delete-impact`, `GET /organizations/{id}/delete-impact` | what a delete would do, for the confirmation dialog |
| `POST /activities`, `PATCH/DELETE /activities/{id}` | log, edit (not for `stage_change`), delete (not for `stage_change`) |
| `GET /dashboard` | all dashboard figures, chart series, follow-ups and recent activity in one response |

The dashboard figures are computed in the backend, so pytest can check them against known data (R35).

### Move algorithm (R21)

1. Load the deals of the source and target column in position order.
2. Remove the card from its source list, insert it at `index` in the target list.
3. Renumber `position` as 0, 1, 2 … for every deal in the lists that changed. Columns hold tens of cards, so this is cheap and avoids fractional-order bugs.
4. If the stage changed: set probability (R13), set close date for Won or Lost (R17), add the `stage_change` activity.
5. Commit once.

### Sample data (R2, R4)

Generated by a seeded random generator, so every reset gives the same set, with dates relative to the day it runs:

- About 12 organizations in at least 6 industries.
- About 30 contacts: leads, qualified contacts and customers.
- About 30 deals: every stage represented, 8 to 10 won and 3 to 4 lost across the last 12 months with different values, several open deals closing in the next 1 to 4 months, and 3 late deals.
- About 60 activities: notes, calls and emails over the last 3 months, with 4 to 5 follow-ups due this week or next, 3 to 4 overdue, and some already done.
- Stage-change entries for the won and lost deals, so their timelines are not empty.

## 5. Design: look and feel

Follows `docs/BRAND.md` and the brand skill. Light mode only, but all colors are CSS variables, so dark mode can be added later.

### Tokens

| Token | Value | Use |
| --- | --- | --- |
| `--page` | `#F0F4F5` | page background |
| `--panel` | `#FFFFFF` | cards and panels |
| `--ink` | `#073B4C` (Midnight) | text. 12.1:1 on white. |
| `--ink-muted` | Midnight at 70% opacity | secondary text, to be checked at 4.5:1 |
| `--green` | `#06D6A0` | primary buttons (Midnight text, 6.4:1), chart marks, Won |
| `--marigold` | `#FFC145` | chart marks, Proposal |
| `--coral` | `#F78C6B` | chart marks, Negotiation |
| `--cerulean` | `#118AB2` | chart marks, Qualified, links' accent |
| `--raspberry` | `#EF476F` | chart marks, Lost, alerts |
| `--green-text` | `#047857` | green used as text, 5.5:1 on white |
| `--marigold-text` | `#8A5A00` | marigold used as text, 5.9:1 on white |
| `--coral-text` | `#B04A25` | coral used as text, 5.5:1 on white |
| `--cerulean-text` | `#0E6F91` | cerulean used as text, 5.7:1 on white |
| `--raspberry-text` | `#C8294A` | raspberry used as text, 5.4:1 on white |

The `-text` values are my choices, with the ratios computed against white. Against the page color `#F0F4F5` they are 0.4 to 0.7 lower (lowest is Raspberry at 4.90), so all five still pass 4.5:1 on both backgrounds.

### Type

- Instrument Sans for everything, including headings and body.
- Instrument Serif only for the dashboard greeting line or an empty-state line, nowhere else.
- JetBrains Mono for money, probabilities, counts, dates in tables and IDs, so numbers line up in columns.
- Scale: 28 / 20 / 16 / 14 / 12 px. Body is 14 px in tables and 16 px elsewhere.

### Surfaces and components

- White panels, 16 px radius, no outline, no one-sided borders, a very soft shadow. Gradients only on the funnel and nowhere else, and light even there.
- Left sidebar with the product name and the five sections, active section in a Sea Green tint with Midnight text. Content on the right, up to 1440 px wide, centered.
- Buttons: primary Sea Green with Midnight text, secondary white with Midnight text on the page color, destructive Raspberry with white text, large or bold only (3.6:1).
- **Stage chips**: a colored dot plus the stage name in Midnight on a 15% tint of the stage color. No solid fills, which avoids the contrast problem in concern 2.
- **Late label**: Raspberry-text label with an alert icon, so it works without color.
- Status chips for contacts (Lead, Qualified, Customer) use the same chip style with Sea Mist, Cerulean and Sea Green dots.
- Tables: no row borders, a subtle hover tint, sticky header, the sorted column shows an arrow, row actions as icon buttons with labels for screen readers.
- Dialogs for add and edit, a smaller confirm dialog for delete. The delete dialog's blocked version has only a Close button.

### Screens

- **Dashboard.** Greeting line (Instrument Serif), four figure panels in a row (JetBrains Mono for the numbers, 28 px). Below: line chart (revenue won, Sea Green line with area fill under 15% opacity) next to the bar chart (deals won, Cerulean bars). Below that, the funnel (stage colors) next to the follow-ups list. Recent activity runs full width at the bottom. Charts have visible axes in muted ink, a hover tooltip and a text summary for screen readers. Money on axes is shortened (`USD 120k`); tooltips show the full amount.
- **Organizations, Contacts, Deals.** Page title and add button on the top row, search box (and the status filter on Contacts) below, then the table. Row click opens the page; icon buttons edit and delete without opening it.
- **Record pages.** Left: details panel. Right: related records and, for contacts and deals, the timeline with the **Log activity** button on top. Timeline entries show an icon for type, description, time and the follow-up with its done checkbox.
- **Pipeline.** Header with total value and expected revenue. Six columns side by side, each scrolling vertically on its own, the board scrolling sideways if the window is narrow. Column headers use the stage color as a dot, not a fill. Drop position shows as a gap in the column while dragging.

### Language

Plain business English, short labels, no exclamation marks, no filler lines. Money always carries its currency, written `USD 12,500`, never a bare symbol. Buttons say what they do: "Add deal", "Log activity", "Delete organization". Delete messages are factual: "This organization has 3 contacts and 2 deals. Remove or move them first."

## 6. Test plan

The test levels are in `docs/TECH_STACK.md`. What each must cover:

- **pytest (backend)**: probabilities per stage and the manual-probability rule (R13), the move algorithm including top, middle and bottom drops and cross-column moves (R21), Won and Lost dates (R17), late and overdue logic with a fixed "today" (R15), the three delete rules and their 409 bodies (R9), the contact-belongs-to-organization rule (R16), stage-change entries (R27), dashboard figures against a small known data set (R29 to R35), seed idempotence (R4), and that seed output contains every stage, late deals and overdue follow-ups.
- **Vitest (frontend)**: money and date formatting, the optimistic totals calculation on the board (R22), the table search and sort helpers, form validation rules.
- **Playwright (e2e, installed Chrome)**: one test per success criterion in the intent, each using the test database and failing on any console error:
  1. Start, land on the dashboard, every screen has data.
  2. Add, search, sort, edit, delete on each of the three tables, then reload.
  3. Contacts status filter, and links between records.
  4. Drag between columns and within a column, reload, check order, stage, probability and totals. Add a deal from a column. Late marker.
  5. Log an activity and a follow-up, tick it done on the dashboard.
  6. Mark a deal Won and check that the dashboard figures change.
- **Manual end-to-end check (criterion 8)**: someone uses every section and action in a real browser, looks at each screen at 1280 and 1920 px wide, and checks the console. This is part of done and is not replaced by the Playwright tests. The result goes into `docs/STATUS.md`.

## 7. Build order

Small slices, each ending with its tests passing and `docs/STATUS.md` updated:

1. Repo skeleton: root `package.json`, workspace, backend and frontend hello-world, `npm run dev` and `npm test` working on all three levels.
2. Database tables, seed, `npm run seed`, and the organizations API and page (the first complete vertical slice, which sets the pattern for the table, dialog and delete flow).
3. Contacts and deals the same way, with the rules (R13 to R18).
4. Activities, timelines and follow-ups.
5. Pipeline with drag and drop and the move endpoint.
6. Dashboard.
7. Polish: empty states, error states, brand pass, accessibility pass, the manual end-to-end check.
