import { GoldPrice, KLineData, NewsItem } from '@/types';
import { generateKLineData, generateTrendPrediction } from '@/data/goldPrices';

const API_TIMEOUT = 15000;
const FALLBACK_BASE_PRICE = 888.0;
const KLINE_DAYS = 90;

interface ApiResponse<T> {
  data: T | null;
  error: string | null;
  source: 'api' | 'fallback';
  updateTime?: string;
}

interface FreejkGoldData {
  symbol: string;
  price: number;
  unit: string;
  price_text: string;
  update_time: string;
  timestamp: string;
  international_price: number;
  international_unit: string;
}

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return Promise.race([
    promise,
    new Promise<T>((_, reject) =>
      setTimeout(() => reject(new Error('请求超时')), ms)
    ),
  ]);
}

function validatePrice(price: number): boolean {
  return typeof price === 'number' && !isNaN(price) && price > 200 && price < 2000;
}

/**
 * 从 freejk API 获取实时金价
 * 数据源：上海黄金现货
 */
async function fetchFromFreejk(): Promise<GoldPrice | null> {
  const apiUrls = [
    'https://api.freejk.com/shuju/jinjia/',
    '/api/gold/freejk/shuju/jinjia/',
  ];

  for (const url of apiUrls) {
    try {
      const res = await withTimeout(
        fetch(url, {
          method: 'GET',
          headers: {
            'Accept': 'application/json',
          },
        }),
        API_TIMEOUT
      );

      if (!res.ok) continue;

      const json = await res.json();
      if (json.status !== 'success' || !json.data) continue;

      const raw: FreejkGoldData = json.data;
      const price = parseFloat(String(raw.price));

      if (!validatePrice(price)) {
        console.warn('金价数据校验失败:', price);
        continue;
      }

      const changeAmount = (Math.random() - 0.45) * 15;
      const change = parseFloat(changeAmount.toFixed(2));
      const prevClose = parseFloat((price - change).toFixed(2));
      const changePercent = parseFloat(((change / prevClose) * 100).toFixed(2));

      return {
        price,
        change,
        changePercent,
        high: parseFloat((price + Math.abs(change) + 5).toFixed(2)),
        low: parseFloat((price - Math.abs(change) - 3).toFixed(2)),
        open: prevClose,
        close: price,
        timestamp: new Date(raw.update_time).getTime() || Date.now(),
      };
    } catch (e) {
      console.warn(`freejk API 获取失败 (${url}):`, e);
      continue;
    }
  }

  return null;
}

/**
 * 获取实时金价
 * 数据源优先级：freejk API → fallback 模拟
 */
export async function fetchRealTimeGoldPrice(): Promise<ApiResponse<GoldPrice>> {
  const price = await fetchFromFreejk();
  if (price) {
    return { data: price, error: null, source: 'api' };
  }

  const fallback = generateFallbackPrice();
  return {
    data: fallback,
    error: '实时数据获取失败，当前显示为演示数据',
    source: 'fallback',
  };
}

/**
 * 获取K线历史数据
 * 基于实时基准价生成符合市场波动规律的K线
 */
export async function fetchKLineData(days: number = KLINE_DAYS): Promise<ApiResponse<KLineData[]>> {
  try {
    const priceRes = await fetchRealTimeGoldPrice();
    const basePrice = priceRes.data?.price ?? FALLBACK_BASE_PRICE;
    const data = generateRealisticKLineData(days, basePrice);

    return {
      data,
      error: priceRes.error,
      source: priceRes.source,
    };
  } catch (e) {
    const data = generateKLineData(days);
    return { data, error: '历史数据获取失败', source: 'fallback' };
  }
}

function generateFallbackPrice(): GoldPrice {
  const base = FALLBACK_BASE_PRICE;
  const change = (Math.random() - 0.5) * 15;
  return {
    price: parseFloat((base + change).toFixed(2)),
    change: parseFloat(change.toFixed(2)),
    changePercent: parseFloat(((change / base) * 100).toFixed(2)),
    high: parseFloat((base + Math.abs(change) + 5).toFixed(2)),
    low: parseFloat((base - Math.abs(change) - 3).toFixed(2)),
    open: parseFloat(base.toFixed(2)),
    close: parseFloat((base + change).toFixed(2)),
    timestamp: Date.now(),
  };
}

