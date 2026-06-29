import { useEffect, useRef } from 'react';
import { useGoldStore } from '@/store/useGoldStore';
import { useTradeStore } from '@/store/useTradeStore';
import { useAlertStore } from '@/store/useAlertStore';

export const useGoldPrice = (updateInterval: number = 3000) => {
  const { currentPrice, updatePrice, priceHistory } = useGoldStore();
  const { updateHoldingValue } = useTradeStore();
  const { checkAlerts } = useAlertStore();
  const alertedRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    updateHoldingValue(currentPrice.price);
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      updatePrice();
      updateHoldingValue(useGoldStore.getState().currentPrice.price);

      const triggeredAlerts = checkAlerts(useGoldStore.getState().currentPrice.price);
      triggeredAlerts.forEach((alert) => {
        if (!alertedRef.current.has(alert.id)) {
          alertedRef.current.add(alert.id);
          if ('Notification' in window && Notification.permission === 'granted') {
            new Notification('金价提醒', {
              body: `金价已${alert.type === 'price_above' ? '上涨至' : '下跌至'} ¥${alert.targetPrice}`,
              icon: '/favicon.svg',
            });
          }
        }
      });
    }, updateInterval);

    return () => clearInterval(interval);
  }, [updateInterval, updatePrice, updateHoldingValue, checkAlerts]);

  return {
    currentPrice,
    priceHistory,
  };
};
