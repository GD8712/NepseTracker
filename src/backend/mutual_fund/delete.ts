import { api, APIError } from "encore.dev/api";
import { mutualFundDB } from "./db";

interface DeleteMutualFundParams {
  id: number;
}

// Deletes a mutual fund and all its price history.
export const deleteMutualFund = api<DeleteMutualFundParams, void>(
  { expose: true, method: "DELETE", path: "/mutualfunds/:id" },
  async ({ id }) => {
    const result = await mutualFundDB.queryRow`
      DELETE FROM mutual_funds 
      WHERE id = ${id}
      RETURNING id
    `;

    if (!result) {
      throw APIError.notFound("mutual fund not found");
    }
  }
);
