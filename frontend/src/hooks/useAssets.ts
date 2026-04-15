import { useState, useCallback } from 'react';
import { assetsApi } from '../services/api';
import { AssetWithCalculations, CreateAssetDTO, UpdateAssetDTO, PortfolioSummary } from '../types';

interface UseAssetsReturn {
  assets: AssetWithCalculations[];
  summary: PortfolioSummary | null;
  loading: boolean;
  refreshing: boolean;
  error: string | null;
  refreshError: string | null;
  fetchAssets: () => Promise<void>;
  refreshQuotes: () => Promise<void>;
  createAsset: (data: CreateAssetDTO) => Promise<AssetWithCalculations>;
  updateAsset: (id: string, data: UpdateAssetDTO) => Promise<AssetWithCalculations>;
  deleteAsset: (id: string) => Promise<void>;
  clearError: () => void;
}

export const useAssets = (): UseAssetsReturn => {
  const [assets, setAssets] = useState<AssetWithCalculations[]>([]);
  const [summary, setSummary] = useState<PortfolioSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [refreshError, setRefreshError] = useState<string | null>(null);

  const calculateSummary = useCallback((assetsList: AssetWithCalculations[]): PortfolioSummary => {
    let totalInvested = 0;
    let totalCurrent = 0;
    let totalDividends = 0;

    const categoryMap = new Map<string, typeof assetsList>();

    for (const asset of assetsList) {
      totalInvested += asset.investedBalance;
      totalCurrent += asset.currentBalance;
      totalDividends += asset.dividends;

      const key = asset.category;
      if (!categoryMap.has(key)) {
        categoryMap.set(key, []);
      }
      categoryMap.get(key)!.push(asset);
    }

    const categories = Array.from(categoryMap.entries()).map(([category, catAssets]) => {
      const catInvested = catAssets.reduce((sum, a) => sum + a.investedBalance, 0);
      const catCurrent = catAssets.reduce((sum, a) => sum + a.currentBalance, 0);
      const catDividends = catAssets.reduce((sum, a) => sum + a.dividends, 0);
      const catGainLoss = catCurrent - catInvested;
      const catReturn = catCurrent + catDividends - catInvested;
      const catReturnPct = catInvested > 0 ? (catReturn / catInvested) * 100 : 0;

      return {
        category: category as PortfolioSummary['categories'][0]['category'],
        totalInvested: catInvested,
        totalCurrent: catCurrent,
        totalDividends: catDividends,
        totalGainLoss: catGainLoss,
        totalReturn: catReturn,
        returnPercentage: catReturnPct,
        assetCount: catAssets.length,
      };
    });

    const totalGainLoss = totalCurrent - totalInvested;
    const totalReturn = totalCurrent + totalDividends - totalInvested;
    const returnPercentage = totalInvested > 0 ? (totalReturn / totalInvested) * 100 : 0;

    return {
      totalInvested,
      totalCurrent,
      totalDividends,
      totalGainLoss,
      totalReturn,
      returnPercentage,
      categories,
    };
  }, []);

  const sortAssetsByCurrentBalance = useCallback((assetsList: AssetWithCalculations[]): AssetWithCalculations[] => {
    return [...assetsList].sort((a, b) => {
      if (a.category !== b.category) {
        const categoryOrder = ['stocks', 'fiis', 'fixed_income', 'crypto'];
        return categoryOrder.indexOf(a.category) - categoryOrder.indexOf(b.category);
      }
      return b.currentBalance - a.currentBalance;
    });
  }, []);

  const fetchAssets = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await assetsApi.getAll();
      const sorted = sortAssetsByCurrentBalance(data);
      setAssets(sorted);
      setSummary(calculateSummary(sorted));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao buscar ativos');
    } finally {
      setLoading(false);
    }
  }, [calculateSummary, sortAssetsByCurrentBalance]);

  const refreshQuotes = useCallback(async () => {
    try {
      setRefreshing(true);
      setRefreshError(null);
      const { assets: updatedAssets, errors } = await assetsApi.refreshQuotes();
      const sorted = sortAssetsByCurrentBalance(updatedAssets);
      setAssets(sorted);
      setSummary(calculateSummary(sorted));
      if (Object.keys(errors).length > 0) {
        const errorList = Object.entries(errors)
          .map(([ticker, msg]) => `${ticker}: ${msg}`)
          .join(', ');
        setRefreshError(`Algumas cotações não foram atualizadas: ${errorList}`);
      }
    } catch (err) {
      setRefreshError(err instanceof Error ? err.message : 'Erro ao atualizar cotações');
    } finally {
      setRefreshing(false);
    }
  }, [calculateSummary, sortAssetsByCurrentBalance]);

  const createAsset = useCallback(async (data: CreateAssetDTO): Promise<AssetWithCalculations> => {
    const asset = await assetsApi.create(data);
    setAssets((prev) => {
      const updated = [...prev, asset];
      setSummary(calculateSummary(updated));
      return updated;
    });
    return asset;
  }, [calculateSummary]);

  const updateAsset = useCallback(async (id: string, data: UpdateAssetDTO): Promise<AssetWithCalculations> => {
    const asset = await assetsApi.update(id, data);
    setAssets((prev) => {
      const updated = prev.map((a) => (a.id === id ? asset : a));
      setSummary(calculateSummary(updated));
      return updated;
    });
    return asset;
  }, [calculateSummary]);

  const deleteAsset = useCallback(async (id: string): Promise<void> => {
    await assetsApi.delete(id);
    setAssets((prev) => {
      const updated = prev.filter((a) => a.id !== id);
      setSummary(calculateSummary(updated));
      return updated;
    });
  }, [calculateSummary]);

  const clearError = useCallback(() => {
    setError(null);
    setRefreshError(null);
  }, []);

  return {
    assets,
    summary,
    loading,
    refreshing,
    error,
    refreshError,
    fetchAssets,
    refreshQuotes,
    createAsset,
    updateAsset,
    deleteAsset,
    clearError,
  };
};
