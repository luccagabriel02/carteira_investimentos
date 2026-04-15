import { supabase, isSupabaseConfigured } from '../db/supabase.js';
import {
  Asset,
  CreateAssetDTO,
  UpdateAssetDTO,
  AssetWithCalculations,
  PortfolioSummary,
  CategorySummary,
  AssetCategory,
} from '../types/index.js';
import { getMultipleQuotes } from './quoteService.js';

const CATEGORIES: AssetCategory[] = ['stocks', 'fiis', 'fixed_income', 'crypto'];

export const calculateAssetMetrics = (asset: Asset): AssetWithCalculations => {
  const investedBalance = asset.quantity * asset.averagePrice;
  const currentBalance = asset.currentPrice ? asset.quantity * asset.currentPrice : investedBalance;
  const gainLoss = currentBalance - investedBalance;
  const totalReturn = currentBalance + asset.dividends - investedBalance;
  const returnPercentage =
    investedBalance > 0 ? ((currentBalance + asset.dividends - investedBalance) / investedBalance) * 100 : 0;

  return {
    ...asset,
    investedBalance,
    currentBalance,
    gainLoss,
    totalReturn,
    returnPercentage,
  };
};

export const calculatePortfolioSummary = (assets: AssetWithCalculations[]): PortfolioSummary => {
  let totalInvested = 0;
  let totalCurrent = 0;
  let totalDividends = 0;
  let totalGainLoss = 0;
  let totalReturn = 0;

  const categories: CategorySummary[] = CATEGORIES.map((category) => ({
    category,
    totalInvested: 0,
    totalCurrent: 0,
    totalDividends: 0,
    totalGainLoss: 0,
    totalReturn: 0,
    returnPercentage: 0,
    assetCount: 0,
  }));

  for (const asset of assets) {
    totalInvested += asset.investedBalance;
    totalCurrent += asset.currentBalance;
    totalDividends += asset.dividends;
    totalGainLoss += asset.gainLoss;
    totalReturn += asset.totalReturn;

    const catSummary = categories.find((c) => c.category === asset.category);
    if (catSummary) {
      catSummary.totalInvested += asset.investedBalance;
      catSummary.totalCurrent += asset.currentBalance;
      catSummary.totalDividends += asset.dividends;
      catSummary.totalGainLoss += asset.gainLoss;
      catSummary.totalReturn += asset.totalReturn;
      catSummary.assetCount += 1;
    }
  }

  totalGainLoss = totalCurrent - totalInvested;
  totalReturn = totalCurrent + totalDividends - totalInvested;

  for (const cat of categories) {
    cat.totalGainLoss = cat.totalCurrent - cat.totalInvested;
    cat.totalReturn = cat.totalCurrent + cat.totalDividends - cat.totalInvested;
    cat.returnPercentage =
      cat.totalInvested > 0 ? ((cat.totalCurrent + cat.totalDividends - cat.totalInvested) / cat.totalInvested) * 100 : 0;
  }

  return {
    totalInvested,
    totalCurrent,
    totalDividends,
    totalGainLoss,
    totalReturn,
    returnPercentage: totalInvested > 0 ? ((totalCurrent + totalDividends - totalInvested) / totalInvested) * 100 : 0,
    categories: categories.filter((c) => c.assetCount > 0),
  };
};

export const getAllAssets = async (): Promise<AssetWithCalculations[]> => {
  if (!isSupabaseConfigured()) {
    return [];
  }

  const { data, error } = await supabase
    .from('assets')
    .select('*')
    .order('category')
    .order('ticker');

  if (error) {
    throw new Error(`Erro ao buscar ativos: ${error.message}`);
  }

  return data.map((asset) =>
    calculateAssetMetrics({
      id: asset.id,
      ticker: asset.ticker,
      name: asset.name,
      quantity: parseFloat(asset.quantity),
      averagePrice: parseFloat(asset.average_price),
      dividends: parseFloat(asset.dividends || 0),
      category: asset.category,
      currentPrice: asset.current_price ? parseFloat(asset.current_price) : null,
      lastUpdated: asset.last_updated,
      createdAt: asset.created_at,
      updatedAt: asset.updated_at,
    })
  );
};

