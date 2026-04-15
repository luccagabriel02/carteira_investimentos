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

export interface AssetWithCalculations extends Asset {
  investedBalance: number;
  currentBalance: number;
  gainLoss: number;
  totalReturn: number;
  returnPercentage: number;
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

export interface ApiResponse<T> {
  data?: T;
  error?: string;
}

export const CATEGORY_LABELS: Record<AssetCategory, string> = {
  stocks: 'Ações',
  fiis: 'FIIs',
  fixed_income: 'Renda Fixa',
  crypto: 'Cripto',
};

export const CATEGORY_COLORS: Record<AssetCategory, string> = {
  stocks: '#0969DA',
  fiis: '#BF8700',
  fixed_income: '#BC4C00',
  crypto: '#8250DF',
};
