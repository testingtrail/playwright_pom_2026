# Playwright + TypeScript + Page Object Model

![Playwright](https://img.shields.io/badge/Playwright-1.65-2EAD33?logo=playwright&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?logo=typescript&logoColor=white)
![Node](https://img.shields.io/badge/Node.js-22%2B-339933?logo=node.js&logoColor=white)
![CI](https://github.com/testingtrail/playwright_pom_2026/actions/workflows/e2e.yml/badge.svg)

An end-to-end test automation framework that shows modern (2026) practices for **Playwright**, **TypeScript** and an **object-oriented Page Object Model**. CI runs it on every merge to `main`.

The project started as a Cypress + Cucumber (BDD) framework ([cypress_bdd_pom_2026](https://github.com/testingtrail/cypress_bdd_pom_2026)) and was migrated to Playwright in December 2026. It keeps the same tests and the same application under test.

The application under test is [SauceDemo](https://www.saucedemo.com), a public demo e-commerce site. The suite covers:

| Spec | Tests | Tags |
|---|---|---|
| `tests/login.spec.ts` | Valid login (URL, title, 6 products, session cookie, empty cart), 4 rejected logins (locked-out user, wrong password, empty username, empty password), logout | `@login @smoke @negative @regression` |
| `tests/checkout.spec.ts` | Full purchase, cart badge count, checkout validation (first name required) | `@checkout @smoke @negative @regression` |

9 tests in total, plus one setup step that logs in once and shares the session.

---

## Table of contents
1. [Tech stack](#1-tech-stack)
2. [Prerequisites (step by step)](#2-prerequisites-step-by-step)
3. [Installation](#3-installation)
4. [Running the tests](#4-running-the-tests)
5. [Project structure](#5-project-structure)
6. [Architecture: how it works](#6-architecture-how-it-works)
7. [Writing tests: conventions](#7-writing-tests-conventions)
8. [Continuous Integration (GitHub Actions)](#8-continuous-integration-github-actions)
9. [How this project maps to a QA Engineer role](#9-how-this-project-maps-to-a-qa-engineer-role)
10. [Troubleshooting](#10-troubleshooting)

---

## 1. Tech stack

| Tool | Version | Purpose |
|---|---|---|
| [Playwright Test](https://playwright.dev) (`@playwright/test`) | ^1.65 | Test runner, browser automation, assertions, fixtures, HTML report, trace viewer |
| TypeScript | ^5.9 | Type-safe test code (`strict`) |
| Node.js | **22 or newer** | Runtime |
| GitHub Actions | n/a | CI on every merge to `main` |

That's all: three dev dependencies. No bundler, no preprocessor, no Cucumber layer.

---

## 2. Prerequisites (step by step)

### 2.1 Check if Node.js and npm are installed
Open a terminal and run:

```bash
node -v
npm -v
```

- If you see `v22.x.x` (or higher) and an npm version, go to [step 2.3](#23-check-git).
- If you get `command not found`, or the Node version is **lower than 22**, continue with step 2.2.

### 2.2 Install Node.js 22+
Pick **one** option.

**Option A: nvm (recommended, lets you switch Node versions per project)**
```bash
# macOS / Linux: install nvm (see https://github.com/nvm-sh/nvm for the latest command)
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/master/install.sh | bash
# restart the terminal, then from the project folder:
nvm install      # reads the version from .nvmrc (22)
nvm use
```
Windows users can use [nvm-windows](https://github.com/coreybutler/nvm-windows).

**Option B: Homebrew (macOS)**
```bash
brew install node@22
# node@22 is "keg-only", so add it to your PATH (zsh):
echo 'export PATH="/opt/homebrew/opt/node@22/bin:$PATH"' >> ~/.zshrc
source ~/.zshrc
```

**Option C: official installer.** Download the LTS installer from <https://nodejs.org>.

Check it again:
```bash
node -v   # v22.x.x or newer
npm -v    # 10.x or newer
```

### 2.3 Check Git
```bash
git --version
```
If it is missing, install it from <https://git-scm.com> (on macOS, `xcode-select --install` also works).

### 2.4 (Optional) Editor
VS Code with the official **Playwright Test for VS Code** extension: run or debug one test from the gutter, pick locators, watch mode.

---

## 3. Installation

```bash
# 1. Get the code
git clone https://github.com/testingtrail/playwright_pom_2026.git
cd playwright_pom_2026

# 2. Install every dependency listed in package.json
npm install          # or `npm ci` for a clean, lockfile-exact install (what CI uses)

# 3. Download the browser Playwright drives (Chromium)
npx playwright install chromium
#    on a fresh Linux machine also install the system libraries:
#    npx playwright install --with-deps chromium

# 4. Check the TypeScript code compiles with no errors
npm run typecheck
```

`npm install` installs:
- `@playwright/test`: the test runner and the browser automation library.
- `typescript` + `@types/node`: type checking.

The browsers are **not** inside `node_modules`. `npx playwright install` downloads them into a cache folder (`~/Library/Caches/ms-playwright` on macOS).

---

## 4. Running the tests

| Command | What it does |
|---|---|
| `npm test` | Runs **all** tests headless in Chromium |
| `npm run test:ui` | Opens **UI mode**: pick tests, watch mode, time-travel through every action |
| `npm run test:headed` | Runs all tests with a visible browser window |
| `npm run test:smoke` | Runs only tests tagged `@smoke` |
| `npm run test:regression` | Runs only `@regression` tests |
| `npm run test:negative` | Runs only `@negative` tests |
| `npm run test:login` | Runs only `tests/login.spec.ts` |
| `npm run report` | Opens the last HTML report |
| `npm run typecheck` | TypeScript compile check (`tsc --noEmit`) |

**Custom tag filters** (`--grep` takes a regular expression):
```bash
npx playwright test --grep @checkout --grep-invert @negative   # checkout, but not negative
npx playwright test --grep "@smoke|@negative"                  # smoke OR negative
```
The `setup` project always runs first, even with `--grep`, so the logged-in session is always ready.

**Other useful options:**
```bash
npx playwright test tests/checkout.spec.ts        # one file
npx playwright test -g "cart badge"               # tests whose title matches
npx playwright test --debug                       # step through with the Playwright Inspector
npx playwright test --repeat-each=10              # hunt for flaky tests
npx playwright test --last-failed                 # only what failed last time
npx playwright codegen https://www.saucedemo.com  # record actions and get suggested locators
```

**Reports and artifacts**
- `playwright-report/index.html`: the HTML report (tests, steps, errors, screenshots, traces). Open it with `npm run report`.
- `test-results/`: screenshots of failed tests and traces of retried tests. Open a trace with `npx playwright show-trace test-results/<test>/trace.zip`.

---

## 5. Project structure

```
playwright_pom_2026/
├── .github/
│   └── workflows/
│       └── e2e.yml                  # CI: typecheck + Playwright on every merge to main
├── pages/                           # PAGE OBJECTS (OOP)
│   ├── BasePage.ts                  #   abstract base class: goto(), title, errorMessage
│   ├── LoginPage.ts                 #   extends BasePage; login()
│   ├── InventoryPage.ts             #   extends BasePage; addProduct(), openCart(), logout()
│   ├── CartPage.ts                  #   extends BasePage; items, checkout()
│   └── CheckoutPage.ts              #   extends BasePage; fillCustomerInfo(), finish()
├── tests/                           # TESTS
│   ├── fixtures.ts                  #   our `test`: Playwright's test + one fixture per page object
│   ├── auth.setup.ts                #   logs in once, saves the session to playwright/.auth/
│   ├── login.spec.ts
│   └── checkout.spec.ts
├── test-data/                       # TEST DATA
│   ├── users.json                   #   demo users
│   ├── customers.json               #   checkout customer details
│   └── types.ts                     #   shared TS interfaces (CustomerInfo)
├── playwright.config.ts             # baseURL, data-test attribute, retries, reporters, projects
├── tsconfig.json                    # TypeScript config (strict mode)
├── package.json                     # dependencies and npm scripts
├── .nvmrc                           # Node version (22) for nvm and CI
├── .gitignore
├── playwright-typescript-questions.html  # 30 interview Q&As (open in a browser)
├── CLAUDE.md                        # project context for AI assistants
└── readme.md
```

---

## 6. Architecture: how it works

### 6.1 The flow of one test

```
checkout.spec.ts      test('...', async ({ inventoryPage }) => { await inventoryPage.addProduct('Sauce Labs Backpack') })
      │  (asks for a fixture by name)
      ▼
fixtures.ts           inventoryPage: async ({ page }, use) => use(new InventoryPage(page))
      │  (creates the page object for this test's page)
      ▼
InventoryPage.ts      addProduct(name) { items.filter({ hasText: name }).getByRole('button', ...).click() }
      │  (uses locators built on BasePage's page)
      ▼
Playwright            auto-waits until the button is visible, stable and enabled, then clicks
```

### 6.2 Page Object Model (OOP)

```
                ┌─────────────────────────────────┐
                │   «abstract» BasePage           │
                │ # page: Page                    │
                │ # path: string (abstract)       │
                │ + title: Locator                │
                │ + errorMessage: Locator         │
                │ + goto()                        │
                └───────────────┬─────────────────┘
          ┌───────────────┬─────┴──────────┬──────────────────┐
   LoginPage         InventoryPage       CartPage         CheckoutPage
   + loginButton     + items             + items          + confirmationHeader
   + login()         + cartBadge         + checkout()     + fillCustomerInfo()
                     + addProduct()                       + finish()
                     + openCart()
                     + logout()
```

OOP concepts in use:
- **Abstraction**: `BasePage` is `abstract`, and every page must define its own `path`.
- **Inheritance**: every page `extends BasePage` and reuses `goto()`, `title`, `errorMessage` and `page`.
- **Encapsulation**: `page` and `path` are `protected`. Tests call intent-level methods like `login()` and read named locators like `cartBadge`, never raw selectors.
- **Parameter property**: `constructor(protected readonly page: Page)` declares and assigns `this.page` in one line.

Design rules:
1. Page objects **do actions and expose locators**. **Tests do the assertions** (`await expect(...)`).
2. Locators use the dedicated `data-test` attribute through `page.getByTestId()` (`testIdAttribute: 'data-test'` in the config). When an element has no test id, use a user-facing locator such as `getByRole('button', { name: 'Open Menu' })`. No CSS classes or XPath.
3. No fixed waits (`page.waitForTimeout`). Playwright auto-waits for actions, and web-first assertions (`toHaveText`, `toHaveCount`, `toBeVisible`) retry until they pass.

### 6.3 Fixtures instead of `new LoginPage(page)` everywhere
`tests/fixtures.ts` extends Playwright's `test` with one fixture per page object. A test lists what it needs in its arguments (`async ({ loginPage, inventoryPage }) => ...`) and gets fresh instances bound to its own `page`. Specs import `test` and `expect` from `./fixtures`, not from `@playwright/test`.

### 6.4 Log in once: setup project + `storageState`
Logging in through the UI before every checkout test would be slow. Instead:
1. `tests/auth.setup.ts` logs in as `standard_user` and saves cookies and localStorage to `playwright/.auth/standard_user.json` (git-ignored).
2. In `playwright.config.ts`, the `chromium` project declares `dependencies: ['setup']`, so setup runs first.
3. `checkout.spec.ts` uses `test.use({ storageState: STANDARD_USER_STATE })` and starts already logged in.

`login.spec.ts` does **not** load that state, because the login form is the thing it tests.

### 6.5 Test isolation
Every test gets a brand-new **browser context** (its own cookies and storage), so tests never share a cart or a session. This is what lets `fullyParallel: true` run all tests at the same time.

### 6.6 Data-driven tests
The four rejected logins are one table (`rejectedLogins` in `login.spec.ts`) and a `for...of` loop that creates one test per row. It is the Playwright equivalent of a Gherkin `Scenario Outline`.

### 6.7 Test data
Credentials live in `test-data/users.json` and customer details in `test-data/customers.json`. They are imported statically (`import users from '../test-data/users.json'`), so TypeScript types them automatically. In a real project, secrets come from CI secrets or environment variables, never from committed files. These are SauceDemo's public demo credentials.

---

## 7. Writing tests: conventions

- **Name tests after the behaviour**, in plain business language: `customer completes a purchase of one product`, not `click backpack then checkout`.
- **One behaviour per test**. Long flows are grouped with `test.step('...')`, which shows up in the report and the trace.
- **Tags** with the built-in `tag` option: feature tags on `test.describe` (`@login`, `@checkout`), and `@smoke`, `@regression`, `@negative` on each test.
- **Always `await`** actions and web-first assertions. A missing `await` makes a test pass or fail at random.
- **Prefer web-first assertions** (`await expect(locator).toHaveText(...)`) over reading a value and comparing it (`expect(await locator.textContent()).toBe(...)`), which does not retry.
- **No `test.only`** in committed code (`forbidOnly` fails the CI build).
- **Test data in `test-data/`**, not in the test body.

---

## 8. Continuous Integration (GitHub Actions)

`.github/workflows/e2e.yml` runs on:
- every push to **main**, which includes every **merged pull request**,
- manual runs (**Actions → E2E Tests → Run workflow**).

Pipeline steps:
1. Check out the code.
2. Set up Node, taking the version from `.nvmrc`, with an npm cache.
3. `npm ci`
4. `npm run typecheck`, which fails fast on TypeScript errors (Playwright itself strips types without checking them).
5. `npx playwright install --with-deps chromium`: the browser and the Linux libraries it needs.
6. `npm test`. GitHub sets `CI=true`, so the config retries failed tests up to 2 times and forbids `test.only`.
7. Upload the **HTML report** (always) and **`test-results/`** with traces and screenshots (on failure) as build artifacts.

`concurrency` cancels an outdated run when a newer commit lands on `main`.

### Repository
The code lives at <https://github.com/testingtrail/playwright_pom_2026>. It was published with:
```bash
git init -b main
git add .
git commit -m "Playwright POM framework"
git remote add origin git@github.com:testingtrail/playwright_pom_2026.git
git push -u origin main
```
Typical flow: work on a branch → open a pull request → merge it into `main`, which triggers the workflow (see the **Actions** tab). To also run the tests *before* merging, add `pull_request:` under `on:` in `e2e.yml` and make the `playwright` job a required status check (**Settings → Branches**).

---

## 9. How this project maps to a QA Engineer role

| Responsibility / qualification | Where it shows in this project |
|---|---|
| Playwright automation with TypeScript | Whole framework is TypeScript (`strict`), Playwright 1.65 |
| Readable, behaviour-focused tests | Test names in business language, `test.step`, intent-level page-object methods ([section 7](#7-writing-tests-conventions)) |
| Scenario testing, positive and negative | `@negative` tests: locked-out user, wrong password, required fields |
| Data-driven testing | `rejectedLogins` table + loop in `login.spec.ts` |
| Regression testing | `@regression` tag + `npm run test:regression`; CI runs on every merge to `main` |
| Monitor automation runs, log issues | CI artifacts: HTML report, traces and screenshots; retries flag flaky tests |
| Testing pyramid, balanced strategy | E2E covers critical user journeys only (`@smoke`); details are pushed to lower levels (see interview Q&A) |
| Mentoring and improving test practices | Readable POM rules, conventions in this README, `CLAUDE.md`, Q&A page |
| CI/CD (Jenkins, Azure) | GitHub Actions here. The same `npm ci && npm run typecheck && npx playwright install --with-deps && npm test` steps port directly to a Jenkins or Azure DevOps pipeline, or run in the official Playwright Docker image |
| Security-minded testing | Negative auth cases (locked accounts, bad credentials), session cookie removed on logout, no secrets in test code |
| Black-box and white-box | Black-box: behaviour-focused tests. White-box: typed page objects and knowledge of the app's `session-username` cookie, checked after login and logout |

---

## 10. Troubleshooting

| Problem | Fix |
|---|---|
| `Executable doesn't exist at .../ms-playwright/...` | The browser is not downloaded: run `npx playwright install chromium` |
| Browser fails to start on Linux (missing `.so` libraries) | `npx playwright install --with-deps chromium` |
| Engine errors or odd syntax errors | `node -v` must show 22+. Run `nvm use`, or see [step 2.2](#22-install-nodejs-22) |
| Tests pass but `npm run typecheck` fails | Expected: Playwright strips types without checking them. Fix the type errors; CI runs the typecheck first |
| `strict mode violation: ... resolved to N elements` | The locator matches several elements. Narrow it (e.g. `.filter({ hasText })`), as `InventoryPage.addProduct()` does |
| Checkout tests start on the login page | The saved session is missing or expired. Run the whole project (`npm test`), which runs `setup` first, rather than a project filter that skips it |
| Error text assertion fails although the error is shown | SauceDemo prefixes its errors ("Epic sadface: ..."), so use `toContainText`, not `toHaveText` |
