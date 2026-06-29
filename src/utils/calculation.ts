import { KLineData } from '@/types';

export const calculateMA = (data: KLineData[], period: number): number[] => {
  const result: number[] = [];
  for (let i = 0; i < data.length; i++) {
    if (i < period - 1) {
      result.push(0);
    } else {
      let sum = 0;
      for (let j = 0; j < period; j++) {
        sum += data[i - j].close;
      }
      result.push(parseFloat((sum / period).toFixed(2)));
    }
  }
  return result;
};

export const calculateRSI = (data: KLineData[], period: number = 14): number[] => {
  const result: number[] = [];
  let gains = 0;
  let losses = 0;

  for (let i = 1; i <= period; i++) {
    const change = data[i].close - data[i - 1].close;
    if (change >= 0) {
      gains += change;
    } else {
      losses -= change;
    }
  }

  let avgGain = gains / period;
  let avgLoss = losses / period;
  result.push(avgLoss === 0 ? 100 : 100 - 100 / (1 + avgGain / avgLoss));

  for (let i = period + 1; i < data.length; i++) {
    const change = data[i].close - data[i - 1].close;
    const gain = change > 0 ? change : 0;
    const loss = change < 0 ? -change : 0;

    avgGain = (avgGain * (period - 1) + gain) / period;
    avgLoss = (avgLoss * (period - 1) + loss) / period;

    result.push(avgLoss === 0 ? 100 : 100 - 100 / (1 + avgGain / avgLoss));
  }

  return result.map(v => parseFloat(v.toFixed(2)));
};

export const calculateMACD = (
  data: KLineData[],
  fastPeriod: number = 12,
  slowPeriod: number = 26,
  signalPeriod: number = 9
): { macd: number[]; signal: number[]; histogram: number[] } => {
  const closes = data.map(d => d.close);
  const emaFast = calculateEMA(closes, fastPeriod);
  const emaSlow = calculateEMA(closes, slowPeriod);

  const macd = emaFast.map((v, i) => parseFloat((v - emaSlow[i]).toFixed(2)));
  const signal = calculateEMA(macd, signalPeriod);
  const histogram = macd.map((v, i) => parseFloat((v - signal[i]).toFixed(2)));

  return { macd, signal, histogram };
};

const calculateEMA = (data: number[], period: number): number[] => {
  const result: number[] = [];
  const multiplier = 2 / (period + 1);
  let ema = data[0];
  result.push(ema);

  for (let i = 1; i < data.length; i++) {
    ema = (data[i] - ema) * multiplier + ema;
    result.push(parseFloat(ema.toFixed(2)));
  }

  return result;
};

export const calculateBollingerBands = (
  data: KLineData[],
  period: number = 20,
  multiplier: number = 2
): { upper: number[]; middle: number[]; lower: number[] } => {
  const middle = calculateMA(data, period);
  const upper: number[] = [];
  const lower: number[] = [];

  for (let i = 0; i < data.length; i++) {
    if (i < period - 1) {
      upper.push(0);
      lower.push(0);
    } else {
      let sum = 0;
      for (let j = 0; j < period; j++) {
        sum += Math.pow(data[i - j].close - middle[i], 2);
      }
      const stdDev = Math.sqrt(sum / period);
      upper.push(parseFloat((middle[i] + multiplier * stdDev).toFixed(2)));
      lower.push(parseFloat((middle[i] - multiplier * stdDev).toFixed(2)));
    }
  }

  return { upper, middle, lower };
};

export const calculateSupportResistance = (data: KLineData[]): { support: number; resistance: number } => {
  const recentData = data.slice(-30);
  const highs = recentData.map(d => d.high);
  const lows = recentData.map(d => d.low);

  const resistance = Math.max(...highs);
  const support = Math.min(...lows);

  return { support, resistance };
};
