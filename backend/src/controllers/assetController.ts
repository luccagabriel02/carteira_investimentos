import { Request, Response } from 'express';
import * as assetService from '../services/assetService.js';
import { CreateAssetDTO, UpdateAssetDTO } from '../types/index.js';

export const getAssets = async (_req: Request, res: Response) => {
  try {
    const assets = await assetService.getAllAssets();
    res.json({ assets });
  } catch (error) {
    res.status(500).json({ error: error instanceof Error ? error.message : 'Erro interno' });
  }
};

export const getAsset = async (req: Request, res: Response) => {
  try {
    const asset = await assetService.getAssetById(req.params.id);
    if (!asset) {
      return res.status(404).json({ error: 'Ativo não encontrado' });
    }
    res.json({ asset });
  } catch (error) {
    res.status(500).json({ error: error instanceof Error ? error.message : 'Erro interno' });
  }
};

export const createAsset = async (req: Request, res: Response) => {
  try {
    const dto: CreateAssetDTO = req.body;

    if (!dto.ticker || typeof dto.ticker !== 'string' || dto.ticker.length > 20) {
      return res.status(400).json({ error: 'Ticker inválido' });
    }
    if (!dto.name || typeof dto.name !== 'string' || dto.name.length > 100) {
      return res.status(400).json({ error: 'Nome inválido' });
    }
    if (typeof dto.quantity !== 'number' || dto.quantity <= 0) {
      return res.status(400).json({ error: 'Quantidade deve ser maior que 0' });
    }
    if (typeof dto.averagePrice !== 'number' || dto.averagePrice < 0) {
      return res.status(400).json({ error: 'Preço médio inválido' });
    }
    if (!['stocks', 'fiis', 'fixed_income', 'crypto'].includes(dto.category)) {
      return res.status(400).json({ error: 'Categoria inválida' });
    }

    const asset = await assetService.createAsset(dto);
    res.status(201).json({ asset });
  } catch (error) {
    res.status(500).json({ error: error instanceof Error ? error.message : 'Erro interno' });
  }
};

export const updateAsset = async (req: Request, res: Response) => {
  try {
    const dto: UpdateAssetDTO = req.body;

    if (dto.ticker !== undefined && (typeof dto.ticker !== 'string' || dto.ticker.length > 20)) {
      return res.status(400).json({ error: 'Ticker inválido' });
    }
    if (dto.name !== undefined && (typeof dto.name !== 'string' || dto.name.length > 100)) {
      return res.status(400).json({ error: 'Nome inválido' });
    }
    if (dto.quantity !== undefined && (typeof dto.quantity !== 'number' || dto.quantity <= 0)) {
      return res.status(400).json({ error: 'Quantidade deve ser maior que 0' });
    }
    if (dto.averagePrice !== undefined && (typeof dto.averagePrice !== 'number' || dto.averagePrice < 0)) {
      return res.status(400).json({ error: 'Preço médio inválido' });
    }
    if (dto.category !== undefined && !['stocks', 'fiis', 'fixed_income', 'crypto'].includes(dto.category)) {
      return res.status(400).json({ error: 'Categoria inválida' });
    }

    const asset = await assetService.updateAsset(req.params.id, dto);
    res.json({ asset });
  } catch (error) {
    res.status(500).json({ error: error instanceof Error ? error.message : 'Erro interno' });
  }
};

export const deleteAsset = async (req: Request, res: Response) => {
  try {
    await assetService.deleteAsset(req.params.id);
    res.status(204).send();
  } catch (error) {
    res.status(500).json({ error: error instanceof Error ? error.message : 'Erro interno' });
  }
};

export const refreshQuotes = async (_req: Request, res: Response) => {
  try {
    const { assets, errors } = await assetService.refreshQuotes();
    res.json({ assets, errors });
  } catch (error) {
    res.status(500).json({ error: error instanceof Error ? error.message : 'Erro interno' });
  }
};

export const getSummary = async (_req: Request, res: Response) => {
  try {
    const summary = await assetService.getPortfolioSummary();
    res.json({ summary });
  } catch (error) {
    res.status(500).json({ error: error instanceof Error ? error.message : 'Erro interno' });
  }
};
