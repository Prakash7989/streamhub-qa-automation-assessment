import {
  expect,
  type Locator,
  type Page,
} from "@playwright/test";


export class EmiCalculatorPage {

  private readonly page: Page;


  constructor(page: Page) {
    this.page = page;
  }


  // ============================================================
  // PRODUCT TABS
  // ============================================================

  private product(
    name: string
  ): Locator {

    return this.page
      .locator(".loanproduct-nav")
      .getByRole(
        "link",
        {
          name,
          exact: true,
        }
      );
  }


  // ============================================================
  // TEXT INPUTS
  // ============================================================

  private get amount(): Locator {

    return this.page.getByRole(
      "textbox",
      {
        name: /loan amount/i,
        exact: true,
      }
    );
  }


  private get interest(): Locator {

    return this.page.getByRole(
      "textbox",
      {
        name: "Interest Rate",
        exact: true,
      }
    );
  }


  private get tenure(): Locator {

    return this.page.getByRole(
      "textbox",
      {
        name: "Loan Tenure",
        exact: true,
      }
    );
  }


  // ============================================================
  // EMI RESULT
  // ============================================================

  private get emi(): Locator {

    return this.page.locator(
      "#emiamount span"
    );
  }


  // ============================================================
  // CHARTS
  // ============================================================

  private get pie(): Locator {

    return this.page.locator(
      "#emipiechart"
    );
  }


  private get bars(): Locator {

    return this.page.locator(
      "#emibarchart .highcharts-point"
    );
  }


  // ============================================================
  // PERSONAL LOAN SLIDERS
  // ============================================================

  /*
   * Confirmed from the inspected DOM during this test:
   *
   * Personal Loan Amount:
   * #loanamountslider
   *
   * Interest Rate:
   * #loaninterestslider
   *
   * Loan Tenure:
   * #loantermslider
   */

  private get personalAmountSlider(): Locator {

    return this.page.locator(
      "#loanamountslider"
    );
  }


  private get personalInterestSlider(): Locator {

    return this.page.locator(
      "#loaninterestslider"
    );
  }


  private get personalTenureSlider(): Locator {

    return this.page.locator(
      "#loantermslider"
    );
  }


  // ============================================================
  // OPEN APPLICATION
  // ============================================================

  async open(
    baseUrl: string
  ): Promise<void> {

    await this.page.goto(
      baseUrl,
      {
        waitUntil:
          "domcontentloaded",
      }
    );

    await expect(
      this.product("Home Loan")
    ).toBeVisible();
  }


  // ============================================================
  // SELECT PRODUCT
  // ============================================================

  async chooseProduct(
    name: string
  ): Promise<void> {

    const product =
      this.product(name);

    await expect(
      product
    ).toBeVisible();

    await product.click();

    await this.page.waitForTimeout(
      500
    );
  }


  // ============================================================
  // HOME LOAN INPUTS
  // ============================================================

  async setLoan(
    amount: string,
    rate: string,
    years: string
  ): Promise<void> {

    const fields: Array<
      [Locator, string]
    > = [
      [this.amount, amount],
      [this.interest, rate],
      [this.tenure, years],
    ];


    for (
      const [locator, value]
      of fields
    ) {

      await locator.fill(
        value
      );

      await locator.press(
        "Tab"
      );

      await this.page.waitForTimeout(
        400
      );
    }


    await expect(
      this.emi
    ).not.toHaveText("");
  }


  // ============================================================
  // DISPLAYED EMI
  // ============================================================

  async displayedEmi(): Promise<number> {

    const text =
      await this.emi.textContent();

    if (!text) {

      throw new Error(
        "Displayed EMI value was empty."
      );
    }


    const value =
      Number(
        text.replace(
          /[^0-9.]/g,
          ""
        )
      );


    if (
      Number.isNaN(value)
    ) {

      throw new Error(
        `Unable to parse EMI value: ${text}`
      );
    }


    return value;
  }


  // ============================================================
  // PIE CHART VALUES
  // ============================================================

  async pieValues(): Promise<{
    principal: number;
    interest: number;
  }> {

    await expect(
      this.pie
    ).toBeVisible();


    const labels =
      await this.pie
        .locator(
          ".highcharts-data-label text"
        )
        .allTextContents();


    const values =
      labels
        .map(
          (label) =>
            Number(
              label.replace(
                /[^0-9.]/g,
                ""
              )
            )
        )
        .filter(
          (value) =>
            Number.isFinite(value)
        );


    if (
      values.length < 2
    ) {

      throw new Error(
        `Expected at least two pie-chart values, found ${values.length}.`
      );
    }


    return {
      principal: values[0],
      interest: values[1],
    };
  }


  // ============================================================
  // NORMALIZE DISPLAYED NUMBER
  // ============================================================

  private normalizeNumber(
    value: string
  ): number {

    /*
     * Handles Indian formatting such as:
     *
     * 10,00,000
     * 1,00,000
     * 12
     * 2.25
     */

    return Number(
      value
        .replace(/,/g, "")
        .trim()
    );
  }


  // ============================================================
  // READ SLIDER VALUE
  // ============================================================

  private async readSliderValue(
    input: Locator
  ): Promise<number> {

    return this.normalizeNumber(
      await input.inputValue()
    );
  }


  // ============================================================
  // SET SLIDER USING KEYBOARD
  // ============================================================

