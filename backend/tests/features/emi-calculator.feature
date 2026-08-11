@emi
Feature: EMI Calculator visualisations

  Scenario Outline: Calculate a home-loan EMI and validate the pie chart
    Given I open the EMI Calculator
    When I select the "Home Loan" product
    And I set the loan amount to "<amount>", annual rate to "<rate>", and tenure to "<years>" years
    Then the displayed EMI matches my independently calculated EMI for "<amount>", "<rate>", and "<years>"
    And the EMI pie chart is visible with positive principal and interest values

    Examples:
      | amount  | rate | years |
      | 2500000 | 10   | 10    |
      | 5000000 | 7.5  | 15    |

  Scenario: Validate a personal-loan payment bar
    Given I open the EMI Calculator
    When I select the "Personal Loan" product
    And I set the personal loan sliders to amount "1000000", rate "12", and tenure "5"
    And I choose a future payment schedule month
    Then the EMI bar chart is visible and contains at least 1 bar
    And a payment bar tooltip contains positive numeric values