export const getAssetById = async (id: string): Promise<AssetWithCalculations | null> => {
  if (!isSupabaseConfigured()) {
    return null;
  }

  const { data, error } = await supabase.from('assets').select('*').eq('id', id).single();

  if (error) {
    if (error.code === 'PGRST116') return null;
    throw new Error(`Erro ao buscar ativo: ${error.message}`);
  }

  return calculateAssetMetrics({
    id: data.id,
    ticker: data.ticker,
    name: data.name,
    quantity: parseFloat(data.quantity),
    averagePrice: parseFloat(data.average_price),
    dividends: parseFloat(data.dividends || 0),
    category: data.category,
    currentPrice: data.current_price ? parseFloat(data.current_price) : null,
    lastUpdated: data.last_updated,
    createdAt: data.created_at,
    updatedAt: data.updated_at,
  });
};

export const createAsset = async (dto: CreateAssetDTO): Promise<AssetWithCalculations> => {
  if (!isSupabaseConfigured()) {
    throw new Error('Supabase não configurado');
  }

  const { data, error } = await supabase
    .from('assets')
    .insert({
      ticker: dto.ticker.toUpperCase(),
      name: dto.name,
      quantity: dto.quantity,
      average_price: dto.averagePrice,
      dividends: dto.dividends || 0,
      category: dto.category,
    })
    .select()
    .single();

  if (error) {
    throw new Error(`Erro ao criar ativo: ${error.message}`);
  }

  return calculateAssetMetrics({
    id: data.id,
    ticker: data.ticker,
    name: data.name,
    quantity: parseFloat(data.quantity),
    averagePrice: parseFloat(data.average_price),
    dividends: parseFloat(data.dividends || 0),
    category: data.category,
    currentPrice: null,
    lastUpdated: null,
    createdAt: data.created_at,
    updatedAt: data.updated_at,
  });
};

export const updateAsset = async (id: string, dto: UpdateAssetDTO): Promise<AssetWithCalculations> => {
  if (!isSupabaseConfigured()) {
    throw new Error('Supabase não configurado');
  }

  const updates: Record<string, unknown> = {};
  if (dto.ticker !== undefined) updates.ticker = dto.ticker.toUpperCase();
  if (dto.name !== undefined) updates.name = dto.name;
  if (dto.quantity !== undefined) updates.quantity = dto.quantity;
  if (dto.averagePrice !== undefined) updates.average_price = dto.averagePrice;
  if (dto.dividends !== undefined) updates.dividends = dto.dividends;
  if (dto.category !== undefined) updates.category = dto.category;
  updates.updated_at = new Date().toISOString();

  const { data, error } = await supabase
    .from('assets')
    .update(updates)
    .eq('id', id)
    .select()
    .single();

  if (error) {
    throw new Error(`Erro ao atualizar ativo: ${error.message}`);
  }

  return calculateAssetMetrics({
    id: data.id,
    ticker: data.ticker,
    name: data.name,
    quantity: parseFloat(data.quantity),
    averagePrice: parseFloat(data.average_price),
    dividends: parseFloat(data.dividends || 0),
    category: data.category,
    currentPrice: data.current_price ? parseFloat(data.current_price) : null,
    lastUpdated: data.last_updated,
    createdAt: data.created_at,
    updatedAt: data.updated_at,
  });
};

export const deleteAsset = async (id: string): Promise<void> => {
  if (!isSupabaseConfigured()) {
    throw new Error('Supabase não configurado');
  }

  const { error } = await supabase.from('assets').delete().eq('id', id);

  if (error) {
    throw new Error(`Erro ao deletar ativo: ${error.message}`);
  }
};

export const refreshQuotes = async (): Promise<{ assets: AssetWithCalculations[]; errors: Record<string, string> }> => {
  const assets = await getAllAssets();
  const errors: Record<string, string> = {};

  const tickers = assets.map((a) => ({ ticker: a.ticker, category: a.category }));
  const { quotes } = await getMultipleQuotes(tickers);

  if (Object.keys(quotes).length === 0) {
    return { assets, errors: { general: 'Nenhuma cotação disponível' } };
  }

  for (const asset of assets) {
    const quote = quotes[asset.ticker];
    if (quote) {
      await supabase
        .from('assets')
        .update({
          current_price: quote.price,
          last_updated: quote.timestamp,
        })
        .eq('id', asset.id);
    }
  }

  return { assets: await getAllAssets(), errors };
};

export const getPortfolioSummary = async (): Promise<PortfolioSummary> => {
  const assets = await getAllAssets();
  return calculatePortfolioSummary(assets);
};
