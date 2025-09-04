export interface MutualFund {
    id: number;
    fundname: string;
    ticker: string;
    link: string;
  }
  
  export interface Price {
    id: number;
    mutualFundId: number;
    date: string;
    price: number;
  }
  
  export interface MutualFundWithLatestPrice extends MutualFund {
    latestPrice?: number;
    latestDate?: string;
  }
  
  export interface PriceHistory {
    date: string;
    price: number;
  }
  