  private async setSliderUsingKeyboard(
    slider: Locator,
    input: Locator,
    target: number
  ): Promise<void> {

    await expect(
      slider
    ).toBeVisible();


    const handle =
      slider.locator(
        ".ui-slider-handle"
      );


    await expect(
      handle
    ).toBeVisible();


    /*
     * jQuery UI slider handles support keyboard
     * navigation.
     *
     * Home moves to minimum.
     */
    await handle.focus();

    await handle.press(
      "Home"
    );

    await this.page.waitForTimeout(
      200
    );


    const minimum =
      await this.readSliderValue(
        input
      );


    /*
     * Determine the actual slider step
     * from the application itself instead of
     * assuming a value.
     */
    await handle.press(
      "ArrowRight"
    );

    await this.page.waitForTimeout(
      200
    );


    const next =
      await this.readSliderValue(
        input
      );


    const step =
      next - minimum;


    if (
      step <= 0 ||
      !Number.isFinite(step)
    ) {

      throw new Error(
        `Unable to determine slider step. ` +
        `Minimum=${minimum}, Next=${next}`
      );
    }


    console.log(
      `Slider: min=${minimum}, step=${step}`
    );


    /*
     * Return to minimum before applying
     * the calculated number of steps.
     */
    await handle.press(
      "Home"
    );

    await this.page.waitForTimeout(
      200
    );


    const requiredSteps =
      Math.round(
        (target - minimum) /
        step
      );


    if (
      requiredSteps < 0
    ) {

      throw new Error(
        `Target ${target} is below slider minimum ${minimum}.`
      );
    }


    /*
     * Prevent an accidental infinite/huge loop
     * if the page changes unexpectedly.
     */
    if (
      requiredSteps > 10_000
    ) {

      throw new Error(
        `Unexpected slider step calculation: ${requiredSteps} steps.`
      );
    }


    for (
      let i = 0;
      i < requiredSteps;
      i++
    ) {

      await handle.press(
        "ArrowRight"
      );
    }


    await this.page.waitForTimeout(
      500
    );


    const actual =
      await this.readSliderValue(
        input
      );


    console.log(
      `Requested slider value: ${target}`
    );

    console.log(
      `Actual slider value: ${actual}`
    );


    /*
     * Slider values should land exactly on the
     * requested value. A tiny floating-point
     * tolerance is allowed for decimal rates.
     */
    expect(
      actual
    ).toBeCloseTo(
      target,
      6
    );
  }


  // ============================================================
  // PERSONAL LOAN SLIDERS
  // ============================================================

  async setPersonalLoanUsingSliders(
    amount: number,
    rate: number,
    years: number
  ): Promise<void> {

    /*
     * All three controls are genuine UI sliders.
     *
     * We discover each slider's actual step
     * dynamically rather than hardcoding it.
     */


    // ----------------------------------------------------------
    // Amount
    // ----------------------------------------------------------

    await this.setSliderUsingKeyboard(
      this.personalAmountSlider,
      this.amount,
      amount
    );


    // ----------------------------------------------------------
    // Interest Rate
    // ----------------------------------------------------------

    await this.setSliderUsingKeyboard(
      this.personalInterestSlider,
      this.interest,
      rate
    );


    // ----------------------------------------------------------
    // Tenure
    // ----------------------------------------------------------

    await this.setSliderUsingKeyboard(
      this.personalTenureSlider,
      this.tenure,
      years
    );


    // ----------------------------------------------------------
    // Final verification
    // ----------------------------------------------------------

    const actualAmount =
      await this.readSliderValue(
        this.amount
      );

    expect(
      actualAmount
    ).toBe(
      amount
    );


    const actualRate =
      await this.readSliderValue(
        this.interest
      );

    expect(
      actualRate
    ).toBeCloseTo(
      rate,
      6
    );


    const actualTenure =
      await this.readSliderValue(
        this.tenure
      );

    expect(
      actualTenure
    ).toBeCloseTo(
      years,
      6
    );


    /*
     * Confirm that the calculator reacted to
     * the slider interactions.
     */
    await expect(
      this.emi
    ).not.toHaveText("");
  }


  // ============================================================
  // FUTURE PAYMENT SCHEDULE MONTH
  // ============================================================

  async selectScheduleMonth(): Promise<void> {

    const input =
      this.page.getByLabel(
        /schedule showing EMI payments starting from/i
      );


    await expect(
      input
    ).toBeVisible();


    await input.scrollIntoViewIfNeeded();


    /*
     * Choose the next calendar month dynamically.
     *
     * This avoids permanently hardcoding
     * a particular month.
     */
    const futureDate =
      new Date();


    futureDate.setMonth(
      futureDate.getMonth() + 1
    );


    const month =
      futureDate.toLocaleString(
        "en-US",
        {
          month: "short",
          year: "numeric",
        }
      );


    await input.fill(
      month,
      {
        force: true,
      }
    );


    await input.press(
      "Tab"
    );


    await this.page.waitForTimeout(
      700
    );
  }


  // ============================================================
  // BAR CHART COUNT
  // ============================================================

  async barCount(): Promise<number> {

    const chart =
      this.page.locator(
        "#emibarchart"
      );


    await expect(
      chart
    ).toBeVisible();


    /*
     * Wait for at least one Highcharts point.
     */
    await expect(
      this.bars.first()
    ).toBeVisible();


    return this.bars.count();
  }


  // ============================================================
  // BAR TOOLTIP
  // ============================================================

  async hoverFirstBarAndTooltip(): Promise<string> {

    const count =
      await this.barCount();


    if (
      count < 1
    ) {

      throw new Error(
        "No bars were found in the EMI bar chart."
      );
    }


    const firstBar =
      this.bars.first();


    await firstBar.scrollIntoViewIfNeeded();


    await firstBar.hover();


    const tooltip =
      this.page.locator(
        ".highcharts-tooltip"
      );


    await expect(
      tooltip
    ).toBeVisible();


    const text =
      (
        await tooltip.textContent()
      )?.trim() ?? "";


    if (!text) {

      throw new Error(
        "The payment bar tooltip was empty."
      );
    }


    return text;
  }
}