# Streamhub QA Automation Assessment — Section B

> **Full-stack API development, API automation, UI automation, SQL testing, and AI-assisted self-healing**

This repository contains the completed **Section B** implementation for the Streamhub QA Automation Assessment.

The project covers:

- **B1 — API Development**
- **B2 — API Automation with Playwright + Cucumber**
- **B3 — EMI Calculator UI Automation with Playwright + Cucumber**
- **B4 — SQL Tests**
- AI-assisted **self-healing locator** documentation
- Test execution reports, logs, and screenshots

---

## 1. Section B Completion Summary

| Section | Requirement | Status |
|---|---|---|
| **B1** | Build API with filtering, sorting, search and pagination | ✅ Completed |
| **B2** | Automate API happy paths and negative/edge cases | ✅ Completed |
| **B3** | Automate EMI Calculator pie and bar chart scenarios | ✅ Completed |
| **B4 – Scenario 1** | Reciprocal transaction SQL analysis | ✅ Completed |
| **B4 – Scenario 2** | IPL player scoring streak SQL analysis | ✅ Completed |
| **Self-Healing** | Document AI-assisted locator repair strategy | ✅ Completed |
| **Execution Evidence** | Reports, logs and screenshots | ✅ Included |

---

# 2. Project Overview

The project is organised as a full-stack repository:

```text
streamhub-assessment/
│
├── backend/
│   ├── artifacts/
│   │   ├── b4-scenario1.png
│   │   ├── b4-scenario2.png
│   │   ├── Execution.png
│   │   ├── live_automation.png
│   │   ├── cucumber-report.json
│   │   └── execution-results.md
│   │
│   ├── sql/
│   │   ├── schema-and-queries.sql
│   │   └── expected-output.md
│   │
│   ├── src/
│   │   ├── data/
│   │   │   └── movies.json
│   │   ├── app.ts
│   │   └── server.ts
│   │
│   ├── tests/
│   │   ├── features/
│   │   ├── pages/
│   │   ├── self-healing/
│   │   ├── steps/
│   │   └── support/
│   │
│   ├── .env.example
│   ├── cucumber.cjs
│   ├── package.json
│   ├── SELF_HEALING.md
│   └── tsconfig.json
│
├── frontend/
│   └── React/Vite catalog UI
│
├── .gitignore
└── README.md
```

---

# 3. Technology Stack

### Backend

- Node.js
- TypeScript
- Express
- JSON mock data

### Test Automation

- Playwright
- Cucumber
- TypeScript
- Page Object Model
- Environment-based configuration

### Database / SQL

- PostgreSQL-compatible SQL
- SQL executed using an online PostgreSQL compiler for B4

### Frontend

- React
- Vite

---

# 4. B1 — API Development

The backend exposes a catalog API backed by mock JSON data.

## Endpoints

### Health

```http
GET /health
```

Returns the health/status of the API.

### Genres

```http
GET /api/genres
```

Returns the available movie genres.

### Movie by ID

```http
GET /api/movies/:id
```

Returns a single movie.

Expected behaviour includes:

- valid movie ID → `200`
- invalid ID → `400`
- non-existent movie → `404`

### Movie catalogue

```http
GET /api/movies?genre=&search=&sort=&order=&page=&limit=
```

Supports:

- Genre filtering
- Title search
- Sorting
- Ascending/descending order
- Pagination
- Page-size/limit validation

Invalid query parameters return a clear `400` response.

---

# 5. B2 — API Automation

The API automation is implemented using **Cucumber + TypeScript + Playwright**.

The framework follows the required separation:

```text
tests/
├── features/
│   └── catalog-api.feature
│
├── steps/
│   └── catalog-api.steps.ts
│
├── pages/
│   └── catalog-api.page.ts
│
└── support/
    └── World / lifecycle hooks
```

The tests cover:

### Happy paths

- Health endpoint
- Genre endpoint
- Movie lookup
- Search
- Genre filtering
- Sorting
- Pagination
- Parameter combinations

