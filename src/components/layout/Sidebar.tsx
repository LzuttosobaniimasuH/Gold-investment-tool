import { NavLink, useNavigate } from 'react-router-dom';
import {
  Home,
  LineChart,
  ArrowLeftRight,
  Bell,
  Users,
  User,
  LogOut,
  Coins,
  Lock,
} from 'lucide-react';
import { useAuthStore } from '@/store/useAuthStore';
import { cn } from '@/utils/format';

const publicNavItems = [
  { path: '/', label: '仪表盘', icon: Home },
];

const privateNavItems = [
  { path: '/analysis', label: '价格分析', icon: LineChart },
  { path: '/trade', label: '交易操作', icon: ArrowLeftRight },
  { path: '/alerts', label: '提醒中心', icon: Bell },
  { path: '/community', label: '社区交流', icon: Users },
  { path: '/profile', label: '个人中心', icon: User },
];

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

const Sidebar = ({ isOpen, onClose }: SidebarProps) => {
  const { user, isAuthenticated, logout } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
    onClose();
  };

  const renderNavItem = (item: typeof publicNavItems[0], requireAuth = false) => {
    const isLocked = requireAuth && !isAuthenticated;

    if (isLocked) {
      return (
        <button
          key={item.path}
          onClick={() => {
            navigate('/login');
            onClose();
          }}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 text-gray-500 hover:text-gray-400 hover:bg-white/5"
        >
          <item.icon className="w-5 h-5" />
          <span className="font-medium">{item.label}</span>
          <Lock className="w-3.5 h-3.5 ml-auto opacity-50" />
        </button>
      );
    }

    return (
      <NavLink
        key={item.path}
        to={item.path}
        onClick={onClose}
        className={({ isActive }) =>
          cn(
            'flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200',
            'hover:bg-white/5 hover:text-gold-400',
            isActive
              ? 'bg-gold-500/10 text-gold-400 border border-gold-500/30'
              : 'text-gray-400'
          )
        }
      >
        <item.icon className="w-5 h-5" />
        <span className="font-medium">{item.label}</span>
      </NavLink>
    );
  };

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={cn(
          'fixed lg:static inset-y-0 left-0 z-50 w-64 glass-card border-r border-white/10',
          'transform transition-transform duration-300 ease-in-out',
          isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        )}
      >
        <div className="flex flex-col h-full">
          <div className="flex items-center gap-3 px-6 py-6 border-b border-white/10">
            <div className="w-10 h-10 rounded-xl bg-gold-gradient flex items-center justify-center gold-glow-sm">
              <Coins className="w-6 h-6 text-navy-900" />
            </div>
            <div>
              <h1 className="font-display text-xl font-bold text-gold-gradient">
                积存金
              </h1>
              <p className="text-xs text-gray-400">智能投资助手</p>
            </div>
          </div>

          <nav className="flex-1 px-3 py-4 space-y-1">
            {publicNavItems.map((item) => renderNavItem(item))}

            {!isAuthenticated && (
              <div className="my-2 px-4">
                <div className="h-px bg-white/5" />
                <p className="text-xs text-gray-600 mt-2 mb-1">登录后解锁</p>
              </div>
            )}

            {privateNavItems.map((item) => renderNavItem(item, true))}
          </nav>

          {isAuthenticated && user && (
            <div className="p-4 border-t border-white/10">
              <div className="flex items-center gap-3 mb-3">
                <img
                  src={user.avatar}
                  alt={user.username}
                  className="w-10 h-10 rounded-full border-2 border-gold-500/50"
                />
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-white truncate">{user.username}</p>
                  <p className="text-xs text-gray-400 truncate">{user.email}</p>
                </div>
              </div>
              <button
                onClick={handleLogout}
                className="w-full flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-gray-400 hover:text-red-400 hover:bg-red-500/10 transition-colors"
              >
                <LogOut className="w-4 h-4" />
                <span className="text-sm">退出登录</span>
              </button>
            </div>
          )}

          {!isAuthenticated && (
            <div className="p-4 border-t border-white/10">
              <button
                onClick={() => {
                  navigate('/login');
                  onClose();
                }}
                className="w-full btn-gold py-2.5 rounded-xl"
              >
                登录 / 注册
              </button>
            </div>
          )}
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
