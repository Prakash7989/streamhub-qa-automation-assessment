import {
  Given,
  Then,
  When,
} from "@cucumber/cucumber";

import {
  chromium,
  expect,
} from "@playwright/test";

import {
  EmiCalculatorPage,
} from "../pages/emi-calculator.page.ts";

import {
  CustomWorld,
} from "../support/world.ts";


function emiPage(
  world: CustomWorld
): EmiCalculatorPage {
  if (!world.page) {
    throw new Error(
      "Playwright page has not been initialized."
    );
  }

  return new EmiCalculatorPage(
    world.page
  );
}


/**
 * Independent EMI calculation.
 *
 * EMI = P * r * (1+r)^n / ((1+r)^n - 1)
 *
 * P = principal
 * r = monthly interest rate
 * n = number of monthly payments
 */
function calculateEMI(
  principal: number,
  annualRate: number,
  years: number
): number {

  const monthlyRate =
    annualRate / 1200;

  const numberOfMonths =
    years * 12;

  if (monthlyRate === 0) {
    return (
      principal /
      numberOfMonths
    );
  }

  const factor =
    Math.pow(
      1 + monthlyRate,
      numberOfMonths
    );

  return (
    principal *
    monthlyRate *
    factor
  ) / (
    factor - 1
  );
}


// ============================================================
// OPEN EMI CALCULATOR
// ============================================================

Given(
  "I open the EMI Calculator",
  {
    timeout: 30_000,
  },
  async function (
    this: CustomWorld
  ) {

    this.browser =
      await chromium.launch({
        headless:
          process.env.HEADLESS !== "false",
           slowMo: 100,
      });

    this.context =
      await this.browser.newContext();

    this.page =
      await this.context.newPage();

    await emiPage(this).open(
      process.env.EMI_BASE_URL ??
        "https://emicalculator.net"
    );
  }
);


// ============================================================
// SELECT PRODUCT
// ============================================================

When(
  'I select the {string} product',
  async function (
    this: CustomWorld,
    product: string
  ) {

    await emiPage(this)
      .chooseProduct(product);
  }
);


// ============================================================
// HOME LOAN INPUTS
// ============================================================

When(
  'I set the loan amount to {string}, annual rate to {string}, and tenure to {string} years',
  async function (
    this: CustomWorld,
    amount: string,
    rate: string,
    years: string
  ) {

    await emiPage(this).setLoan(
      amount,
      rate,
      years
    );
  }
);


// ============================================================
// EMI VALIDATION
// ============================================================

Then(
  'the displayed EMI matches my independently calculated EMI for {string}, {string}, and {string}',
  async function (
    this: CustomWorld,
    amount: string,
    rate: string,
    years: string
  ) {

    const actual =
      await emiPage(this)
        .displayedEmi();

    const expected =
      calculateEMI(
        Number(amount),
        Number(rate),
        Number(years)
      );

    console.log(
      `Expected EMI: ₹${expected.toFixed(2)}`
    );

    console.log(
      `Displayed EMI: ₹${actual.toFixed(2)}`
    );

    /*
     * The website rounds the displayed EMI
     * to the nearest rupee.
     */
    expect(
      Math.abs(
        actual - expected
      )
    ).toBeLessThanOrEqual(1);
  }
);


// ============================================================
// PIE CHART
// ============================================================

Then(
  "the EMI pie chart is visible with positive principal and interest values",
  async function (
    this: CustomWorld
  ) {

    const values =
      await emiPage(this)
        .pieValues();

    console.log(
      `Pie chart principal: ${values.principal}`
    );

    console.log(
      `Pie chart interest: ${values.interest}`
    );

    expect(
      values.principal
    ).toBeGreaterThan(0);

    expect(
      values.interest
    ).toBeGreaterThan(0);
  }
);


// ============================================================
// PERSONAL LOAN SLIDERS
// ============================================================

When(
  'I set the personal loan sliders to amount {string}, rate {string}, and tenure {string}',
  async function (
    this: CustomWorld,
    amount: string,
    rate: string,
    years: string
  ) {

    await emiPage(this)
      .setPersonalLoanUsingSliders(
        Number(amount),
        Number(rate),
        Number(years)
      );
  }
);


// ============================================================
// FUTURE PAYMENT SCHEDULE MONTH
// ============================================================

When(
  "I choose a future payment schedule month",
  async function (
    this: CustomWorld
  ) {

    await emiPage(this)
      .selectScheduleMonth();
  }
);


// ============================================================
// BAR CHART COUNT
// ============================================================

Then(
  "the EMI bar chart is visible and contains at least {int} bar",
  async function (
    this: CustomWorld,
    expectedCount: number
  ) {

    const actualCount =
      await emiPage(this)
        .barCount();

    console.log(
      `Bar count: ${actualCount}`
    );

    expect(
      actualCount
    ).toBeGreaterThanOrEqual(
      expectedCount
    );
  }
);


// ============================================================
// BAR TOOLTIP
// ============================================================

Then(
  "a payment bar tooltip contains positive numeric values",
  async function (
    this: CustomWorld
  ) {

    const tooltip =
      await emiPage(this)
        .hoverFirstBarAndTooltip();

    console.log(
      `Tooltip: ${tooltip}`
    );

    /*
     * Extract numeric values from the tooltip.
     */
    const matches =
      tooltip.match(
        /[\d,]+(?:\.\d+)?/g
      ) ?? [];

    expect(
      matches.length
    ).toBeGreaterThan(0);

    const values =
      matches.map(
        (value) =>
          Number(
            value.replace(/,/g, "")
          )
      );

    expect(
      values.length
    ).toBeGreaterThan(0);

    expect(
      values.every(
        (value) =>
          Number.isFinite(value) &&
          value > 0
      )
    ).toBe(true);
  }
);