# AI-assisted locator self-healing

`tests/self-healing/broken-locators.ts` deliberately preserves five bad positional selectors. It is excluded from executable tests so the exercise remains visible without making normal evidence misleading.

On a locator timeout, retain the failing selector, trace, screenshot, DOM snapshot, test intent, and previous locator. Ask the model only for one role/accessible-name candidate from the relevant DOM fragment, requiring uniqueness reasoning; it must not edit source. Before a human approves a change, the candidate must match exactly one node, match the intended business control, pass the affected and neighbouring scenarios twice on clean runs, and receive normal code review. This keeps a locator repair from masking an actual product failure.