### Negative / edge cases

- Invalid movie IDs
- Missing/non-existent resources
- Invalid page values
- Invalid limit values
- Unsupported sort/order values
- Invalid query parameters

### Validation

Tests verify:

- HTTP status codes
- Response structure
- Returned movie data
- Pagination metadata
- Filtered results
- Error response shape

---

# 6. B3 — EMI Calculator UI Automation

Target application:

**https://emicalculator.net/**

The B3 automation uses:

- Playwright
- Cucumber
- TypeScript
- Page Object Model
- Dynamic/resilient locators

## Test Case 1 — EMI Pie Chart

The test automates two Home Loan scenarios.

### Scenario A

| Input | Value |
|---|---:|
| Loan amount | ₹25,00,000 |
| Interest rate | 10% |
| Tenure | 10 years |

Expected EMI calculated independently by the test:

```text
₹33,037.68
```

Displayed application EMI:

```text
₹33,038.00
```

### Scenario B

| Input | Value |
|---|---:|
| Loan amount | ₹50,00,000 |
| Interest rate | 7.5% |
| Tenure | 15 years |

Expected EMI:

```text
₹46,350.62
```

Displayed application EMI:

```text
₹46,351.00
```

The test also verifies that:

- the pie chart is visible;
- principal value is positive;
- interest value is positive.

Example execution output:

```text
Expected EMI: ₹33037.68
Displayed EMI: ₹33038.00
Pie chart principal: 63.1
Pie chart interest: 36.9

Expected EMI: ₹46350.62
Displayed EMI: ₹46351.00
Pie chart principal: 59.9
Pie chart interest: 40.1
```

---

## Test Case 2 — EMI Bar Chart

The test navigates to the **Personal Loan** tab and sets:

| Input | Value |
|---|---:|
| Personal Loan Amount | ₹10,00,000 |
| Interest Rate | 12% |
| Tenure | 5 years |

The test then:

1. Interacts with the loan amount slider.
2. Interacts with the interest-rate slider.
3. Interacts with the tenure slider.
4. Selects a future payment schedule month.
5. Verifies the EMI bar chart.
6. Counts the rendered bars.
7. Hovers over a bar.
8. Validates positive numeric tooltip values.

Example successful output:

```text
Slider: min=0, step=10000
Requested slider value: 1000000
Actual slider value: 1000000

Slider: min=5, step=0.25
Requested slider value: 12
Actual slider value: 12

Slider: min=1, step=0.25
Requested slider value: 5
Actual slider value: 5

Bar count: 21

Tooltip:
Year : 2026
Interest : ₹ 48,763
Total Payment : ₹ 1,11,222
```

## B3 Live Automation Evidence

The following screenshot shows the Playwright automation executing the EMI Calculator scenario against the live application:

![B3 Live EMI Automation](backend/artifacts/live_automation.png)

---

# 7. B4 — SQL Tests

The SQL implementation is located at:

```text
backend/sql/schema-and-queries.sql
```

Expected output is documented in:

```text
backend/sql/expected-output.md
```

The queries were executed using an online **PostgreSQL** compiler because PostgreSQL was not installed locally.

## Scenario 1 — Reciprocal Transfers

The query identifies cases where:

- Account A sends money to Account B.
- Account B sends money back to Account A.
- The returned amount is within ±10%.
- The second transaction occurs within 24 hours.

### Result

```text
outgoing_id | account_a | account_b | sent_amount | return_id | returned_amount | elapsed
1           | A         | B         | 1000.00     | 2         | 1075.00         | 09:00:00
```

### Evidence

![B4 Scenario 1 SQL Output](backend/artifacts/b4-scenario1.png)

---

## Scenario 2 — IPL Player Performance Streaks

The query uses a gaps-and-islands approach to identify players scoring **30+ runs in at least three consecutive matches**.

### Result

