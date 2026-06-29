import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { GoldPrice, KLineData, TrendPrediction, NewsItem } from '@/types';
import {
  fetchRealTimeGoldPrice,
  fetchKLineData,
  fetchGoldNews,
  type ApiResponse,
} from '@/services/goldApi';
import { generateTrendPrediction, simulatePriceMovement } from '@/data/goldPrices';

interface GoldState {
  currentPrice: GoldPrice;
  klineData: KLineData[];
  trendPrediction: TrendPrediction;
  news: NewsItem[];
  priceHistory: number[];
  dataSource: 'api' | 'fallback';
  error: string | null;
  isLoading: boolean;
  lastUpdated: number;
  updatePrice: () => void;
  initData: () => Promise<void>;
  refreshData: () => Promise<void>;
  clearError: () => void;
}

const DEFAULT_PRICE: GoldPrice = {
  price: 725.50,
  change: 0,
  changePercent: 0,
  high: 728.00,
  low: 723.00,
  open: 725.00,
  close: 725.50,
  timestamp: Date.now(),
};

const handleApiResponse = <T>(
  res: ApiResponse<T>,
  set: (fn: (state: GoldState) => Partial<GoldState>) => void
): T | null => {
  if (res.error) {
    set((state) => ({ error: res.error, dataSource: res.source }));
  } else {
    set((state) => ({ error: null, dataSource: res.source }));
  }
  return res.data;
};

export const useGoldStore = create<GoldState>()(
  persist(
    (set, get) => ({
      currentPrice: DEFAULT_PRICE,
      klineData: [],
      trendPrediction: generateTrendPrediction(),
      news: [],
      priceHistory: [],
      dataSource: 'fallback',
      error: null,
      isLoading: false,
      lastUpdated: 0,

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
          lastUpdated: Date.now(),
        });
      },

      initData: async () => {
        set({ isLoading: true });
        try {
          const [priceRes, klineRes, newsRes] = await Promise.all([
            fetchRealTimeGoldPrice(),
            fetchKLineData(90),
            fetchGoldNews(),
          ]);

          const price = handleApiResponse(priceRes, set);
          const kline = handleApiResponse(klineRes, set);
          const news = handleApiResponse(newsRes, set);

          set({
            currentPrice: price ?? get().currentPrice,
            klineData: kline ?? get().klineData,
            news: news ?? get().news,
            trendPrediction: generateTrendPrediction(),
            isLoading: false,
            lastUpdated: Date.now(),
          });
        } catch (e) {
          set({
            error: '数据初始化失败，请检查网络连接',
            isLoading: false,
          });
        }
      },

      refreshData: async () => {
        set({ isLoading: true });
        try {
          const [priceRes, newsRes] = await Promise.all([
            fetchRealTimeGoldPrice(),
            fetchGoldNews(),
          ]);

          const price = handleApiResponse(priceRes, set);
          const news = handleApiResponse(newsRes, set);

          set((state) => ({
            currentPrice: price ?? state.currentPrice,
            news: news ?? state.news,
            isLoading: false,
            lastUpdated: Date.now(),
          }));
        } catch (e) {
          set({ isLoading: false });
        }
      },

      clearError: () => set({ error: null }),
    }),
    {
      name: 'gold-storage',
      partialize: (state) => ({
        klineData: state.klineData,
        priceHistory: state.priceHistory,
      }),
    }
  )
);