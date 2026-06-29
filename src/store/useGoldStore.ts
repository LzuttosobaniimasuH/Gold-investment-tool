import { create } from 'zustand';
import { GoldPrice, KLineData, TrendPrediction, NewsItem } from '@/types';
import {
  generateCurrentPrice,
  generateKLineData,
  generateTrendPrediction,
  generateNews,
  simulatePriceMovement,
} from '@/data/goldPrices';

interface GoldState {
  currentPrice: GoldPrice;
  klineData: KLineData[];
  trendPrediction: TrendPrediction;
  news: NewsItem[];
  priceHistory: number[];
  updatePrice: () => void;
  initData: () => void;
}

export const useGoldStore = create<GoldState>((set, get) => ({
  currentPrice: generateCurrentPrice(),
  klineData: generateKLineData(90),
  trendPrediction: generateTrendPrediction(),
  news: generateNews(),
  priceHistory: [],

  updatePrice: () => {
    const { currentPrice, priceHistory } = get();
    const newPrice = simulatePriceMovement(currentPrice.price);
    const change = newPrice - currentPrice.open;
    const changePercent = (change / currentPrice.open) * 100;

    const newHistory = [...priceHistory, newPrice].slice(-60);

    set({
      currentPrice: {
        ...currentPrice,
        price: newPrice,
        change: parseFloat(change.toFixed(2)),
        changePercent: parseFloat(changePercent.toFixed(2)),
        high: Math.max(currentPrice.high, newPrice),
        low: Math.min(currentPrice.low, newPrice),
        timestamp: Date.now(),
      },
      priceHistory: newHistory,
    });
  },

  initData: () => {
    const klineData = generateKLineData(90);
    const currentPrice = generateCurrentPrice();
    set({
      klineData,
      currentPrice,
      trendPrediction: generateTrendPrediction(),
      news: generateNews(),
    });
  },
}));
