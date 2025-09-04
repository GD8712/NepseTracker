import { api } from "encore.dev/api";
import { mutualfund } from "~encore/clients";

interface ScrapeAllResponse {
  results: Array<{
    mutualFundId: number;
    ticker: string;
    success: boolean;
    price?: number;
    error?: string;
  }>;
}

// Scrapes price data for all mutual funds.
export const scrapeAll = api<void, ScrapeAllResponse>(
  { expose: true, method: "POST", path: "/scrape/all" },
  async () => {
    // Get all mutual funds
    const { mutualFunds } = await mutualfund.list();
    
    const results = [];
    
    for (const fund of mutualFunds) {
      try {
        const result = await scrapePrice({ mutualFundId: fund.id });
        results.push({
          mutualFundId: fund.id,
          ticker: fund.ticker,
          success: result.success,
          price: result.price
        });
      } catch (error: any) {
        results.push({
          mutualFundId: fund.id,
          ticker: fund.ticker,
          success: false,
          error: error.message
        });
      }
    }
    
    return { results };
  }
);