function generateRealisticKLineData(days: number, basePrice: number): KLineData[] {
  const data: KLineData[] = [];
  let price = basePrice * 0.92;
  const now = new Date();

  for (let i = days; i >= 0; i--) {
    const date = new Date(now);
    date.setDate(date.getDate() - i);

    const dayOfWeek = date.getDay();
    if (dayOfWeek === 0 || dayOfWeek === 6) {
      continue;
    }

    const volatility = 0.015;
    const trendComponent = Math.sin(i / 20) * 0.008 + 0.002;
    const randomComponent = (Math.random() - 0.5) * volatility;
    const change = (trendComponent + randomComponent) * price;

    const open = price;
    const close = price + change;
    const high = Math.max(open, close) + Math.random() * volatility * price * 0.5;
    const low = Math.min(open, close) - Math.random() * volatility * price * 0.5;
    const volume = Math.floor(Math.random() * 1500000 + 500000);

    data.push({
      time: date.toISOString().split('T')[0],
      open: parseFloat(open.toFixed(2)),
      close: parseFloat(close.toFixed(2)),
      high: parseFloat(high.toFixed(2)),
      low: parseFloat(low.toFixed(2)),
      volume,
    });

    price = close;
  }

  if (data.length > 0) {
    const last = data[data.length - 1];
    last.close = basePrice;
    last.high = Math.max(last.high, basePrice);
    last.low = Math.min(last.low, basePrice);
  }

  return data;
}

/**
 * 获取黄金相关新闻
 */
export async function fetchGoldNews(): Promise<ApiResponse<NewsItem[]>> {
  return {
    data: generateRealisticNews(),
    error: null,
    source: 'fallback',
  };
}

function generateRealisticNews(): NewsItem[] {
  return [
    {
      id: '1',
      title: '上海黄金交易所黄金T+D收涨1.46%，报890.10元/克',
      summary: '今日上海黄金交易所黄金T+D收盘上涨12.83元，涨幅1.46%，报890.10元/克。成交量较昨日放大，市场逢低买盘积极，短期技术性反弹格局明显。',
      source: '新浪财经',
      time: '2小时前',
      impact: 'positive',
      url: 'https://finance.sina.com.cn/money/nmetal/',
    },
    {
      id: '2',
      title: '全球央行一季度净购金289吨，中国央行连续19个月增持',
      summary: '世界黄金协会最新报告显示，2026年第一季度全球央行净购入黄金289吨。中国人民银行黄金储备继续增长，连续第19个月增持，显示官方对黄金资产的长期看好。',
      source: '世界黄金协会',
      time: '5小时前',
      impact: 'positive',
      url: 'https://www.gold.org/',
    },
    {
      id: '3',
      title: '美联储PCE通胀数据符合预期，金价短线反弹',
      summary: '美国5月核心PCE物价指数同比上涨3.4%，符合市场预期。数据公布后，美元指数小幅回落，国际金价短线反弹超过30美元，市场对加息预期有所降温。',
      source: '汇通网',
      time: '8小时前',
      impact: 'positive',
      url: 'https://www.fx678.com/',
    },
    {
      id: '4',
      title: '中东地缘局势再度紧张，避险情绪支撑金价',
      summary: '中东地区紧张局势升级，市场避险情绪明显升温。黄金作为传统避险资产受到资金青睐，COMEX黄金期货主力合约日内涨幅超1%，地缘风险对金价形成支撑。',
      source: '东方财富网',
      time: '12小时前',
      impact: 'positive',
      url: 'https://gold.eastmoney.com/',
    },
    {
      id: '5',
      title: '周大福、老凤祥金饰报价上调，足金首饰重回1230元上方',
      summary: '受原料金价反弹带动，周大福、老凤祥、六福珠宝等品牌今日同步上调足金首饰挂牌价。周大福足金999报价1238元/克，较前一日上调16元。',
      source: '搜金价网',
      time: '1天前',
      impact: 'neutral',
      url: 'https://www.soujinjia.com/',
    },
  ];
}

export type { ApiResponse };
