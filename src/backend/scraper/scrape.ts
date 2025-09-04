import { api, APIError } from "encore.dev/api";
import { mutualfund } from "~encore/clients";

interface ScrapeRequest {
  mutualFundId: number;
}

interface ScrapeResponse {
  success: boolean;
  price?: number;
  date?: string;
}

// Scrapes price data for a mutual fund from its link.
export const scrapePrice = api<ScrapeRequest, ScrapeResponse>(
  { expose: true, method: "POST", path: "/scrape/:mutualFundId" },
  async ({ mutualFundId }) => {
    try {
      // Get the mutual fund details
      const mutualFundData = await mutualfund.get({ id: mutualFundId });
      
      // Fetch the webpage
      const response = await fetch(mutualFundData.link);
      if (!response.ok) {
        throw APIError.failedPrecondition("failed to fetch webpage");
      }
      
      const html = await response.text();
      
      // Basic price extraction - this is a simple implementation
      // You may need to customize this based on the actual HTML structure
      const priceMatch = html.match(/(?:price|value|nav|NAV)[^\d]*?([\d,]+\.?\d*)/i);
      
      if (!priceMatch) {
        throw APIError.failedPrecondition("could not extract price from webpage");
      }
      
      const priceStr = priceMatch[1].replace(/,/g, '');
      const price = parseFloat(priceStr);
      
      if (isNaN(price)) {
        throw APIError.failedPrecondition("extracted price is not a valid number");
      }
      
      // Use today's date
      const today = new Date().toISOString().split('T')[0];
      
      try {
        // Try to add the price
        await mutualfund.addPrice({
          mutualFundId,
          date: today,
          price
        });
        
        return {
          success: true,
          price,
          date: today
        };
      } catch (error: any) {
        if (error.code === 'already_exists') {
          return {
            success: false,
            price,
            date: today
          };
        }
        throw error;
      }
    } catch (error) {
      throw APIError.internal("scraping failed", error);
    }
  }
);
