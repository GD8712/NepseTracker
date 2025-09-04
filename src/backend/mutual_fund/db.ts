import { SQLDatabase } from "encore.dev/storage/sqldb";

export const mutualFundDB = new SQLDatabase("mutualfund", {
  migrations: "./migrations",
});
