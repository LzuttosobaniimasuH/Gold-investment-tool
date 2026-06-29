import { useGoldStore } from '@/store/useGoldStore';
import { Wifi, WifiOff, RefreshCw } from 'lucide-react';

export default function DataSourceBadge() {
  const { dataSource, error, isLoading, hasData, initData } = useGoldStore();

  // 有真实数据
  if (hasData && dataSource === 'api' && !error) {
    return (
      <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 text-xs">
        <Wifi className="w-3 h-3" />
        <span>实时数据</span>
      </div>
    );
  }

  // 无数据或加载中
  const label = error ? '数据获取失败' : '加载中...';

  return (
    <button
      onClick={() => initData()}
      disabled={isLoading}
      className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-500/10 text-red-400 text-xs hover:bg-red-500/20 transition-colors"
      title={error || '点击重试'}
    >
      <WifiOff className="w-3 h-3" />
      <span>{label}</span>
      <RefreshCw className={`w-3 h-3 ${isLoading ? 'animate-spin' : ''}`} />
    </button>
  );
}
