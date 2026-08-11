// Intentionally broken examples for the AI self-healing exercise. These are not imported by runnable tests.
// They model brittle selectors which a healing workflow must diagnose and replace only after validation.
export const intentionallyBrokenLocators = {
  homeLoanTab: ".loanproduct-nav > li:nth-child(1) > a",
  amountInput: "#loanformcontainer > div > div:nth-child(3) input",
  pieSlice: "#emipiechart svg path:nth-child(2)",
  scheduleInput: "div:nth-child(1) > div:nth-child(2) > input",
  firstBar: "#emibarchart .highcharts-series-0 path:nth-child(1)"
};
