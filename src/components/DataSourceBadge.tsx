import { useGoldStore } from '@/store/useGoldStore';
import { Wifi, WifiOff, RefreshCw } from 'lucide-react';

export default function DataSourceBadge() {
  const { dataSource, error, isLoading, refreshData, clearError } = useGoldStore();

  if (dataSource === 'api' && !error) {
    return (
      <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 text-xs">
        <Wifi className="w-3 h-3" />
        <span>实时数据</span>
      </div>
    );
  }

  return (
    <button
      onClick={() => {
        clearError();
        refreshData();
      }}
      disabled={isLoading}
      className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 text-amber-400 text-xs hover:bg-amber-500/20 transition-colors"
      title={error || '演示数据模式'}
    >
      <WifiOff className="w-3 h-3" />
      <span>演示数据</span>
      <RefreshCw className={`w-3 h-3 ${isLoading ? 'animate-spin' : ''}`} />
    </button>
  );
}