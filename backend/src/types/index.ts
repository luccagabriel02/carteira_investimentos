export type AssetCategory = 'stocks' | 'fiis' | 'fixed_income' | 'crypto';

export interface Asset {
  id: string;
  ticker: string;
  name: string;
  quantity: number;
  averagePrice: number;
  dividends: number;
  category: AssetCategory;
  currentPrice: number | null;
  lastUpdated: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateAssetDTO {
  ticker: string;
  name: string;
  quantity: number;
  averagePrice: number;
  dividends?: number;
  category: AssetCategory;
}

export interface UpdateAssetDTO {
  ticker?: string;
  name?: string;
  quantity?: number;
  averagePrice?: number;
  dividends?: number;
  category?: AssetCategory;
}

export interface Quote {
  ticker: string;
  price: number;
  source: 'yahoo' | 'brapi' | 'coingecko' | 'cache';
  timestamp: string;
}

export interface QuoteResponse {
  quotes: Record<string, Quote>;
  errors: Record<string, string>;
}

export interface AssetWithCalculations extends Asset {
  investedBalance: number;
  currentBalance: number;
  gainLoss: number;
  totalReturn: number;
  returnPercentage: number;
}

export interface CategorySummary {
  category: AssetCategory;
  totalInvested: number;
  totalCurrent: number;
  totalDividends: number;
  totalGainLoss: number;
  totalReturn: number;
  returnPercentage: number;
  assetCount: number;
}

export interface PortfolioSummary {
  totalInvested: number;
  totalCurrent: number;
  totalDividends: number;
  totalGainLoss: number;
  totalReturn: number;
  returnPercentage: number;
  categories: CategorySummary[];
}
