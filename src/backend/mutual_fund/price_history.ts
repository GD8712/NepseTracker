import { api, APIError } from "encore.dev/api";
import { mutualFundDB } from "./db";
import type { PriceHistory } from "./types";

interface GetPriceHistoryParams {
  id: number;
}

interface GetPriceHistoryResponse {
  priceHistory: PriceHistory[];
}

// Retrieves the last 100 days of price history for a mutual fund.
export const getPriceHistory = api<GetPriceHistoryParams, GetPriceHistoryResponse>(
  { expose: true, method: "GET", path: "/mutualfunds/:id/prices" },
  async ({ id }) => {
    // First check if the mutual fund exists
    const mutualFund = await mutualFundDB.queryRow`
      SELECT id FROM mutual_funds WHERE id = ${id}
    `;

    if (!mutualFund) {
      throw APIError.notFound("mutual fund not found");
    }

    const rows = await mutualFundDB.queryAll<{
      date: string;
      price: number;
    }>`
      SELECT date, price
      FROM prices
      WHERE mutual_fund_id = ${id}
      ORDER BY date DESC
      LIMIT 100
    `;

    const priceHistory = rows.map(row => ({
      date: row.date,
      price: row.price,
    }));

    return { priceHistory };
  }
);
