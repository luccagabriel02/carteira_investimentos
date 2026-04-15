import axios from 'axios';
import { Quote } from '../types/index.js';

const COINGECKO_API = 'https://api.coingecko.com/api/v3';
const YAHOO_BASE = 'https://query1.finance.yahoo.com/v8/finance';
const BRAPI_BASE = 'https://brapi.dev/api';

const cryptoIdMap: Record<string, string> = {
  BTC: 'bitcoin',
  ETH: 'ethereum',
  SOL: 'solana',
  ADA: 'cardano',
  DOT: 'polkadot',
  LINK: 'chainlink',
  AVAX: 'avalanche-2',
  MATIC: 'matic-network',
  XRP: 'ripple',
  UNI: 'uniswap',
  ATOM: 'cosmos',
  LTC: 'litecoin',
  BNB: 'binancecoin',
};

const priceCache: Map<string, { price: number; timestamp: number }> = new Map();
const CACHE_TTL = 5 * 60 * 1000;

export const getCryptoPrice = async (ticker: string): Promise<Quote | null> => {
  const cacheKey = `crypto_${ticker}`;
  const cached = priceCache.get(cacheKey);
  
  if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
    return {
      ticker,
      price: cached.price,
      source: 'cache',
      timestamp: new Date(cached.timestamp).toISOString(),
    };
  }

  const coinId = cryptoIdMap[ticker.toUpperCase()];
  if (!coinId) {
    return null;
  }

  try {
    const response = await axios.get(`${COINGECKO_API}/simple/price`, {
      params: {
        ids: coinId,
        vs_currencies: 'brl',
      },
      timeout: 10000,
    });

    const price = response.data[coinId]?.brl;
    if (price) {
      priceCache.set(cacheKey, { price, timestamp: Date.now() });
      return {
        ticker,
        price,
        source: 'coingecko',
        timestamp: new Date().toISOString(),
      };
    }
  } catch (error) {
    console.error(`CoinGecko error for ${ticker}:`, error);
  }

  return null;
};

export const getBrapiPrice = async (ticker: string): Promise<Quote | null> => {
  try {
    const symbol = `${ticker}.SA`;
    const response = await axios.get(`${BRAPI_BASE}/quote/${symbol}`, {
      timeout: 10000,
    });

    const data = response.data?.results?.[0];
    if (data?.regularMarketPrice) {
      return {
        ticker,
        price: data.regularMarketPrice,
        source: 'brapi',
        timestamp: new Date().toISOString(),
      };
    }
  } catch (error) {
    console.error(`Brapi error for ${ticker}:`, error);
  }

  return null;
};

export const getYahooPrice = async (ticker: string): Promise<Quote | null> => {
  try {
    const symbol = `${ticker}.SA`;
    const response = await axios.get(`${YAHOO_BASE}/chart/${symbol}`, {
      params: {
        interval: '1d',
        range: '1d',
      },
      timeout: 10000,
      headers: {
        'User-Agent': 'Mozilla/5.0',
      },
    });

    const meta = response.data?.chart?.result?.[0]?.meta;
    if (meta?.regularMarketPrice) {
      return {
        ticker,
        price: meta.regularMarketPrice,
        source: 'yahoo',
        timestamp: new Date().toISOString(),
      };
    }
  } catch (error) {
    console.error(`Yahoo error for ${ticker}:`, error);
  }

  return null;
};

export const getStockPrice = async (ticker: string): Promise<Quote | null> => {
  const yahooQuote = await getYahooPrice(ticker);
  if (yahooQuote) {
    return yahooQuote;
  }

  const brapiQuote = await getBrapiPrice(ticker);
  if (brapiQuote) {
    return brapiQuote;
  }

  return null;
};

export const getQuote = async (ticker: string, category: string): Promise<Quote | null> => {
  if (category === 'crypto') {
    return getCryptoPrice(ticker);
  }
  return getStockPrice(ticker);
};

export const getMultipleQuotes = async (
  tickers: { ticker: string; category: string }[]
): Promise<{ quotes: Record<string, Quote>; errors: Record<string, string> }> => {
  const quotes: Record<string, Quote> = {};
  const errors: Record<string, string> = {};

  const results = await Promise.allSettled(
    tickers.map(async ({ ticker, category }) => {
      const quote = await getQuote(ticker, category);
      return { ticker, quote };
    })
  );

  for (let i = 0; i < results.length; i++) {
    const result = results[i];
    const ticker = tickers[i].ticker;

    if (result.status === 'fulfilled' && result.value.quote) {
      quotes[ticker] = result.value.quote;
    } else if (result.status === 'rejected') {
      errors[ticker] = 'Falha ao buscar cotação';
    } else {
      errors[ticker] = 'Cotação não disponível';
    }
  }

  return { quotes, errors };
};
