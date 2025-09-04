import { api, APIError } from "encore.dev/api";
import { mutualFundDB } from "./db";
import type { MutualFund } from "./types";

interface GetMutualFundParams {
  id: number;
}

// Retrieves a single mutual fund by ID.
export const get = api<GetMutualFundParams, MutualFund>(
  { expose: true, method: "GET", path: "/mutualfunds/:id" },
  async ({ id }) => {
    const row = await mutualFundDB.queryRow<MutualFund>`
      SELECT id, ticker, link 
      FROM mutual_funds 
      WHERE id = ${id}
    `;

    if (!row) {
      throw APIError.notFound("mutual fund not found");
    }

    return row;
  }
);
