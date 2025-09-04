CREATE TABLE mutual_funds (
  id BIGSERIAL PRIMARY KEY,
  ticker TEXT NOT NULL UNIQUE,
  fundname  TEXT NOT NULL,
  link TEXT NOT NULL
);

CREATE TABLE prices (
  id BIGSERIAL PRIMARY KEY,
  mutual_fund_id BIGINT NOT NULL REFERENCES mutual_funds(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  price DOUBLE PRECISION NOT NULL,
  UNIQUE(mutual_fund_id, date)
);

CREATE INDEX idx_prices_mutual_fund_date ON prices(mutual_fund_id, date DESC);