```text
player_name     | streak_commenced
----------------+-----------------
Ruturaj Gaikwad | 2024-03-29
Virat Kohli     | 2024-04-06
```

### Evidence

![B4 Scenario 2 SQL Output](backend/artifacts/b4-scenario2.png)

---

# 8. Test Execution Results

The following successful executions were completed during development.

## B1 + B2 API Automation

```text
2 hooks (2 passed)
13 scenarios (13 passed)
73 steps (73 passed)
```

## B3 EMI UI Automation

```text
2 hooks (2 passed)
3 scenarios (3 passed)
22 steps (22 passed)
```

Detailed execution information is available under:

```text
backend/artifacts/execution-results.md
backend/artifacts/cucumber-report.json
```

A captured execution image is also included:

![Test Execution Evidence](backend/artifacts/Execution.png)

---

# 9. How to Run the Project

## Prerequisites

Install:

- Node.js
- npm
- Git

For B3, Playwright Chromium is required.

---

## Install Backend Dependencies

```bash
cd backend
npm install
```

Install Playwright Chromium:

```bash
npx playwright install chromium
```

Create the environment file.

### Windows

```powershell
copy .env.example .env
```

### macOS/Linux

```bash
cp .env.example .env
```

---

# 10. Run the API

From the `backend` directory:

```bash
npm start
```

The API starts on the configured port, normally:

```text
http://localhost:3000
```

---

# 11. Run B1/B2 Tests

From:

```text
backend/
```

Run the complete Cucumber suite:

```bash
npm test
```

If the project provides the dedicated API command:

```bash
npm run test:api
```

---

# 12. Run B3 EMI Tests

Run:

```bash
npm run test:emi
```

For visible browser execution during debugging:

### PowerShell

```powershell
$env:HEADLESS="false"
npm run test:emi
```

For normal headless execution:

```powershell
$env:HEADLESS="true"
npm run test:emi
```

The EMI tests use environment configuration rather than hardcoding the application URL inside the test steps.

---

# 13. Frontend

The repository also contains a React/Vite catalog interface.

The frontend calls the local API and provides a visual interface for:

- title search
- genre filtering
- sorting
- pagination
- availability display

Run the frontend separately:

```bash
cd frontend
npm install
```

Create the environment file:

```powershell
copy .env.example .env
```

Then start Vite:

```bash
npm run dev
```

Open the URL printed by Vite, normally:

```text
http://localhost:5173
```

---

# 14. Architecture

```text
                    ┌─────────────────────┐
                    │   Cucumber Feature  │
                    │      (.feature)     │
                    └──────────┬──────────┘
                               │
                               ▼
                    ┌─────────────────────┐
                    │    Step Definitions │
                    │       (.ts)         │
                    └──────────┬──────────┘
                               │
                               ▼
                    ┌─────────────────────┐
                    │    Page Objects     │
                    │       (.ts)         │
                    └──────────┬──────────┘
                               │
                    ┌──────────┴──────────┐
                    ▼                     ▼
             ┌─────────────┐      ┌──────────────┐
             │ Local API    │      │ EMI Calculator│
             │ Express      │      │ Web App       │
             └─────────────┘      └──────────────┘
```

### Backend structure

```text
backend/src/
    API implementation and mock data

backend/tests/features/
    Gherkin specifications

backend/tests/steps/
    Test orchestration and assertions

backend/tests/pages/
    Reusable Page Object Model

backend/tests/support/
    Cucumber hooks and custom world

backend/sql/
    SQL schema, queries and expected results

backend/artifacts/
    Execution reports, logs and screenshots
```

---

# 15. Locator Strategy

The automation follows a resilient locator strategy.

Where possible, the tests use:

- accessible roles;
- labels;
- visible text;
- stable IDs/containers for chart elements;
- DOM attributes exposed by the application.

For example:

```typescript
page.getByRole("link", { name: "Home Loan", exact: true })
```

rather than relying on fragile positional selectors.

