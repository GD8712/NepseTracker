import { api, APIError } from "encore.dev/api";
import { mutualFundDB } from "./db";
import type { Price } from "./types";

interface AddPriceRequest {
  mutualFundId: number;
  date: string; // Format: YYYY-MM-DD
  price: number;
}

// Adds a new price entry for a mutual fund.
export const addPrice = api<AddPriceRequest, Price>(
  { expose: true, method: "POST", path: "/mutualfunds/prices" },
  async ({ mutualFundId, date, price }) => {
    // First check if the mutual fund exists
    const mutualFund = await mutualFundDB.queryRow`
      SELECT id FROM mutual_funds WHERE id = ${mutualFundId}
    `;

    if (!mutualFund) {
      throw APIError.notFound("mutual fund not found");
    }

    try {
      const row = await mutualFundDB.queryRow<Price>`
        INSERT INTO prices (mutual_fund_id, date, price)
        VALUES (${mutualFundId}, ${date}, ${price})
        RETURNING id, mutual_fund_id as "mutualFundId", date, price
      `;
      
      return row!;
    } catch (error: any) {
      if (error.code === '23505') { // PostgreSQL unique violation
        throw APIError.alreadyExists("price for this date already exists");
      }
      throw error;
    }
  }
);
