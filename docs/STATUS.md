# Status

Slice 1 (repo skeleton) is done. The app shows a page that reports the backend's health. There are no features yet.

## Done

- `docs/intent.md` reviewed and refined (2026-12-01), `docs/spec.md` written, and the two synced.
- Slice 1: root `package.json` with `frontend/` as a workspace, `pyproject.toml` and `uv.lock`, FastAPI backend with `/api/health`, React, Vite and TypeScript frontend that calls it through the Vite proxy, Playwright test in `e2e/`.
- `npm test` passes: 1 pytest, 1 Vitest, 1 Playwright test (checks for console errors).

## Next

- Slice 2: database tables, sample data, `npm run seed`, and the organizations API and page.

## Open

- "Overdue" and "late" are assumed to mean before today, in the computer's local time. Not confirmed.
- pytest prints a deprecation warning: Starlette's test client wants `httpx2` instead of `httpx`. Harmless for now.
- Playwright uses its own downloaded Chromium, not the installed Google Chrome that `docs/TECH_STACK.md` mentions (Chrome isn't installed in this WSL).

## How to run

Needs Node.js 24 or later and uv installed.

1. Once: `npm install`. Then `uv sync` (a later slice will make `npm install` do this too).
2. Start: `npm run dev`, then open http://127.0.0.1:5173.
3. Test: `npm test`. The first time, run `npx playwright install chromium`.