For vendor-rendered Highcharts content, stable chart containers and chart-specific elements are used to validate the rendered visualisations.

The EMI slider automation also reads the slider's actual `min` and `step` metadata before calculating the interaction position, rather than assuming a fixed value increment.

---

# 16. Independent EMI Calculation

The displayed EMI is not accepted without an independent correctness check.

The test calculates EMI using:

```text
EMI = P × r × (1+r)^n / ((1+r)^n − 1)
```

where:

- `P` = principal loan amount
- `r` = monthly interest rate
- `n` = number of monthly instalments

The independently calculated result is then compared with the value displayed by the application.

The comparison accounts for the application's displayed rounding.

---

# 17. AI-Assisted Self-Healing

The repository contains:

```text
backend/SELF_HEALING.md
```

The document describes the approach for detecting and repairing broken or brittle locators using AI assistance.

The workflow includes:

1. Detect a failing locator.
2. Capture the failure and relevant DOM context.
3. Provide the failure information and DOM context to the AI assistant.
4. Ask for candidate resilient locators.
5. Review the proposed locator.
6. Validate it against the live application.
7. Run the affected test again.
8. Keep the repair only after successful validation.

AI-generated selectors were not accepted blindly.

During B3 development, several initial assumptions about the EMI Calculator's slider implementation were incorrect. The live DOM was inspected and the locator/interaction strategy was revised until the tests passed.

---

# 18. AI Pair-Programming Reflection

AI tools were used throughout the implementation as a pair-programming aid rather than as a replacement for engineering validation.

They were used to:

- scaffold and refine the TypeScript/Cucumber structure;
- suggest Playwright Page Object and step-definition implementations;
- troubleshoot locator and slider issues;
- review the SQL gaps-and-islands approach;
- help design the self-healing locator strategy;
- review and improve documentation.

The generated suggestions were not accepted blindly.

In particular, the EMI Calculator required iterative debugging because:

- the live DOM differed from initial assumptions;
- slider values used application-specific ranges and steps;
- formatted Indian-number values such as `10,00,000` required careful validation;
- the tenure slider used fractional step metadata.

The final selectors, assertions, SQL queries and test results were validated through actual execution.

---

# 19. Evidence Included in Repository

### B3 Live Automation

```text
backend/artifacts/live_automation.png
```

![B3 Live Automation Evidence](backend/artifacts/live_automation.png)

### B4 SQL Scenario 1

```text
backend/artifacts/b4-scenario1.png
```

![B4 Scenario 1](backend/artifacts/b4-scenario1.png)

### B4 SQL Scenario 2

```text
backend/artifacts/b4-scenario2.png
```

![B4 Scenario 2](backend/artifacts/b4-scenario2.png)

### Test Execution

```text
backend/artifacts/Execution.png
```

![Execution Evidence](backend/artifacts/Execution.png)

---

# 20. Submission Checklist

- [x] B1 API implemented
- [x] B2 API automation implemented
- [x] B3 EMI UI automation implemented
- [x] B4 Scenario 1 SQL implemented
- [x] B4 Scenario 2 SQL implemented
- [x] Page Object Model used
- [x] Cucumber feature/step/page separation used
- [x] Environment configuration included
- [x] Dynamic/resilient locators used
- [x] Independent EMI calculation implemented
- [x] Pie chart validation implemented
- [x] Bar chart and tooltip validation implemented
- [x] SQL screenshots included
- [x] B3 live automation screenshot included
- [x] Cucumber execution report included
- [x] Execution logs included
- [x] Self-healing documentation included
- [x] AI pair-programming reflection included
- [ ] Run one final clean test execution before pushing
- [ ] Review repository for unnecessary files
- [ ] Push the final repository to GitHub
- [ ] Verify README image links render correctly on GitHub
- [ ] Reply to the Streamhub assessment email with the GitHub repository link and final execution results

---

## Final Repository

This repository is intended to be submitted as the completed **Streamhub QA Automation Assessment — Section B**.
