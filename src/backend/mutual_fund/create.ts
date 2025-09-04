import { api, APIError } from "encore.dev/api";
import { mutualFundDB } from "./db";
import type { MutualFund } from "./types";

interface CreateMutualFundRequest {
  ticker: string;
  link: string;
}

// Creates a new mutual fund.
export const create = api<CreateMutualFundRequest, MutualFund>(
  { expose: true, method: "POST", path: "/mutualfunds" },
  async ({ ticker, link }) => {
    try {
      const row = await mutualFundDB.queryRow<MutualFund>`
        INSERT INTO mutual_funds (ticker, link)
        VALUES (${ticker}, ${link})
        RETURNING id, ticker, link
      `;
      
      return row!;
    } catch (error: any) {
      if (error.code === '23505') { // PostgreSQL unique violation
        throw APIError.alreadyExists("mutual fund with this ticker already exists");
      }
      throw error;
    }
  }
);
