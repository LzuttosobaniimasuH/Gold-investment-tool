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

  transactions.forEach((tx) => {
    if (tx.type === 'buy') {
      totalGrams += tx.grams;
      totalCost += tx.amount;
    } else {
      totalGrams -= tx.grams;
      totalCost -= tx.grams * (totalCost / (totalGrams + tx.grams));
    }
  });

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
