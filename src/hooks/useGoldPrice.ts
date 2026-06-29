import { useEffect } from 'react';
import { useGoldStore } from '@/store/useGoldStore';

/**
 * 金价数据初始化 Hook
 * 仅初始化数据，不进行定时模拟更新
 */
export function useGoldPrice() {
  const { initData, lastUpdated } = useGoldStore();

  useEffect(() => {
    if (lastUpdated === 0) {
      initData();
    }
  }, [initData, lastUpdated]);
}
