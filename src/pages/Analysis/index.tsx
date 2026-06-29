import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  TrendingUp,
  TrendingDown,
  BarChart3,
  Target,
  Info,
  ChevronDown,
  ChevronUp,
  Activity,
  Layers,
} from 'lucide-react';
import { useGoldStore } from '@/store/useGoldStore';
import { formatPrice, formatPercent } from '@/utils/format';
import { calculateSupportResistance, calculateRSI, calculateMACD, calculateBollingerBands } from '@/utils/calculation';
import GoldPriceChart from '@/components/chart/GoldPriceChart';

const Analysis: React.FC = () => {
  const { currentPrice, klineData, trendPrediction } = useGoldStore();
  const [activePeriod, setActivePeriod] = useState<'day' | 'week' | 'month'>('day');
  const [showIndicators, setShowIndicators] = useState(true);

  const isUp = currentPrice.change >= 0;
  const { support, resistance } = calculateSupportResistance(klineData);
  const rsi = calculateRSI(klineData);
  const macd = calculateMACD(klineData);
  const bollinger = calculateBollingerBands(klineData);

  const currentRSI = rsi[rsi.length - 1] || 50;
  const currentMACD = macd.macd[macd.macd.length - 1] || 0;
  const currentUpper = bollinger.upper[bollinger.upper.length - 1] || 0;
  const currentLower = bollinger.lower[bollinger.lower.length - 1] || 0;

  const periods = [
    { key: 'day', label: '日线' },
    { key: 'week', label: '周线' },
    { key: 'month', label: '月线' },
  ];

  const getRSIStatus = (val: number) => {
    if (val > 70) return { text: '超买', color: 'text-red-400', bg: 'bg-red-500/10' };
    if (val < 30) return { text: '超卖', color: 'text-emerald-400', bg: 'bg-emerald-500/10' };
    return { text: '中性', color: 'text-gold-400', bg: 'bg-gold-500/10' };
  };

  const rsiStatus = getRSIStatus(currentRSI);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl lg:text-3xl font-display font-bold text-white">
            价格分析
          </h1>
          <p className="text-gray-400 mt-1">技术指标与趋势深度分析</p>
        </div>

        <div className="flex items-center gap-2 p-1 glass-card rounded-xl">
          {periods.map((period) => (
            <button
              key={period.key}
              onClick={() => setActivePeriod(period.key as 'day' | 'week' | 'month')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                activePeriod === period.key
                  ? 'bg-gold-500/20 text-gold-400'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              {period.label}
            </button>
          ))}
        </div>
      </div>

      <div className="glass-card rounded-2xl p-4 lg:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
          <div className="flex items-center gap-4">
            <div>
              <span className="text-3xl font-bold text-white number-animate">
                ¥{formatPrice(currentPrice.price)}
              </span>
              <span
                className={`ml-3 inline-flex items-center gap-1 px-2 py-1 rounded-md text-sm font-medium ${
                  isUp ? 'bg-up text-up' : 'bg-down text-down'
                }`}
              >
                {isUp ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
                {formatPercent(currentPrice.changePercent)}
              </span>
            </div>
          </div>

          <button
            onClick={() => setShowIndicators(!showIndicators)}
            className="flex items-center gap-2 px-4 py-2 rounded-lg border border-white/10 text-gray-400 hover:text-white hover:bg-white/5 transition-colors"
          >
            <Layers className="w-4 h-4" />
            <span className="text-sm">技术指标</span>
            {showIndicators ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        </div>

        <GoldPriceChart data={klineData} height={400} />
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="glass-card rounded-xl p-4"
        >
          <div className="flex items-center gap-2 mb-2">
            <Target className="w-4 h-4 text-gold-400" />
            <span className="text-sm text-gray-400">阻力位</span>
          </div>
          <p className="text-xl font-bold text-red-400">¥{formatPrice(resistance)}</p>
          <p className="text-xs text-gray-500 mt-1">近30日高点</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="glass-card rounded-xl p-4"
        >
          <div className="flex items-center gap-2 mb-2">
            <Target className="w-4 h-4 text-emerald-400" />
            <span className="text-sm text-gray-400">支撑位</span>
          </div>
          <p className="text-xl font-bold text-emerald-400">¥{formatPrice(support)}</p>
          <p className="text-xs text-gray-500 mt-1">近30日低点</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="glass-card rounded-xl p-4"
        >
          <div className="flex items-center gap-2 mb-2">
            <Activity className="w-4 h-4 text-purple-400" />
            <span className="text-sm text-gray-400">RSI (14)</span>
          </div>
          <p className={`text-xl font-bold ${rsiStatus.color}`}>{currentRSI.toFixed(1)}</p>
          <p className={`text-xs mt-1 ${rsiStatus.color}`}>{rsiStatus.text}</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
          className="glass-card rounded-xl p-4"
        >
          <div className="flex items-center gap-2 mb-2">
            <BarChart3 className="w-4 h-4 text-blue-400" />
            <span className="text-sm text-gray-400">MACD</span>
          </div>
          <p className={`text-xl font-bold ${currentMACD >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
            {currentMACD >= 0 ? '+' : ''}{currentMACD.toFixed(2)}
          </p>
          <p className="text-xs text-gray-500 mt-1">
            {currentMACD >= 0 ? '多头信号' : '空头信号'}
          </p>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="glass-card rounded-2xl p-6"
        >
          <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-gold-400" />
            趋势预测
          </h2>

          <div className="space-y-4">
            {[
              { label: '短期 (1周)', data: trendPrediction.shortTerm, icon: '⚡' },
              { label: '中期 (1月)', data: trendPrediction.midTerm, icon: '📈' },
              { label: '长期 (3月)', data: trendPrediction.longTerm, icon: '🚀' },
            ].map((item, index) => (
              <div key={item.label} className="p-4 rounded-xl bg-white/[0.02] border border-white/5">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <span className="text-xl">{item.icon}</span>
                    <span className="font-medium text-white">{item.label}</span>
                  </div>
                  <span
                    className={`px-3 py-1 rounded-full text-sm font-medium ${
                      item.data.direction === 'up'
                        ? 'bg-emerald-500/10 text-emerald-400'
                        : item.data.direction === 'down'
                        ? 'bg-red-500/10 text-red-400'
                        : 'bg-gray-500/10 text-gray-400'
                    }`}
                  >
                    {item.data.direction === 'up' ? '看涨' : item.data.direction === 'down' ? '看跌' : '震荡'}
                  </span>
                </div>

                <div className="flex items-center justify-between mb-2">
                  <span className="text-gray-400 text-sm">目标价位</span>
                  <span className="text-lg font-bold text-gold-gradient">
                    ¥{formatPrice(item.data.targetPrice)}
                  </span>
                </div>

                <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      item.data.direction === 'up'
                        ? 'bg-gradient-to-r from-emerald-500 to-emerald-400'
                        : item.data.direction === 'down'
                        ? 'bg-gradient-to-r from-red-500 to-red-400'
                        : 'bg-gradient-to-r from-gray-500 to-gray-400'
                    }`}
                    style={{ width: `${item.data.confidence}%` }}
                  />
                </div>
                <div className="flex justify-between mt-1 text-xs text-gray-500">
                  <span>置信度</span>
                  <span>{item.data.confidence}%</span>
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35 }}
          className="glass-card rounded-2xl p-6"
        >
          <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <Info className="w-5 h-5 text-blue-400" />
            技术指标详解
          </h2>

          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-white/[0.02] border border-white/5">
              <div className="flex items-center justify-between mb-2">
                <span className="font-medium text-white">布林带</span>
                <span className="text-xs text-gray-400">参数: 20, 2</span>
              </div>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-gray-400">上轨:</span>
                  <span className="text-red-400 ml-2">¥{formatPrice(currentUpper)}</span>
                </div>
                <div>
                  <span className="text-gray-400">下轨:</span>
                  <span className="text-emerald-400 ml-2">¥{formatPrice(currentLower)}</span>
                </div>
              </div>
              <p className="text-xs text-gray-500 mt-2">
                价格在布林带{currentPrice.price > currentUpper ? '上方' : currentPrice.price < currentLower ? '下方' : '中轨附近'}运行
              </p>
            </div>

            <div className="p-4 rounded-xl bg-white/[0.02] border border-white/5">
              <div className="flex items-center justify-between mb-2">
                <span className="font-medium text-white">移动均线</span>
                <span className="text-xs text-gray-400">MA5/MA10/MA20</span>
              </div>
              <div className="space-y-2 text-sm">
                {[
                  { name: 'MA5', value: klineData.slice(-5).reduce((a, b) => a + b.close, 0) / 5, color: 'text-gold-400' },
                  { name: 'MA10', value: klineData.slice(-10).reduce((a, b) => a + b.close, 0) / 10, color: 'text-blue-400' },
                  { name: 'MA20', value: klineData.slice(-20).reduce((a, b) => a + b.close, 0) / 20, color: 'text-purple-400' },
                ].map((ma) => (
                  <div key={ma.name} className="flex items-center justify-between">
                    <span className={`${ma.color} font-medium`}>{ma.name}</span>
                    <span className="text-white">¥{formatPrice(ma.value)}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="p-4 rounded-xl bg-gold-500/5 border border-gold-500/20">
              <div className="flex items-center gap-2 mb-2">
                <Info className="w-4 h-4 text-gold-400" />
                <span className="font-medium text-gold-400">综合建议</span>
              </div>
              <p className="text-sm text-gray-300">
                {trendPrediction.overallScore >= 70
                  ? '当前市场趋势偏多，可考虑逢低买入，设置合理止损位。'
                  : trendPrediction.overallScore >= 40
                  ? '市场处于震荡区间，建议高抛低吸，控制仓位。'
                  : '当前市场偏弱，建议观望为主，等待明确信号。'}
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
};

export default Analysis;
