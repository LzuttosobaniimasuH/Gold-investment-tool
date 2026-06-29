export interface GoldPrice {
  price: number;
  change: number;
  changePercent: number;
  high: number;
  low: number;
  open: number;
  close: number;
  timestamp: number;
}

export interface KLineData {
  time: string;
  open: number;
  close: number;
  high: number;
  low: number;
  volume: number;
}

export interface User {
  id: string;
  username: string;
  email: string;
  phone: string;
  avatar: string;
  createdAt: string;
}

export interface Holding {
  grams: number;
  avgCost: number;
  totalCost: number;
  currentValue: number;
  profit: number;
  profitPercent: number;
}

export interface Transaction {
  id: string;
  type: 'buy' | 'sell';
  amount: number;
  grams: number;
  pricePerGram: number;
  transactionTime: string;
  status: 'completed' | 'pending' | 'cancelled';
}

export type AlertType = 'price_above' | 'price_below' | 'buy_signal' | 'sell_signal';

export interface Alert {
  id: string;
  type: AlertType;
  targetPrice: number;
  isActive: boolean;
  createdAt: string;
  triggeredAt?: string;
}

export interface Post {
  id: string;
  userId: string;
  username: string;
  userAvatar: string;
  content: string;
  images: string[];
  tags: string[];
  likeCount: number;
  commentCount: number;
  isLiked: boolean;
  createdAt: string;
}

export interface Comment {
  id: string;
  postId: string;
  userId: string;
  username: string;
  userAvatar: string;
  content: string;
  createdAt: string;
}

export interface TrendPrediction {
  shortTerm: {
    direction: 'up' | 'down' | 'neutral';
    confidence: number;
    targetPrice: number;
  };
  midTerm: {
    direction: 'up' | 'down' | 'neutral';
    confidence: number;
    targetPrice: number;
  };
  longTerm: {
    direction: 'up' | 'down' | 'neutral';
    confidence: number;
    targetPrice: number;
  };
  overallScore: number;
  signals: {
    name: string;
    value: string;
    type: 'bullish' | 'bearish' | 'neutral';
  }[];
}

export interface NewsItem {
  id: string;
  title: string;
  summary: string;
  source: string;
  time: string;
  impact: 'positive' | 'negative' | 'neutral';
  url?: string;
}
