import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  TrendingUp,
  TrendingDown,
  ArrowUpRight,
  ArrowDownRight,
  Wallet,
  Target,
  Bell,
  Newspaper,
  ChevronRight,
  DollarSign,
  Percent,
  BarChart3,
  ExternalLink,
  AlertCircle,
  RefreshCw,
} from 'lucide-react';
import { useGoldStore } from '@/store/useGoldStore';
import { useTradeStore } from '@/store/useTradeStore';
import { useAuthStore } from '@/store/useAuthStore';
import { formatPrice, formatPercent, formatAmount, formatGrams } from '@/utils/format';
import MiniChart from '@/components/chart/MiniChart';
import GaugeChart from '@/components/chart/GaugeChart';
import GuestPrompt from '@/components/GuestPrompt';

const Dashboard = () => {
  const navigate = useNavigate();
  const { currentPrice, trendPrediction, news, error, isLoading, hasData, initData } = useGoldStore();
  const { holding } = useTradeStore();
  const { isAuthenticated } = useAuthStore();
  const [budget, setBudget] = useState(5000);

  // 无数据时的错误状态展示
  if (!hasData && !isLoading) {
    return (
      <motion.div
        initial="hidden"
        animate="visible"
        className="space-y-6"
      >
        <h1 className="text-2xl lg:text-3xl font-display font-bold text-white">
          投资仪表盘
        </h1>

        <div className="glass-card rounded-2xl p-8 flex flex-col items-center justify-center text-center">
          <div className="w-16 h-16 rounded-2xl bg-amber-500/10 flex items-center justify-center mb-4">
            <AlertCircle className="w-8 h-8 text-amber-400" />
          </div>
          <h2 className="text-xl font-semibold text-white mb-2">
            无法获取实时金价
          </h2>
          <p className="text-gray-400 mb-6 max-w-md">
            {error || '数据服务暂时不可用，请检查网络连接后重试'}
          </p>
          <button
            onClick={() => initData()}
            className="btn-gold px-6 py-3 rounded-xl font-medium flex items-center gap-2"
          >
            <RefreshCw className="w-4 h-4" />
            重新加载
          </button>
        </div>
      </motion.div>
    );
  }

  // 加载中状态
  if (isLoading && !hasData) {
    return (
      <motion.div
        initial="hidden"
        animate="visible"
        className="space-y-6"
      >
        <h1 className="text-2xl lg:text-3xl font-display font-bold text-white">
          投资仪表盘
        </h1>

        <div className="glass-card rounded-2xl p-8 flex flex-col items-center justify-center text-center">
          <div className="w-8 h-8 border-2 border-gold-500 border-t-transparent rounded-full animate-spin mb-4" />
          <p className="text-gray-400">正在获取实时金价数据...</p>
        </div>
      </motion.div>
    );
  }

  // 有数据才渲染以下内容
  const price = currentPrice!;
  const isUp = price.change >= 0;
  const suggestedGrams = (budget / price.price).toFixed(4);

  const getTrendColor = (direction: string) => {
    switch (direction) {
      case 'up':
        return 'text-up';
      case 'down':
        return 'text-down';
      default:
        return 'text-gray-400';
    }
  };

  const getTrendIcon = (direction: string) => {
    switch (direction) {
      case 'up':
        return <ArrowUpRight className="w-5 h-5" />;
      case 'down':
        return <ArrowDownRight className="w-5 h-5" />;
      default:
        return <BarChart3 className="w-5 h-5" />;
    }
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 },
  };

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-6"
    >
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl lg:text-3xl font-display font-bold text-white">
            投资仪表盘
          </h1>
          <p className="text-gray-400 mt-1">实时掌握黄金市场动态</p>
        </div>
      </div>

      <motion.div
        variants={itemVariants}
        className="glass-card-gold rounded-2xl p-6 lg:p-8 gold-glow relative overflow-hidden"
      >
        <div className="absolute top-0 right-0 w-64 h-64 bg-gold-gradient-radial opacity-30 -translate-y-1/2 translate-x-1/2" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 text-gray-400 mb-2">
              <DollarSign className="w-5 h-5 text-gold-400" />
              <span>当前金价 (元/克)</span>
            </div>
            <div className="flex items-end gap-4">
              <span className="text-5xl lg:text-6xl font-display font-bold text-gold-gradient number-animate">
                {formatPrice(price.price)}
              </span>
              <div
                className={`flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium ${
                  isUp ? 'bg-up text-up' : 'bg-down text-down'
                }`}
              >
                {isUp ? (
                  <TrendingUp className="w-4 h-4" />
                ) : (
                  <TrendingDown className="w-4 h-4" />
                )}
                <span>{formatPercent(price.changePercent)}</span>
              </div>
            </div>
            <div className="flex items-center gap-6 mt-4 text-sm text-gray-400">
              <div>
                今日最高: <span className="text-up font-medium">¥{formatPrice(price.high)}</span>
              </div>
              <div>
                今日最低: <span className="text-down font-medium">¥{formatPrice(price.low)}</span>
              </div>
            </div>
          </div>

          <div className="flex-shrink-0">
            <MiniChart data={[price.price]} isUp={isUp} height={80} width={200} />
          </div>
        </div>
      </motion.div>

      {!isAuthenticated && (
        <motion.div variants={itemVariants}>
          <GuestPrompt />
        </motion.div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-6">
        <motion.div
          variants={itemVariants}
          className="glass-card rounded-2xl p-6 card-hover cursor-pointer"
          onClick={() => navigate(isAuthenticated ? '/trade' : '/login')}
        >
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 rounded-xl bg-emerald-500/10 flex items-center justify-center">
              <Wallet className="w-6 h-6 text-emerald-400" />
            </div>
            <ChevronRight className="w-5 h-5 text-gray-500" />
          </div>
          <h3 className="text-gray-400 text-sm mb-1">我的持仓</h3>
          <p className="text-2xl font-bold text-white number-animate">
            {isAuthenticated ? formatGrams(holding.grams) : '--'} <span className="text-base font-normal text-gray-400">克</span>
          </p>
          {isAuthenticated && (
            <>
              <p className="text-sm text-gray-400 mt-1">
                市值: <span className="text-white font-medium">¥{formatAmount(holding.currentValue)}</span>
              </p>
              <div className={`text-sm mt-2 font-medium ${holding.profit >= 0 ? 'text-up' : 'text-down'}`}>
                {holding.profit >= 0 ? '+' : ''}¥{formatAmount(holding.profit)} ({formatPercent(holding.profitPercent)})
              </div>
            </>
          )}
        </motion.div>

        <motion.div
          variants={itemVariants}
          className="glass-card rounded-2xl p-6 card-hover cursor-pointer"
          onClick={() => navigate(isAuthenticated ? '/analysis' : '/login')}
        >
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 rounded-xl bg-gold-500/10 flex items-center justify-center">
              <Target className="w-6 h-6 text-gold-400" />
            </div>
            <ChevronRight className="w-5 h-5 text-gray-500" />
          </div>
          <h3 className="text-gray-400 text-sm mb-1">趋势预测评分</h3>
          <div className="flex items-center gap-4">
            <GaugeChart value={trendPrediction!.overallScore} title="" height={100} />
            <div>
              <p className="text-xl font-bold text-gold-gradient">
                {trendPrediction!.overallScore}分
              </p>
              <p className="text-sm text-gray-400">
                {trendPrediction!.overallScore >= 70 ? '看涨信号强' : trendPrediction!.overallScore >= 40 ? '震荡偏多' : '观望为主'}
              </p>
            </div>
          </div>
        </motion.div>

        <motion.div
          variants={itemVariants}
          className="glass-card rounded-2xl p-6 card-hover cursor-pointer"
          onClick={() => navigate(isAuthenticated ? '/alerts' : '/login')}
        >
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 rounded-xl bg-blue-500/10 flex items-center justify-center">
              <Bell className="w-6 h-6 text-blue-400" />
            </div>
            <span className="px-2 py-1 bg-red-500/10 text-red-400 text-xs rounded-full">
              2个活跃
            </span>
          </div>
          <h3 className="text-gray-400 text-sm mb-1">价格提醒</h3>
          <p className="text-2xl font-bold text-white">
            ¥{formatPrice(750)}
            <span className="text-sm font-normal text-gray-400 ml-2">目标价位</span>
          </p>
          <p className="text-sm text-gray-400 mt-2">
            到达目标价时立即通知您
          </p>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <motion.div
          variants={itemVariants}
          className="lg:col-span-2 glass-card rounded-2xl p-6"
        >
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold text-white">趋势预测</h2>
            <button
              onClick={() => navigate('/analysis')}
              className="text-gold-400 text-sm hover:text-gold-300 transition-colors flex items-center gap-1"
            >
              详细分析 <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-3 gap-4">
            {[
              { label: '短期 (1周)', data: trendPrediction!.shortTerm },
              { label: '中期 (1月)', data: trendPrediction!.midTerm },
              { label: '长期 (3月)', data: trendPrediction!.longTerm },
            ].map((item) => (
              <div
                key={item.label}
                className="text-center p-4 rounded-xl bg-white/[0.02] border border-white/5"
              >
                <div className={`flex items-center justify-center gap-1 mb-2 ${getTrendColor(item.data.direction)}`}>
                  {getTrendIcon(item.data.direction)}
                  <span className="font-medium">
                    {item.data.direction === 'up' ? '看涨' : item.data.direction === 'down' ? '看跌' : '震荡'}
                  </span>
                </div>
                <div className="text-2xl font-bold text-white mb-1">
                  ¥{formatPrice(item.data.targetPrice)}
                </div>
                <div className="flex items-center justify-center gap-1 text-sm">
                  <Percent className="w-3 h-3 text-gray-500" />
                  <span className="text-gray-400">置信度 {item.data.confidence}%</span>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 space-y-3">
            <h3 className="text-sm font-medium text-gray-400">技术信号</h3>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-2">
              {trendPrediction!.signals.map((signal, index) => (
                <div
                  key={index}
                  className={`px-3 py-2 rounded-lg text-center text-sm ${
                    signal.type === 'bullish'
                      ? 'bg-emerald-500/10 text-emerald-400'
                      : signal.type === 'bearish'
                      ? 'bg-red-500/10 text-red-400'
                      : 'bg-gray-500/10 text-gray-400'
                  }`}
                >
                  <div className="font-medium">{signal.name}</div>
                  <div className="text-xs mt-1 opacity-80">{signal.value}</div>
                </div>
              ))}
            </div>
          </div>
        </motion.div>

        <motion.div
          variants={itemVariants}
          className="glass-card rounded-2xl p-6"
        >
          <h2 className="text-lg font-semibold text-white mb-4">快速操作</h2>

          {isAuthenticated ? (
            <div className="space-y-4">
              <div>
                <label className="text-sm text-gray-400 block mb-2">投资预算 (元)</label>
                <input
                  type="range"
                  min="1000"
                  max="50000"
                  step="1000"
                  value={budget}
                  onChange={(e) => setBudget(Number(e.target.value))}
                  className="w-full h-2 bg-white/10 rounded-lg appearance-none cursor-pointer accent-gold-500"
                />
                <div className="flex justify-between text-xs text-gray-500 mt-1">
                  <span>¥1,000</span>
                  <span className="text-gold-400 font-medium">¥{formatAmount(budget)}</span>
                  <span>¥50,000</span>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-gold-500/5 border border-gold-500/20">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-gray-400 text-sm">预计可购克数</span>
                  <span className="text-xl font-bold text-gold-gradient">
                    {suggestedGrams} 克
                  </span>
                </div>
                <p className="text-xs text-gray-500">
                  按当前金价 ¥{formatPrice(currentPrice.price)}/克 计算
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => navigate('/trade')}
                  className="btn-gold py-3 rounded-xl font-medium"
                >
                  立即买入
                </button>
                <button
                  onClick={() => navigate('/trade')}
                  className="py-3 rounded-xl font-medium border border-red-500/30 text-red-400 hover:bg-red-500/10 transition-colors"
                >
                  卖出
                </button>
              </div>

              <button
                onClick={() => navigate('/alerts')}
                className="w-full py-3 rounded-xl font-medium border border-white/10 text-gray-300 hover:bg-white/5 transition-colors flex items-center justify-center gap-2"
              >
                <Bell className="w-4 h-4" />
                设置价格提醒
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-gold-500/5 border border-gold-500/20">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-gray-400 text-sm">预计可购克数</span>
                  <span className="text-xl font-bold text-gold-gradient">
                    {suggestedGrams} 克
                  </span>
                </div>
                <p className="text-xs text-gray-500">
                  按当前金价 ¥{formatPrice(currentPrice.price)}/克 计算
                </p>
              </div>
              <button
                onClick={() => navigate('/login')}
                className="w-full btn-gold py-3 rounded-xl font-medium"
              >
                登录后交易
              </button>
              <p className="text-xs text-center text-gray-500">
                登录后可使用买入、卖出、价格提醒等功能
              </p>
            </div>
          )}
        </motion.div>
      </div>

      <motion.div
        variants={itemVariants}
        className="glass-card rounded-2xl p-6"
      >
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-purple-500/10 flex items-center justify-center">
              <Newspaper className="w-5 h-5 text-purple-400" />
            </div>
            <h2 className="text-lg font-semibold text-white">市场资讯</h2>
          </div>
          <a
            href="https://finance.sina.com.cn/money/nmetal/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-gold-400 text-sm hover:text-gold-300 transition-colors flex items-center gap-1"
          >
            查看更多 <ChevronRight className="w-4 h-4" />
          </a>
        </div>

        <div className="space-y-4">
          {news.map((item) => {
            const NewsWrapper = item.url ? 'a' : 'div';
            const wrapperProps = item.url
              ? {
                  href: item.url,
                  target: '_blank',
                  rel: 'noopener noreferrer',
                }
              : {};

            return (
              <NewsWrapper
                key={item.id}
                {...wrapperProps}
                className="flex gap-4 p-4 rounded-xl hover:bg-white/[0.02] transition-colors cursor-pointer group"
              >
                <div
                  className={`flex-shrink-0 w-1 rounded-full ${
                    item.impact === 'positive'
                      ? 'bg-emerald-500'
                      : item.impact === 'negative'
                      ? 'bg-red-500'
                      : 'bg-gray-500'
                  }`}
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="font-medium text-white group-hover:text-gold-400 transition-colors">
                      {item.title}
                    </h3>
                    {item.url && (
                      <ExternalLink className="w-3.5 h-3.5 text-gray-600 group-hover:text-gold-400 transition-colors flex-shrink-0" />
                    )}
                  </div>
                  <p className="text-sm text-gray-400 mt-1 line-clamp-2">
                    {item.summary}
                  </p>
                  <div className="flex items-center gap-4 mt-2 text-xs text-gray-500">
                    <span>{item.source}</span>
                    <span>{item.time}</span>
                  </div>
                </div>
              </NewsWrapper>
            );
          })}
        </div>
      </motion.div>
    </motion.div>
  );
};

export default Dashboard;
