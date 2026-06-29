import { KLineData, GoldPrice, TrendPrediction, NewsItem } from '@/types';

const BASE_PRICE = 888.00;

export const generateKLineData = (days: number = 90): KLineData[] => {
  const data: KLineData[] = [];
  let price = BASE_PRICE;
  const now = new Date();

  for (let i = days; i >= 0; i--) {
    const date = new Date(now);
    date.setDate(date.getDate() - i);

    const volatility = 0.015;
    const trend = Math.sin(i / 20) * 0.005;
    const change = (Math.random() - 0.5) * volatility * price + trend * price;

    const open = price;
    const close = price + change;
    const high = Math.max(open, close) + Math.random() * volatility * price * 0.5;
    const low = Math.min(open, close) - Math.random() * volatility * price * 0.5;
    const volume = Math.floor(Math.random() * 1000000 + 500000);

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

  return data;
};

export const generateCurrentPrice = (): GoldPrice => {
  const klineData = generateKLineData(30);
  const lastData = klineData[klineData.length - 1];
  const prevData = klineData[klineData.length - 2];

  const change = lastData.close - prevData.close;
  const changePercent = (change / prevData.close) * 100;

  const highs = klineData.slice(-1).map(d => d.high);
  const lows = klineData.slice(-1).map(d => d.low);

  return {
    price: lastData.close,
    change: parseFloat(change.toFixed(2)),
    changePercent: parseFloat(changePercent.toFixed(2)),
    high: Math.max(...highs),
    low: Math.min(...lows),
    open: lastData.open,
    close: lastData.close,
    timestamp: Date.now(),
  };
};

export const generateTrendPrediction = (): TrendPrediction => {
  const overallScore = Math.floor(Math.random() * 40) + 45;

  return {
    shortTerm: {
      direction: Math.random() > 0.5 ? 'up' : 'down',
      confidence: Math.floor(Math.random() * 30) + 50,
      targetPrice: parseFloat((BASE_PRICE * (1 + (Math.random() - 0.5) * 0.05)).toFixed(2)),
    },
    midTerm: {
      direction: Math.random() > 0.45 ? 'up' : 'down',
      confidence: Math.floor(Math.random() * 25) + 55,
      targetPrice: parseFloat((BASE_PRICE * (1 + (Math.random() - 0.5) * 0.08)).toFixed(2)),
    },
    longTerm: {
      direction: 'up',
      confidence: Math.floor(Math.random() * 20) + 65,
      targetPrice: parseFloat((BASE_PRICE * (1 + Math.random() * 0.15)).toFixed(2)),
    },
    overallScore,
    signals: [
      { name: 'RSI指标', value: '56.2', type: overallScore > 50 ? 'bullish' : 'bearish' },
      { name: 'MACD', value: '金叉形成', type: 'bullish' },
      { name: '移动均线', value: '5日均线上穿', type: 'bullish' },
      { name: '布林带', value: '中轨上方运行', type: 'neutral' },
      { name: '成交量', value: '温和放大', type: 'bullish' },
    ],
  };
};

export const generateNews = (): NewsItem[] => {
  return [
    {
      id: '1',
      title: '美联储暗示可能降息，黄金价格受提振',
      summary: '美联储主席鲍威尔在最新讲话中暗示可能在年内降息，市场预期增强，黄金作为避险资产受到资金追捧。',
      source: '财经时报',
      time: '2小时前',
      impact: 'positive',
    },
    {
      id: '2',
      title: '全球央行持续增持黄金储备',
      summary: '据世界黄金协会数据显示，全球央行已连续15个月净购入黄金，新兴市场央行购金势头强劲。',
      source: '黄金周刊',
      time: '5小时前',
      impact: 'positive',
    },
    {
      id: '3',
      title: '美元指数走强施压金价',
      summary: '受美国经济数据好于预期影响，美元指数持续走强，短期内对黄金价格形成一定压制。',
      source: '外汇日报',
      time: '8小时前',
      impact: 'negative',
    },
    {
      id: '4',
      title: '地缘政治紧张局势升级',
      summary: '中东局势再度紧张，市场避险情绪升温，黄金避险需求增加。',
      source: '环球时报',
      time: '12小时前',
      impact: 'positive',
    },
    {
      id: '5',
      title: '印度婚季来临实物金需求回升',
      summary: '随着印度传统婚季的到来，实物黄金需求开始回升，对金价形成一定支撑。',
      source: '珠宝行业报',
      time: '1天前',
      impact: 'neutral',
    },
  ];
};

export const simulatePriceMovement = (currentPrice: number): number => {
  const volatility = 0.001;
  const change = (Math.random() - 0.5) * 2 * volatility * currentPrice;
  return parseFloat((currentPrice + change).toFixed(2));
};
