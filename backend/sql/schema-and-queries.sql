-- PostgreSQL 15+. Sample data makes the query outputs reproducible.
CREATE TABLE transactions (
  id integer PRIMARY KEY,
  sender_account varchar(20) NOT NULL,
  receiver_account varchar(20) NOT NULL,
  amount numeric(12, 2) NOT NULL CHECK (amount > 0),
  occurred_at timestamp NOT NULL
);
INSERT INTO transactions
VALUES (1, 'A', 'B', 1000, '2024-03-01 09:00'),
  (2, 'B', 'A', 1075, '2024-03-01 18:00'),
  (3, 'C', 'D', 500, '2024-03-01 10:00'),
  (4, 'D', 'C', 600, '2024-03-02 12:01');
-- Scenario 1: reciprocal transfers within 24 hours and within +/-10%.
SELECT outgoing.id AS outgoing_id,
  outgoing.sender_account AS account_a,
  outgoing.receiver_account AS account_b,
  outgoing.amount AS sent_amount,
  returned.id AS return_id,
  returned.amount AS returned_amount,
  returned.occurred_at - outgoing.occurred_at AS elapsed
FROM transactions outgoing
  JOIN transactions returned ON returned.sender_account = outgoing.receiver_account
  AND returned.receiver_account = outgoing.sender_account
  AND returned.occurred_at >= outgoing.occurred_at
  AND returned.occurred_at <= outgoing.occurred_at + interval '24 hours'
  AND returned.amount BETWEEN outgoing.amount * 0.9 AND outgoing.amount * 1.1;
CREATE TABLE player_match_runs (
  player_name varchar(100) NOT NULL,
  match_date date NOT NULL,
  runs integer NOT NULL CHECK (runs >= 0),
  PRIMARY KEY (player_name, match_date)
);
INSERT INTO player_match_runs
VALUES ('Virat Kohli', '2024-03-22', 42),
  ('Virat Kohli', '2024-03-29', 77),
  ('Virat Kohli', '2024-04-02', 15),
  ('Virat Kohli', '2024-04-06', 50),
  ('Virat Kohli', '2024-04-10', 60),
  ('Virat Kohli', '2024-04-15', 35),
  ('Ruturaj Gaikwad', '2024-03-22', 12),
  ('Ruturaj Gaikwad', '2024-03-29', 44),
  ('Ruturaj Gaikwad', '2024-04-03', 31),
  ('Ruturaj Gaikwad', '2024-04-08', 55);
-- Scenario 2: gaps-and-islands, using all match numbers to break on sub-30 scores.
WITH numbered AS (
  SELECT *,
    row_number() OVER (
      PARTITION BY player_name
      ORDER BY match_date
    ) AS all_match_no
  FROM player_match_runs
),
qualifying AS (
  SELECT *,
    row_number() OVER (
      PARTITION BY player_name
      ORDER BY match_date
    ) AS qualifying_no
  FROM numbered
  WHERE runs >= 30
),
streaks AS (
  SELECT player_name,
    match_date,
    all_match_no - qualifying_no AS streak_group
  FROM qualifying
),
grouped AS (
  SELECT player_name,
    streak_group,
    min(match_date) AS streak_commenced,
    count(*) AS matches
  FROM streaks
  GROUP BY player_name,
    streak_group
)
SELECT player_name,
  streak_commenced
FROM grouped
WHERE matches >= 3
ORDER BY player_name,
  streak_commenced;