import { useEffect, useRef } from 'react';
import { useGoldStore } from '@/store/useGoldStore';

/**
 * 金价定时更新 Hook
 * @param interval 更新间隔（毫秒），默认 5000ms
 */
export function useGoldPrice(interval: number = 5000) {
  const { initData, updatePrice, lastUpdated } = useGoldStore();
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // 初始化数据（只执行一次）
  useEffect(() => {
    if (lastUpdated === 0) {
      initData();
    }
  }, [initData, lastUpdated]);

  // 定时更新价格
  useEffect(() => {
    timerRef.current = setInterval(() => {
      updatePrice();
    }, interval);

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [interval, updatePrice]);

  return null;
}