import { lazy, Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import ProtectedRoute from '@/components/ProtectedRoute';
import ErrorBoundary from '@/components/ErrorBoundary';
import MainLayout from '@/components/layout/MainLayout';

// 懒加载页面组件，减少首屏加载体积
const Dashboard = lazy(() => import('@/pages/Dashboard'));
const Analysis = lazy(() => import('@/pages/Analysis'));
const Trade = lazy(() => import('@/pages/Trade'));
const Alerts = lazy(() => import('@/pages/Alerts'));
const Community = lazy(() => import('@/pages/Community'));
const Profile = lazy(() => import('@/pages/Profile'));
const Login = lazy(() => import('@/pages/Login'));
const Register = lazy(() => import('@/pages/Register'));

function PageLoader() {
  return (
    <div className="min-h-[400px] flex items-center justify-center">
      <div className="flex flex-col items-center gap-3">
        <div className="w-8 h-8 border-2 border-gold-500 border-t-transparent rounded-full animate-spin" />
        <span className="text-sm text-gray-400">加载中...</span>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <Router>
      <ErrorBoundary>
        <Routes>
          <Route path="/login" element={
            <Suspense fallback={<PageLoader />}>
              <Login />
            </Suspense>
          } />
          <Route path="/register" element={
            <Suspense fallback={<PageLoader />}>
              <Register />
            </Suspense>
          } />

          <Route element={<MainLayout />}>
            {/* 仪表盘：允许游客访问（仅展示实时金价） */}
            <Route path="/" element={
              <ProtectedRoute allowGuest>
                <Suspense fallback={<PageLoader />}>
                  <Dashboard />
                </Suspense>
              </ProtectedRoute>
            } />

            {/* 以下页面需要登录 */}
            <Route path="/analysis" element={
              <ProtectedRoute>
                <Suspense fallback={<PageLoader />}>
                  <Analysis />
                </Suspense>
              </ProtectedRoute>
            } />
            <Route path="/trade" element={
              <ProtectedRoute>
                <Suspense fallback={<PageLoader />}>
                  <Trade />
                </Suspense>
              </ProtectedRoute>
            } />
            <Route path="/alerts" element={
              <ProtectedRoute>
                <Suspense fallback={<PageLoader />}>
                  <Alerts />
                </Suspense>
              </ProtectedRoute>
            } />
            <Route path="/community" element={
              <ProtectedRoute>
                <Suspense fallback={<PageLoader />}>
                  <Community />
                </Suspense>
              </ProtectedRoute>
            } />
            <Route path="/profile" element={
              <ProtectedRoute>
                <Suspense fallback={<PageLoader />}>
                  <Profile />
                </Suspense>
              </ProtectedRoute>
            } />
          </Route>
        </Routes>
      </ErrorBoundary>
    </Router>
  );
}