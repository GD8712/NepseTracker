import { api } from "encore.dev/api";
import { mutualFundDB } from "./db";
import type { MutualFundWithLatestPrice } from "./types";

interface ListMutualFundsResponse {
  mutualFunds: MutualFundWithLatestPrice[];
}

// Retrieves all mutual funds with their latest prices.
export const list = api<void, ListMutualFundsResponse>(
  { expose: true, method: "GET", path: "/mutualfunds" },
  async () => {
    const rows = await mutualFundDB.queryAll<{
      id: number;
      ticker: string;
      link: string;
      latest_price: number | null;
      latest_date: string | null;
    }>`
      SELECT 
        mf.id,
        mf.ticker,
        mf.link,
        p.price as latest_price,
        p.date as latest_date
      FROM mutual_funds mf
      LEFT JOIN (
        SELECT DISTINCT ON (mutual_fund_id) 
          mutual_fund_id, 
          price, 
          date
        FROM prices 
        ORDER BY mutual_fund_id, date DESC
      ) p ON mf.id = p.mutual_fund_id
      ORDER BY mf.ticker
    `;

    const mutualFunds = rows.map(row => ({
      id: row.id,
      ticker: row.ticker,
      link: row.link,
      latestPrice: row.latest_price,
      latestDate: row.latest_date,
    }));

    return { mutualFunds };
  }
);
