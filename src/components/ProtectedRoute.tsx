import { Navigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '@/store/useAuthStore';

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowGuest?: boolean;
}

/**
 * 路由守卫组件
 * - allowGuest=true: 允许未登录用户访问（仅实时金价展示）
 * - allowGuest=false: 必须登录才能访问
 */
export default function ProtectedRoute({ children, allowGuest = false }: ProtectedRouteProps) {
  const { isAuthenticated } = useAuthStore();
  const location = useLocation();

  // 允许游客访问的页面直接放行
  if (allowGuest) {
    return <>{children}</>;
  }

  // 需要登录的页面，未登录则重定向到登录页
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  return <>{children}</>;
}