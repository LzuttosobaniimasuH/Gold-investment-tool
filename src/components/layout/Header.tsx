import { useState } from 'react';
import { Menu, Bell, Search, TrendingUp, TrendingDown } from 'lucide-react';
import { useGoldStore } from '@/store/useGoldStore';
import { useAuthStore } from '@/store/useAuthStore';
import { formatPrice, formatPercent, formatTime } from '@/utils/format';
import DataSourceBadge from '@/components/DataSourceBadge';

interface HeaderProps {
  onMenuClick: () => void;
}

const Header = ({ onMenuClick }: HeaderProps) => {
  const { currentPrice } = useGoldStore();
  const { isAuthenticated } = useAuthStore();
  const [showSearch, setShowSearch] = useState(false);

  // 无数据时不显示金价
  if (!currentPrice) {
    return (
      <header className="sticky top-0 z-30 glass-card border-b border-white/10">
        <div className="flex items-center justify-between px-4 lg:px-6 h-16">
          <div className="flex items-center gap-4">
            <button
              onClick={onMenuClick}
              className="lg:hidden p-2 rounded-lg hover:bg-white/10 transition-colors"
            >
              <Menu className="w-6 h-6 text-gray-300" />
            </button>
            <div className="text-gray-500 text-sm">等待数据加载...</div>
          </div>
        </div>
      </header>
    );
  }

  const isUp = currentPrice.change >= 0;

  return (
    <header className="sticky top-0 z-30 glass-card border-b border-white/10">
      <div className="flex items-center justify-between px-4 lg:px-6 h-16">
        <div className="flex items-center gap-4">
          <button
            onClick={onMenuClick}
            className="lg:hidden p-2 rounded-lg hover:bg-white/10 transition-colors"
          >
            <Menu className="w-6 h-6 text-gray-300" />
          </button>

          <div className="hidden sm:flex items-center gap-4">
            <div className="flex items-center gap-2">
              <span className="text-gray-400 text-sm">当前金价</span>
              <span className="text-xl font-bold text-gold-gradient number-animate">
                ¥{formatPrice(currentPrice.price)}
              </span>
              <span
                className={`flex items-center gap-1 text-sm font-medium ${
                  isUp ? 'text-up' : 'text-down'
                }`}
              >
                {isUp ? (
                  <TrendingUp className="w-4 h-4" />
                ) : (
                  <TrendingDown className="w-4 h-4" />
                )}
                {formatPercent(currentPrice.changePercent)}
              </span>
            </div>
            <DataSourceBadge />
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-4">
          {showSearch ? (
            <div className="flex items-center gap-2">
              <input
                type="text"
                placeholder="搜索..."
                className="input-gold px-4 py-2 rounded-lg text-sm w-48 focus:w-64 transition-all"
                autoFocus
                onBlur={() => setShowSearch(false)}
              />
            </div>
          ) : (
            <button
              onClick={() => setShowSearch(true)}
              className="p-2 rounded-lg hover:bg-white/10 transition-colors"
            >
              <Search className="w-5 h-5 text-gray-400" />
            </button>
          )}

          {isAuthenticated && (
            <button className="relative p-2 rounded-lg hover:bg-white/10 transition-colors">
              <Bell className="w-5 h-5 text-gray-400" />
              <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full" />
            </button>
          )}

          <div className="hidden sm:block text-xs text-gray-500">
            {formatTime(currentPrice.timestamp)}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
