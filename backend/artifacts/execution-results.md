# Test execution results

Executed locally on 10 August 2026 after dependency installation and Chromium setup:

```text
> npm run build
> tsc --noEmit

> npm test
2 hooks (2 passed)
13 scenarios (13 passed)
73 steps (73 passed)
0m 14.3s
```

The API suite starts the Express app in a Cucumber lifecycle hook and shuts it down afterward. The public EMI Calculator suite was exercised live with Chromium. Cucumber also generated `artifacts/cucumber-report.json`.
