import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Transaction, Holding } from '@/types';
import { mockTransactions, generateMockTransaction } from '@/data/mockData';
import { generateId } from '@/utils/format';

interface TradeState {
  transactions: Transaction[];
  holding: Holding;
  buy: (amount: number, grams: number, pricePerGram: number) => void;
  sell: (amount: number, grams: number, pricePerGram: number) => void;
  updateHoldingValue: (currentPrice: number) => void;
}

const calculateHolding = (transactions: Transaction[], currentPrice: number): Holding => {
  let totalGrams = 0;
  let totalCost = 0;

  // 按时间正序计算持仓，确保卖出时成本计算正确
  const sortedTx = [...transactions].sort(
    (a, b) => new Date(a.transactionTime).getTime() - new Date(b.transactionTime).getTime()
  );

  for (const tx of sortedTx) {
    if (tx.type === 'buy') {
      totalGrams += tx.grams;
      totalCost += tx.amount;
    } else if (tx.type === 'sell' && totalGrams > 0) {
      const avgCostPerGram = totalCost / totalGrams;
      const sellCost = tx.grams * avgCostPerGram;
      totalGrams = Math.max(0, totalGrams - tx.grams);
      totalCost = Math.max(0, totalCost - sellCost);
    }
  }

  const currentValue = totalGrams * currentPrice;
  const profit = currentValue - totalCost;
  const profitPercent = totalCost > 0 ? (profit / totalCost) * 100 : 0;
  const avgCost = totalGrams > 0 ? totalCost / totalGrams : 0;

  return {
    grams: parseFloat(totalGrams.toFixed(4)),
    avgCost: parseFloat(avgCost.toFixed(2)),
    totalCost: parseFloat(totalCost.toFixed(2)),
    currentValue: parseFloat(currentValue.toFixed(2)),
    profit: parseFloat(profit.toFixed(2)),
    profitPercent: parseFloat(profitPercent.toFixed(2)),
  };
};

export const useTradeStore = create<TradeState>()(
  persist(
    (set, get) => ({
      transactions: mockTransactions,
      holding: calculateHolding(mockTransactions, 725.5),

      buy: (amount: number, grams: number, pricePerGram: number) => {
        const transaction = generateMockTransaction('buy', amount, grams, pricePerGram);
        const newTransactions = [transaction, ...get().transactions];
        set({
          transactions: newTransactions,
          holding: calculateHolding(newTransactions, pricePerGram),
        });
      },

      sell: (amount: number, grams: number, pricePerGram: number) => {
        const transaction = generateMockTransaction('sell', amount, grams, pricePerGram);
        const newTransactions = [transaction, ...get().transactions];
        set({
          transactions: newTransactions,
          holding: calculateHolding(newTransactions, pricePerGram),
        });
      },

      updateHoldingValue: (currentPrice: number) => {
        const { transactions } = get();
        set({
          holding: calculateHolding(transactions, currentPrice),
        });
      },
    }),
    {
      name: 'trade-storage',
    }
  )
);
