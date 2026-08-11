@api
Feature: Streamhub catalog API
  As an API consumer
  I want predictable catalog responses and clear validation errors

  Scenario: Filter, sort and paginate movies
    When I request movies with genre "Drama", sorted by "rating" in "desc" order, page 1 and limit 2
    Then the API response status is 200
    And the movie response contains 1 item with pagination page 1 and limit 2
    And every returned movie has genre "Drama"

  Scenario: Search movies by title
    When I search movies for "signal"
    Then the API response status is 200
    And the first movie title is "The Last Signal"

  Scenario: Get a movie by id
    When I request movie 4
    Then the API response status is 200
    And the movie response has id 4 and title "Northern Lights"

  Scenario: List supported genres
    When I request the supported genres
    Then the API response status is 200
    And the genre response contains "Drama"

  Scenario Outline: Reject invalid collection parameters
    When I request movies with raw query "<query>"
    Then the API response status is 400
    And the error response contains "<message>"

    Examples:
      | query             | message                       |
      | page=0            | page must be at least 1       |
      | limit=51          | limit must be at most 50      |
      | sort=runtime      | sort must be title, year, or rating |
      | genre=Western     | unsupported genre: Western    |
      | search=           | search must be a non-empty string |

  Scenario: Reject a missing movie
    When I request movie 999
    Then the API response status is 404
    And the error response contains "movie not found"
