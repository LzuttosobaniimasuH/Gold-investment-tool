import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  User,
  Settings,
  Bell,
  Shield,
  HelpCircle,
  LogOut,
  ChevronRight,
  Camera,
  Wallet,
  TrendingUp,
  Calendar,
  Edit3,
  Eye,
  EyeOff,
  Moon,
  Globe,
  Lock,
} from 'lucide-react';
import ReactECharts from 'echarts-for-react';
import * as echarts from 'echarts';
import { useAuthStore } from '@/store/useAuthStore';
import { useTradeStore } from '@/store/useTradeStore';
import { useNavigate } from 'react-router-dom';
import { formatAmount, formatGrams, formatPercent } from '@/utils/format';

const Profile: React.FC = () => {
  const navigate = useNavigate();
  const { user, isAuthenticated, logout, updateProfile } = useAuthStore();
  const { holding, transactions } = useTradeStore();
  const [activeTab, setActiveTab] = useState<'profile' | 'settings'>('profile');
  const [isEditing, setIsEditing] = useState(false);
  const [username, setUsername] = useState(user?.username || '');
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState(user?.phone || '');

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleSave = () => {
    updateProfile({ username, email, phone });
    setIsEditing(false);
  };

  const profitChartData = {
    backgroundColor: 'transparent',
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      top: '10%',
      containLabel: true,
    },
    xAxis: {
      type: 'category',
      data: ['1月', '2月', '3月', '4月', '5月', '6月'],
      axisLine: { lineStyle: { color: 'rgba(255, 255, 255, 0.1)' } },
      axisLabel: { color: '#64748b', fontSize: 11 },
    },
    yAxis: {
      type: 'value',
      axisLine: { show: false },
      axisTick: { show: false },
      axisLabel: { color: '#64748b', fontSize: 11 },
      splitLine: { lineStyle: { color: 'rgba(255, 255, 255, 0.05)' } },
    },
    series: [
      {
        type: 'line',
        data: [200, 350, 280, 450, 520, 680],
        smooth: true,
        lineStyle: { width: 2, color: '#f59e0b' },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(245, 158, 11, 0.3)' },
            { offset: 1, color: 'rgba(245, 158, 11, 0)' },
          ]),
        },
        symbol: 'circle',
        symbolSize: 6,
        itemStyle: { color: '#f59e0b' },
      },
    ],
    tooltip: {
      trigger: 'axis',
      backgroundColor: 'rgba(10, 22, 40, 0.95)',
      borderColor: 'rgba(245, 158, 11, 0.3)',
      textStyle: { color: '#e2e8f0' },
      formatter: (params: any) => {
        return `${params[0].axisValue}<br/>收益: ¥${params[0].data}`;
      },
    },
  };

  const stats = [
    { label: '总投入', value: `¥${formatAmount(holding.totalCost)}`, icon: Wallet, color: 'text-blue-400' },
    { label: '当前市值', value: `¥${formatAmount(holding.currentValue)}`, icon: TrendingUp, color: 'text-gold-400' },
    { label: '持有克数', value: `${formatGrams(holding.grams)} 克`, icon: Calendar, color: 'text-emerald-400' },
    {
      label: '累计收益',
      value: `${holding.profit >= 0 ? '+' : ''}¥${formatAmount(holding.profit)}`,
      icon: TrendingUp,
      color: holding.profit >= 0 ? 'text-up' : 'text-down',
    },
  ];

  const settingsItems = [
    { icon: Bell, label: '消息通知', desc: '管理提醒和通知设置' },
    { icon: Shield, label: '账户安全', desc: '密码、隐私设置' },
    { icon: Moon, label: '深色模式', desc: '切换主题外观' },
    { icon: Globe, label: '语言设置', desc: '选择界面语言' },
    { icon: HelpCircle, label: '帮助中心', desc: '常见问题解答' },
    { icon: Lock, label: '隐私政策', desc: '查看隐私协议' },
  ];

  if (!isAuthenticated || !user) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="min-h-[60vh] flex flex-col items-center justify-center"
      >
        <div className="w-24 h-24 rounded-full bg-white/5 flex items-center justify-center mb-6">
          <User className="w-12 h-12 text-gray-500" />
        </div>
        <h2 className="text-xl font-semibold text-white mb-2">请先登录</h2>
        <p className="text-gray-400 mb-6">登录后查看您的个人信息和投资数据</p>
        <button
          onClick={() => navigate('/login')}
          className="btn-gold px-8 py-3 rounded-xl"
        >
          立即登录
        </button>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <div>
        <h1 className="text-2xl lg:text-3xl font-display font-bold text-white">
          个人中心
        </h1>
        <p className="text-gray-400 mt-1">管理您的账户和投资数据</p>
      </div>

      <div className="flex p-1 bg-white/5 rounded-xl w-fit">
        <button
          onClick={() => setActiveTab('profile')}
          className={`px-6 py-2 rounded-lg text-sm font-medium transition-all ${
            activeTab === 'profile'
              ? 'bg-gold-500/20 text-gold-400'
              : 'text-gray-400 hover:text-white'
          }`}
        >
          个人资料
        </button>
        <button
          onClick={() => setActiveTab('settings')}
          className={`px-6 py-2 rounded-lg text-sm font-medium transition-all ${
            activeTab === 'settings'
              ? 'bg-gold-500/20 text-gold-400'
              : 'text-gray-400 hover:text-white'
          }`}
        >
          设置
        </button>
      </div>

      {activeTab === 'profile' ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-1 space-y-6">
            <div className="glass-card rounded-2xl p-6 text-center">
              <div className="relative inline-block mb-4">
                <img
                  src={user.avatar}
                  alt={user.username}
                  className="w-24 h-24 rounded-full border-4 border-gold-500/30 gold-glow-sm"
                />
                <button className="absolute bottom-0 right-0 w-8 h-8 rounded-full bg-gold-500 flex items-center justify-center text-navy-900 hover:bg-gold-400 transition-colors">
                  <Camera className="w-4 h-4" />
                </button>
              </div>
              <h2 className="text-xl font-bold text-white">{user.username}</h2>
              <p className="text-gray-400 text-sm">{user.email}</p>
              <div className="mt-4 py-3 px-4 rounded-xl bg-gold-500/10 border border-gold-500/20">
                <span className="text-gold-400 text-sm font-medium">VIP会员</span>
              </div>
            </div>

            <div className="glass-card rounded-2xl p-6">
              <h3 className="font-semibold text-white mb-4">投资概览</h3>
              <div className="space-y-4">
                {stats.map((stat, index) => (
                  <div key={index} className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-lg bg-white/5 flex items-center justify-center`}>
                        <stat.icon className={`w-5 h-5 ${stat.color}`} />
                      </div>
                      <span className="text-gray-400 text-sm">{stat.label}</span>
                    </div>
                    <span className={`font-semibold ${stat.color}`}>{stat.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="lg:col-span-2 space-y-6">
            <div className="glass-card rounded-2xl p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold text-white">基本信息</h3>
                <button
                  onClick={() => isEditing ? handleSave() : setIsEditing(true)}
                  className="flex items-center gap-2 text-sm text-gold-400 hover:text-gold-300 transition-colors"
                >
                  <Edit3 className="w-4 h-4" />
                  {isEditing ? '保存' : '编辑'}
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="text-sm text-gray-400 block mb-2">用户名</label>
                  {isEditing ? (
                    <input
                      type="text"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      className="w-full input-gold px-4 py-3 rounded-xl"
                    />
                  ) : (
                    <p className="text-white font-medium">{user.username}</p>
                  )}
                </div>
                <div>
                  <label className="text-sm text-gray-400 block mb-2">邮箱</label>
                  {isEditing ? (
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full input-gold px-4 py-3 rounded-xl"
                    />
                  ) : (
                    <p className="text-white font-medium">{user.email}</p>
                  )}
                </div>
                <div>
                  <label className="text-sm text-gray-400 block mb-2">手机号</label>
                  {isEditing ? (
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="请输入手机号"
                      className="w-full input-gold px-4 py-3 rounded-xl"
                    />
                  ) : (
                    <p className="text-white font-medium">{user.phone || '未设置'}</p>
                  )}
                </div>
                <div>
                  <label className="text-sm text-gray-400 block mb-2">注册时间</label>
                  <p className="text-white font-medium">
                    {new Date(user.createdAt).toLocaleDateString('zh-CN')}
                  </p>
                </div>
              </div>
            </div>

            <div className="glass-card rounded-2xl p-6">
              <h3 className="text-lg font-semibold text-white mb-4">收益趋势</h3>
              <ReactECharts
                option={profitChartData}
                style={{ height: 250 }}
                opts={{ renderer: 'canvas' }}
              />
            </div>

            <div className="glass-card rounded-2xl p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-white">最近交易</h3>
                <button
                  onClick={() => navigate('/trade')}
                  className="text-sm text-gold-400 hover:text-gold-300 transition-colors flex items-center gap-1"
                >
                  查看全部 <ChevronRight className="w-4 h-4" />
                </button>
              </div>
              <div className="space-y-3">
                {transactions.slice(0, 3).map((tx) => (
                  <div
                    key={tx.id}
                    className="flex items-center justify-between p-3 rounded-xl bg-white/[0.02]"
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-10 h-10 rounded-full flex items-center justify-center ${
                          tx.type === 'buy' ? 'bg-emerald-500/10' : 'bg-red-500/10'
                        }`}
                      >
                        {tx.type === 'buy' ? (
                          <TrendingUp className="w-5 h-5 text-emerald-400" />
                        ) : (
                          <TrendingUp className="w-5 h-5 text-red-400 rotate-180" />
                        )}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-white">
                          {tx.type === 'buy' ? '买入' : '卖出'}
                        </p>
                        <p className="text-xs text-gray-500">{tx.transactionTime}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className={`font-medium ${tx.type === 'buy' ? 'text-emerald-400' : 'text-red-400'}`}>
                        {tx.type === 'buy' ? '-' : '+'}¥{formatAmount(tx.amount)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="glass-card rounded-2xl p-6">
          <h3 className="text-lg font-semibold text-white mb-6">设置</h3>
          <div className="space-y-2">
            {settingsItems.map((item, index) => (
              <button
                key={index}
                className="w-full flex items-center justify-between p-4 rounded-xl hover:bg-white/[0.02] transition-colors group"
              >
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center group-hover:bg-gold-500/10 transition-colors">
                    <item.icon className="w-5 h-5 text-gray-400 group-hover:text-gold-400 transition-colors" />
                  </div>
                  <div className="text-left">
                    <p className="font-medium text-white">{item.label}</p>
                    <p className="text-sm text-gray-500">{item.desc}</p>
                  </div>
                </div>
                <ChevronRight className="w-5 h-5 text-gray-500 group-hover:text-gold-400 transition-colors" />
              </button>
            ))}
          </div>

          <div className="mt-8 pt-6 border-t border-white/10">
            <button
              onClick={handleLogout}
              className="w-full flex items-center justify-center gap-2 py-3 rounded-xl text-red-400 hover:bg-red-500/10 transition-colors"
            >
              <LogOut className="w-5 h-5" />
              退出登录
            </button>
          </div>
        </div>
      )}
    </motion.div>
  );
};

export default Profile;
