import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowUpCircle,
  ArrowDownCircle,
  Wallet,
  TrendingUp,
  TrendingDown,
  History,
  Filter,
  CheckCircle,
  XCircle,
  Clock,
} from 'lucide-react';
import { useGoldStore } from '@/store/useGoldStore';
import { useTradeStore } from '@/store/useTradeStore';
import { useAuthStore } from '@/store/useAuthStore';
import { useNavigate } from 'react-router-dom';
import { formatPrice, formatAmount, formatGrams, formatDateTime } from '@/utils/format';

const Trade: React.FC = () => {
  const navigate = useNavigate();
  const { currentPrice } = useGoldStore();
  const { holding, transactions, buy, sell } = useTradeStore();
  const { isAuthenticated } = useAuthStore();
  const [tradeType, setTradeType] = useState<'buy' | 'sell'>('buy');
  const [inputType, setInputType] = useState<'amount' | 'grams'>('amount');
  const [amount, setAmount] = useState<string>('5000');
  const [grams, setGrams] = useState<string>('');
  const [showConfirm, setShowConfirm] = useState(false);
  const [filter, setFilter] = useState<'all' | 'buy' | 'sell'>('all');

  const isUp = currentPrice.change >= 0;

  const handleAmountChange = (value: string) => {
    const num = parseFloat(value) || 0;
    setAmount(value);
    setInputType('amount');
    if (num > 0) {
      const g = num / currentPrice.price;
      setGrams(g.toFixed(4));
    } else {
      setGrams('');
    }
  };

  const handleGramsChange = (value: string) => {
    const num = parseFloat(value) || 0;
    setGrams(value);
    setInputType('grams');
    if (num > 0) {
      const a = num * currentPrice.price;
      setAmount(a.toFixed(2));
    } else {
      setAmount('');
    }
  };

  const handleQuickAmount = (val: number) => {
    handleAmountChange(val.toString());
  };

  const handleTrade = () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    const amountNum = parseFloat(amount) || 0;
    const gramsNum = parseFloat(grams) || 0;
    if (amountNum <= 0 || gramsNum <= 0) return;

    if (tradeType === 'buy') {
      buy(amountNum, gramsNum, currentPrice.price);
    } else {
      sell(amountNum, gramsNum, currentPrice.price);
    }
    setShowConfirm(false);
    setAmount('');
    setGrams('');
  };

  const filteredTransactions = transactions.filter((tx) => {
    if (filter === 'all') return true;
    return tx.type === filter;
  });

  const canSell = tradeType === 'sell' && holding.grams >= parseFloat(grams || '0');

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <div>
        <h1 className="text-2xl lg:text-3xl font-display font-bold text-white">
          交易操作
        </h1>
        <p className="text-gray-400 mt-1">买入卖出，管理您的黄金持仓</p>
      </div>

      <div className="glass-card-gold rounded-2xl p-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-gold-gradient flex items-center justify-center gold-glow-sm">
              <Wallet className="w-7 h-7 text-navy-900" />
            </div>
            <div>
              <p className="text-gray-400 text-sm">当前金价</p>
              <div className="flex items-center gap-3">
                <span className="text-3xl font-bold text-gold-gradient number-animate">
                  ¥{formatPrice(currentPrice.price)}
                </span>
                <span
                  className={`flex items-center gap-1 text-sm font-medium ${
                    isUp ? 'text-up' : 'text-down'
                  }`}
                >
                  {isUp ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
                  {isUp ? '+' : ''}{currentPrice.changePercent.toFixed(2)}%
                </span>
              </div>
            </div>
          </div>

          <div className="flex gap-4">
            <div className="text-center">
              <p className="text-gray-400 text-xs mb-1">今日最高</p>
              <p className="text-up font-semibold">¥{formatPrice(currentPrice.high)}</p>
            </div>
            <div className="text-center">
              <p className="text-gray-400 text-xs mb-1">今日最低</p>
              <p className="text-down font-semibold">¥{formatPrice(currentPrice.low)}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="glass-card rounded-2xl p-6">
            <div className="flex p-1 bg-white/5 rounded-xl mb-6">
              <button
                onClick={() => setTradeType('buy')}
                className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-lg font-medium transition-all ${
                  tradeType === 'buy'
                    ? 'bg-emerald-500/20 text-emerald-400'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                <ArrowUpCircle className="w-5 h-5" />
                买入黄金
              </button>
              <button
                onClick={() => setTradeType('sell')}
                className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-lg font-medium transition-all ${
                  tradeType === 'sell'
                    ? 'bg-red-500/20 text-red-400'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                <ArrowDownCircle className="w-5 h-5" />
                卖出黄金
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-sm text-gray-400 block mb-2">
                  {tradeType === 'buy' ? '买入金额' : '卖出金额'} (元)
                </label>
                <div className="relative">
                  <input
                    type="number"
                    value={amount}
                    onChange={(e) => handleAmountChange(e.target.value)}
                    placeholder="请输入金额"
                    className="w-full input-gold px-4 py-4 rounded-xl text-xl font-medium pr-16"
                  />
                  <span className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400">
                    元
                  </span>
                </div>
                <div className="flex gap-2 mt-3">
                  {[1000, 3000, 5000, 10000].map((val) => (
                    <button
                      key={val}
                      onClick={() => handleQuickAmount(val)}
                      className="flex-1 py-2 text-sm rounded-lg border border-white/10 text-gray-400 hover:border-gold-500/30 hover:text-gold-400 transition-colors"
                    >
                      ¥{val.toLocaleString()}
                    </button>
                  ))}
                </div>
              </div>

              <div className="text-center text-gray-500">
                或
              </div>

              <div>
                <label className="text-sm text-gray-400 block mb-2">
                  {tradeType === 'buy' ? '买入克数' : '卖出克数'} (克)
                </label>
                <div className="relative">
                  <input
                    type="number"
                    value={grams}
                    onChange={(e) => handleGramsChange(e.target.value)}
                    placeholder="请输入克数"
                    className="w-full input-gold px-4 py-4 rounded-xl text-xl font-medium pr-16"
                  />
                  <span className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400">
                    克
                  </span>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-white/[0.02] border border-white/5 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-400">当前金价</span>
                  <span className="text-white">¥{formatPrice(currentPrice.price)} /克</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-400">{tradeType === 'buy' ? '预计买入' : '预计卖出'}</span>
                  <span className="text-gold-400 font-medium">
                    {parseFloat(grams || '0') > 0 ? formatGrams(parseFloat(grams)) : '0.0000'} 克
                  </span>
                </div>
                {tradeType === 'sell' && (
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-400">可卖克数</span>
                    <span className="text-emerald-400">{formatGrams(holding.grams)} 克</span>
                  </div>
                )}
              </div>

              {tradeType === 'sell' && !canSell && parseFloat(grams || '0') > 0 && (
                <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
                  卖出克数不能超过持仓克数
                </div>
              )}

              <button
                onClick={() => setShowConfirm(true)}
                disabled={parseFloat(amount || '0') <= 0 || parseFloat(grams || '0') <= 0 || (tradeType === 'sell' && !canSell)}
                className={`w-full py-4 rounded-xl font-bold text-lg transition-all ${
                  tradeType === 'buy'
                    ? 'btn-gold'
                    : 'bg-red-500 hover:bg-red-600 text-white disabled:opacity-50 disabled:cursor-not-allowed'
                } disabled:opacity-50 disabled:cursor-not-allowed`}
              >
                {tradeType === 'buy' ? '确认买入' : '确认卖出'}
              </button>
            </div>
          </div>

          <div className="glass-card rounded-2xl p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <History className="w-5 h-5 text-gold-400" />
                <h2 className="text-lg font-semibold text-white">交易记录</h2>
              </div>
              <div className="flex p-1 bg-white/5 rounded-lg">
                {(['all', 'buy', 'sell'] as const).map((f) => (
                  <button
                    key={f}
                    onClick={() => setFilter(f)}
                    className={`px-3 py-1.5 text-sm rounded-md transition-colors ${
                      filter === f
                        ? 'bg-gold-500/20 text-gold-400'
                        : 'text-gray-400 hover:text-white'
                    }`}
                  >
                    {f === 'all' ? '全部' : f === 'buy' ? '买入' : '卖出'}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-3 max-h-96 overflow-y-auto">
              {filteredTransactions.length === 0 ? (
                <div className="text-center py-12 text-gray-500">
                  暂无交易记录
                </div>
              ) : (
                filteredTransactions.map((tx) => (
                  <div
                    key={tx.id}
                    className="flex items-center justify-between p-4 rounded-xl bg-white/[0.02] border border-white/5 hover:border-white/10 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-10 h-10 rounded-full flex items-center justify-center ${
                          tx.type === 'buy' ? 'bg-emerald-500/10' : 'bg-red-500/10'
                        }`}
                      >
                        {tx.type === 'buy' ? (
                          <ArrowUpCircle className="w-5 h-5 text-emerald-400" />
                        ) : (
                          <ArrowDownCircle className="w-5 h-5 text-red-400" />
                        )}
                      </div>
                      <div>
                        <p className="font-medium text-white">
                          {tx.type === 'buy' ? '买入' : '卖出'}
                        </p>
                        <p className="text-xs text-gray-500">
                          {formatDateTime(tx.transactionTime)}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className={`font-medium ${tx.type === 'buy' ? 'text-emerald-400' : 'text-red-400'}`}>
                        {tx.type === 'buy' ? '-' : '+'}¥{formatAmount(tx.amount)}
                      </p>
                      <p className="text-xs text-gray-500">
                        {formatGrams(tx.grams)} 克 @ ¥{formatPrice(tx.pricePerGram)}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="glass-card rounded-2xl p-6">
            <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
              <Wallet className="w-5 h-5 text-gold-400" />
              持仓概览
            </h3>

            <div className="text-center mb-6">
              <p className="text-gray-400 text-sm mb-1">持有克数</p>
              <p className="text-4xl font-display font-bold text-gold-gradient">
                {formatGrams(holding.grams)}
              </p>
              <p className="text-gray-400 text-sm mt-1">克</p>
            </div>

            <div className="space-y-3">
              <div className="flex justify-between py-2 border-b border-white/5">
                <span className="text-gray-400 text-sm">持仓成本</span>
                <span className="text-white">¥{formatAmount(holding.totalCost)}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-white/5">
                <span className="text-gray-400 text-sm">成本均价</span>
                <span className="text-white">¥{formatPrice(holding.avgCost)} /克</span>
              </div>
              <div className="flex justify-between py-2 border-b border-white/5">
                <span className="text-gray-400 text-sm">当前市值</span>
                <span className="text-white">¥{formatAmount(holding.currentValue)}</span>
              </div>
              <div className="flex justify-between py-2">
                <span className="text-gray-400 text-sm">浮动盈亏</span>
                <span className={`font-medium ${holding.profit >= 0 ? 'text-up' : 'text-down'}`}>
                  {holding.profit >= 0 ? '+' : ''}¥{formatAmount(holding.profit)}
                  <span className="text-sm ml-1">
                    ({holding.profit >= 0 ? '+' : ''}{holding.profitPercent.toFixed(2)}%)
                  </span>
                </span>
              </div>
            </div>
          </div>

          <div className="glass-card rounded-2xl p-6">
            <h3 className="text-lg font-semibold text-white mb-4">交易须知</h3>
            <ul className="space-y-3 text-sm text-gray-400">
              <li className="flex gap-2">
                <CheckCircle className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                <span>交易时间：每日 9:00 - 22:00</span>
              </li>
              <li className="flex gap-2">
                <CheckCircle className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                <span>最低买入金额：100元</span>
              </li>
              <li className="flex gap-2">
                <Clock className="w-4 h-4 text-gold-400 flex-shrink-0 mt-0.5" />
                <span>成交价格以实时金价为准</span>
              </li>
              <li className="flex gap-2">
                <XCircle className="w-4 h-4 text-red-400 flex-shrink-0 mt-0.5" />
                <span>卖出后资金T+1到账</span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {showConfirm && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="glass-card rounded-2xl p-6 w-full max-w-md"
          >
            <h3 className="text-xl font-bold text-white mb-4 text-center">
              确认{tradeType === 'buy' ? '买入' : '卖出'}
            </h3>

            <div className="space-y-3 mb-6 p-4 rounded-xl bg-white/[0.02]">
              <div className="flex justify-between">
                <span className="text-gray-400">交易类型</span>
                <span className={tradeType === 'buy' ? 'text-emerald-400' : 'text-red-400'}>
                  {tradeType === 'buy' ? '买入黄金' : '卖出黄金'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">交易金额</span>
                <span className="text-white font-medium">¥{formatAmount(parseFloat(amount || '0'))}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">交易克数</span>
                <span className="text-white font-medium">{formatGrams(parseFloat(grams || '0'))} 克</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">成交价格</span>
                <span className="text-gold-400">¥{formatPrice(currentPrice.price)} /克</span>
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setShowConfirm(false)}
                className="flex-1 py-3 rounded-xl border border-white/10 text-gray-300 hover:bg-white/5 transition-colors"
              >
                取消
              </button>
              <button
                onClick={handleTrade}
                className={`flex-1 py-3 rounded-xl font-medium ${
                  tradeType === 'buy' ? 'btn-gold' : 'bg-red-500 hover:bg-red-600 text-white'
                }`}
              >
                确认{tradeType === 'buy' ? '买入' : '卖出'}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </motion.div>
  );
};

export default Trade;
