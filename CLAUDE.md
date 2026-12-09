# CLAUDE.md: project baseline

## Purpose
Interview showcase project for a **QA Engineer III** role (Playwright/TypeScript, POM, regression, CI, test strategy, mentoring). Keep the code **simple and readable**: clarity beats cleverness. History: a 2020 Cypress 5 JS project, modernized to Cypress 16 + Cucumber BDD (repo `cypress_bdd_pom_2026`), then **migrated to Playwright + TypeScript in Dec 2026**. No Cypress, Cucumber or Gherkin remains; do not reintroduce them.

## Stack (pinned in package.json)
- `@playwright/test` **^1.65** (only Chromium is used), `typescript` **^5.9** (`strict`), `@types/node` ^22. Only 3 dev dependencies.
- TypeScript deliberately not 7.x (native-compiler port, tooling-compat risk).
- Node **≥22** (`.nvmrc` = 22)
- App under test: **https://www.saucedemo.com** (public demo; creds `standard_user` / `secret_sauce`)

## Local Node on this machine
Default `node` is 20.9 (too old). Node 22 is installed keg-only via Homebrew. Prefix commands with:
`export PATH="/opt/homebrew/opt/node@22/bin:$PATH"`

## Commands
- `npm install` / `npm ci`, then `npx playwright install chromium` (browsers live outside node_modules)
- `npm run typecheck`: `tsc --noEmit`; must stay at 0 errors (Playwright strips types without checking them)
- `npm test` (all, headless), `npm run test:ui`, `npm run test:headed`, `npm run report`
- `npm run test:smoke | test:regression | test:negative` (`--grep @tag`)
- `npm run test:login`: only `tests/login.spec.ts`
- Custom filters: `npx playwright test --grep @checkout --grep-invert @negative`
- Report: `playwright-report/`; traces + failure screenshots: `test-results/` (both git-ignored)

## Structure
- `playwright.config.ts`: baseURL, `testIdAttribute: 'data-test'`, `fullyParallel`, `forbidOnly`/retries (2) only when `CI`, reporters `list` + `html`, `trace: 'on-first-retry'`, `screenshot: 'only-on-failure'`. Projects: `setup` (matches `*.setup.ts`) → `chromium` (`dependencies: ['setup']`).
- `pages/`: `BasePage` (abstract; `constructor(protected readonly page: Page)`, `goto()`, `title`, `errorMessage`) + `LoginPage`, `InventoryPage`, `CartPage`, `CheckoutPage`. Locators are `readonly` fields (`readonly items = this.page.getByTestId(...)`), actions are `async` methods. No barrel/index.ts.
- `tests/fixtures.ts`: `test = base.extend<Pages>(...)`, one fixture per page object, plus the `STANDARD_USER_STATE` path. **Specs import `test`/`expect` from `./fixtures`**, not from `@playwright/test`.
- `tests/auth.setup.ts`: logs in once, saves `storageState` to `playwright/.auth/standard_user.json` (git-ignored). `checkout.spec.ts` uses `test.use({ storageState: STANDARD_USER_STATE })`; `login.spec.ts` does not (it tests the login form).
- `tests/login.spec.ts` (6 tests: valid login with extra checks, 4 rejected logins via a `rejectedLogins` table + `for...of`, logout), `tests/checkout.spec.ts` (3 tests).
- `test-data/users.json`, `test-data/customers.json` (static JSON imports, typed automatically), `test-data/types.ts` (`CustomerInfo`).
- `.github/workflows/e2e.yml`: on push to main (i.e. merged PRs) / manual, NOT on pull_request (user's choice): npm ci → typecheck → `npx playwright install --with-deps chromium` → `npm test` → upload `playwright-report/` (always) + `test-results/` (failure). Actions are on @v7.
- `playwright-typescript-questions.html`: self-contained 30-question interview prep page (no external deps). Categories: Playwright (1–12), TypeScript (13–20), QA strategy & CI (21–27), coding challenges (28–30: palindrome, anagram/first unique char, duplicates).

## Conventions (keep them)
- **Locators**: `getByTestId()` (reads `data-test`) first; `getByRole()` only when an element has no test id (e.g. the "Open Menu" button). No CSS classes or XPath.
- **POM**: pages perform actions and expose locators; **assertions live in tests** (`await expect(...)`). New page → extend `BasePage`, set `protected readonly path`, add a fixture in `tests/fixtures.ts`.
- **Assertions**: web-first (`toHaveText`, `toContainText`, `toHaveCount`, `toHaveURL`, `toBeVisible`/`toBeHidden`); always `await` them. Plain `expect(value)` only for values already in hand (e.g. cookies).
- **Tags**: built-in `{ tag: ... }` option. Feature tags on `test.describe` (`@login`/`@checkout`), `@smoke`/`@regression`/`@negative` on tests.
- Test names in business language; `test.step` for long flows; data-driven cases as a table + `for...of`.
- `fill('')` is fine (clears the field), so no "type if present" helper is needed.
- **No hard waits** (`page.waitForTimeout`); rely on auto-waiting.
- Test data in `test-data/`, not in test bodies.

## Gotchas
- `zero.webappsecurity.com` (the original target) is offline → migrated to SauceDemo.
- SauceDemo is a GitHub Pages SPA: deep links (e.g. `/inventory.html`) return **HTTP 404** and then redirect into the app. `page.goto()` does not throw on 404, so nothing special is needed.
- SauceDemo error banners are prefixed ("Epic sadface: ...", "Error: ..."), so assert with `toContainText`.
- `--grep` does not filter out the `setup` dependency project (verified), so tag runs still log in first.
- Git remote: `origin` = git@github.com:testingtrail/playwright_pom_2026.git (branch `main`). SSH uses `~/.ssh/id_ed25519_testingtrail` via `~/.ssh/config`. `gh` CLI is not installed; check CI with the public API (`https://api.github.com/repos/testingtrail/playwright_pom_2026/actions/runs`).

## Verified state (2026-12-09)
`npm run typecheck` clean; `npm test` → 9 tests + 1 setup pass (login.spec 6, checkout.spec 3); `test:smoke` → 2; `test:regression` → 7; `test:negative` → 5; `--repeat-each 3` stable.
