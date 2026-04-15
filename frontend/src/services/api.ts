import axios from 'axios';
import {
  AssetWithCalculations,
  CreateAssetDTO,
  UpdateAssetDTO,
  PortfolioSummary,
} from '../types';

const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

export const assetsApi = {
  getAll: async (): Promise<AssetWithCalculations[]> => {
    const response = await api.get<{ assets: AssetWithCalculations[] }>('/assets');
    return response.data.assets;
  },

  getById: async (id: string): Promise<AssetWithCalculations> => {
    const response = await api.get<{ asset: AssetWithCalculations }>(`/assets/${id}`);
    return response.data.asset;
  },

  create: async (data: CreateAssetDTO): Promise<AssetWithCalculations> => {
    const response = await api.post<{ asset: AssetWithCalculations }>('/assets', data);
    return response.data.asset;
  },

  update: async (id: string, data: UpdateAssetDTO): Promise<AssetWithCalculations> => {
    const response = await api.put<{ asset: AssetWithCalculations }>(`/assets/${id}`, data);
    return response.data.asset;
  },

  delete: async (id: string): Promise<void> => {
    await api.delete(`/assets/${id}`);
  },

  refreshQuotes: async (): Promise<{ assets: AssetWithCalculations[]; errors: Record<string, string> }> => {
    const response = await api.post<{ assets: AssetWithCalculations[]; errors: Record<string, string> }>('/quotes/refresh');
    return response.data;
  },

  getSummary: async (): Promise<PortfolioSummary> => {
    const response = await api.get<{ summary: PortfolioSummary }>('/assets/summary');
    return response.data.summary;
  },
};

export const healthCheck = async (): Promise<boolean> => {
  try {
    const response = await api.get('/health');
    return response.data.status === 'ok';
  } catch {
    return false;
  }
};
