import { create } from 'zustand';
import { GoldPrice, KLineData, TrendPrediction, NewsItem } from '@/types';
import {
  fetchRealTimeGoldPrice,
  fetchKLineData,
  fetchGoldNews,
  type ApiResponse,
} from '@/services/goldApi';
import { generateTrendPrediction } from '@/data/goldPrices';

interface GoldState {
  currentPrice: GoldPrice | null;
  klineData: KLineData[];
  trendPrediction: TrendPrediction | null;
  news: NewsItem[];
  dataSource: 'api' | 'fallback';
  error: string | null;
  isLoading: boolean;
  lastUpdated: number;
  hasData: boolean;
  initData: () => Promise<void>;
  refreshData: () => Promise<void>;
  clearError: () => void;
}

const handleApiResponse = <T>(
  res: ApiResponse<T>,
  set: (fn: (state: GoldState) => Partial<GoldState>) => void
): T | null => {
  if (res.error) {
    set((state) => ({
      error: res.error,
      dataSource: res.source,
      hasData: false,
    }));
  } else {
    set((state) => ({ error: null, dataSource: res.source, hasData: true }));
  }
  return res.data;
};

export const useGoldStore = create<GoldState>()((set, get) => ({
  currentPrice: null,
  klineData: [],
  trendPrediction: null,
  news: [],
  dataSource: 'fallback',
  error: null,
  isLoading: false,
  lastUpdated: 0,
  hasData: false,

  initData: async () => {
    set({ isLoading: true, error: null });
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
        currentPrice: price,
        klineData: kline ?? [],
        trendPrediction: price ? generateTrendPrediction() : null,
        news: news ?? [],
        isLoading: false,
        lastUpdated: Date.now(),
        hasData: !!price,
      });
    } catch (e) {
      set({
        error: '数据初始化失败，请检查网络连接后刷新重试',
        isLoading: false,
        hasData: false,
        currentPrice: null,
      });
    }
  },

  refreshData: async () => {
    const { hasData } = get();
    if (!hasData) return;

    set({ isLoading: true });
    try {
      const priceRes = await fetchRealTimeGoldPrice();
      const price = handleApiResponse(priceRes, set);

      set((state) => ({
        currentPrice: price ?? state.currentPrice,
        isLoading: false,
        lastUpdated: Date.now(),
      }));
    } catch (e) {
      set({
        error: '数据刷新失败',
        isLoading: false,
      });
    }
  },

  clearError: () => set({ error: null }),
}));
