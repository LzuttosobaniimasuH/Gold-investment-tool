import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Bell,
  TrendingUp,
  TrendingDown,
  Plus,
  Trash2,
  ToggleLeft,
  ToggleRight,
  ArrowUpCircle,
  ArrowDownCircle,
  AlertTriangle,
  Check,
  Clock,
} from 'lucide-react';
import { useAlertStore } from '@/store/useAlertStore';
import { useGoldStore } from '@/store/useGoldStore';
import { useAuthStore } from '@/store/useAuthStore';
import { useNavigate } from 'react-router-dom';
import { AlertType, Alert } from '@/types';
import { formatPrice, formatDateTime } from '@/utils/format';

const Alerts: React.FC = () => {
  const navigate = useNavigate();
  const { alerts, addAlert, removeAlert, toggleAlert } = useAlertStore();
  const { currentPrice } = useGoldStore();
  const { isAuthenticated } = useAuthStore();
  const [showAddModal, setShowAddModal] = useState(false);
  const [alertType, setAlertType] = useState<AlertType>('price_above');
  const [targetPrice, setTargetPrice] = useState('');
  const [notificationPermission, setNotificationPermission] = useState('default');

  useEffect(() => {
    if ('Notification' in window) {
      setNotificationPermission(Notification.permission);
    }
  }, []);

  const requestNotificationPermission = async () => {
    if ('Notification' in window && Notification.permission === 'default') {
      const permission = await Notification.requestPermission();
      setNotificationPermission(permission);
    }
  };

  const handleAddAlert = () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    const price = parseFloat(targetPrice);
    if (isNaN(price) || price <= 0) return;

    addAlert(alertType, price);
    setShowAddModal(false);
    setTargetPrice('');
  };

  const getAlertIcon = (type: AlertType) => {
    switch (type) {
      case 'price_above':
        return <TrendingUp className="w-5 h-5" />;
      case 'price_below':
        return <TrendingDown className="w-5 h-5" />;
      case 'buy_signal':
        return <ArrowUpCircle className="w-5 h-5" />;
      case 'sell_signal':
        return <ArrowDownCircle className="w-5 h-5" />;
    }
  };

  const getAlertLabel = (type: AlertType) => {
    switch (type) {
      case 'price_above':
        return '价格上涨提醒';
      case 'price_below':
        return '价格下跌提醒';
      case 'buy_signal':
        return '买入信号提醒';
      case 'sell_signal':
        return '卖出信号提醒';
    }
  };

  const getAlertColor = (type: AlertType) => {
    switch (type) {
      case 'price_above':
        return 'text-emerald-400 bg-emerald-500/10';
      case 'price_below':
        return 'text-red-400 bg-red-500/10';
      case 'buy_signal':
        return 'text-blue-400 bg-blue-500/10';
      case 'sell_signal':
        return 'text-purple-400 bg-purple-500/10';
    }
  };

  const activeAlerts = alerts.filter((a) => a.isActive && !a.triggeredAt);
  const triggeredAlerts = alerts.filter((a) => a.triggeredAt);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl lg:text-3xl font-display font-bold text-white">
            提醒中心
          </h1>
          <p className="text-gray-400 mt-1">设置价格提醒，不错过任何机会</p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="btn-gold px-6 py-3 rounded-xl flex items-center gap-2"
        >
          <Plus className="w-5 h-5" />
          新建提醒
        </button>
      </div>

      {notificationPermission !== 'granted' && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card-gold rounded-xl p-4 flex items-center justify-between"
        >
          <div className="flex items-center gap-3">
            <Bell className="w-6 h-6 text-gold-400" />
            <div>
              <p className="font-medium text-white">开启浏览器通知</p>
              <p className="text-sm text-gray-400">金价到达目标价时，第一时间收到通知</p>
            </div>
          </div>
          <button
            onClick={requestNotificationPermission}
            className="px-4 py-2 rounded-lg bg-gold-500/20 text-gold-400 hover:bg-gold-500/30 transition-colors text-sm font-medium"
          >
            开启通知
          </button>
        </motion.div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="glass-card rounded-xl p-5">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-emerald-500/10 flex items-center justify-center">
              <Bell className="w-6 h-6 text-emerald-400" />
            </div>
            <div>
              <p className="text-gray-400 text-sm">活跃提醒</p>
              <p className="text-2xl font-bold text-white">{activeAlerts.length}</p>
            </div>
          </div>
        </div>

        <div className="glass-card rounded-xl p-5">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-gold-500/10 flex items-center justify-center">
              <Check className="w-6 h-6 text-gold-400" />
            </div>
            <div>
              <p className="text-gray-400 text-sm">已触发</p>
              <p className="text-2xl font-bold text-white">{triggeredAlerts.length}</p>
            </div>
          </div>
        </div>

        <div className="glass-card rounded-xl p-5">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-blue-500/10 flex items-center justify-center">
              <AlertTriangle className="w-6 h-6 text-blue-400" />
            </div>
            <div>
              <p className="text-gray-400 text-sm">当前金价</p>
              <p className="text-2xl font-bold text-gold-gradient">¥{formatPrice(currentPrice.price)}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="glass-card rounded-2xl p-6">
        <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
          <Clock className="w-5 h-5 text-gold-400" />
          我的提醒
        </h2>

        {alerts.length === 0 ? (
          <div className="text-center py-16">
            <Bell className="w-16 h-16 text-gray-600 mx-auto mb-4" />
            <p className="text-gray-400 mb-4">暂无提醒设置</p>
            <button
              onClick={() => setShowAddModal(true)}
              className="px-6 py-2 rounded-lg border border-gold-500/30 text-gold-400 hover:bg-gold-500/10 transition-colors"
            >
              创建第一个提醒
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {alerts.map((alert) => (
              <motion.div
                key={alert.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className={`flex items-center justify-between p-4 rounded-xl border transition-all ${
                  alert.triggeredAt
                    ? 'bg-white/[0.02] border-white/5 opacity-60'
                    : 'bg-white/[0.02] border-white/5 hover:border-gold-500/30'
                }`}
              >
                <div className="flex items-center gap-4">
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${getAlertColor(alert.type)}`}>
                    {getAlertIcon(alert.type)}
                  </div>
                  <div>
                    <p className="font-medium text-white">{getAlertLabel(alert.type)}</p>
                    <p className="text-sm text-gray-400">
                      目标价: <span className="text-gold-400 font-medium">¥{formatPrice(alert.targetPrice)}</span>
                    </p>
                    {alert.triggeredAt && (
                      <p className="text-xs text-emerald-400 mt-1">
                        已于 {formatDateTime(alert.triggeredAt)} 触发
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  {!alert.triggeredAt && (
                    <button
                      onClick={() => toggleAlert(alert.id)}
                      className="p-2 rounded-lg hover:bg-white/5 transition-colors"
                    >
                      {alert.isActive ? (
                        <ToggleRight className="w-6 h-6 text-gold-400" />
                      ) : (
                        <ToggleLeft className="w-6 h-6 text-gray-500" />
                      )}
                    </button>
                  )}
                  <button
                    onClick={() => removeAlert(alert.id)}
                    className="p-2 rounded-lg hover:bg-red-500/10 text-gray-400 hover:text-red-400 transition-colors"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      <div className="glass-card rounded-2xl p-6">
        <h2 className="text-lg font-semibold text-white mb-4">快速设置</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { type: 'price_above' as AlertType, price: currentPrice.price * 1.02, label: '上涨2%' },
            { type: 'price_above' as AlertType, price: currentPrice.price * 1.05, label: '上涨5%' },
            { type: 'price_below' as AlertType, price: currentPrice.price * 0.98, label: '下跌2%' },
            { type: 'price_below' as AlertType, price: currentPrice.price * 0.95, label: '下跌5%' },
          ].map((item, index) => (
            <button
              key={index}
              onClick={() => {
                if (!isAuthenticated) {
                  navigate('/login');
                  return;
                }
                addAlert(item.type, parseFloat(item.price.toFixed(2)));
              }}
              className="p-4 rounded-xl border border-white/10 hover:border-gold-500/30 hover:bg-gold-500/5 transition-all text-left"
            >
              <p className={`text-sm ${item.type === 'price_above' ? 'text-emerald-400' : 'text-red-400'}`}>
                {item.label}
              </p>
              <p className="text-lg font-bold text-white mt-1">
                ¥{formatPrice(item.price)}
              </p>
            </button>
          ))}
        </div>
      </div>

      {showAddModal && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="glass-card rounded-2xl p-6 w-full max-w-md"
          >
            <h3 className="text-xl font-bold text-white mb-6">新建价格提醒</h3>

            <div className="space-y-4">
              <div>
                <label className="text-sm text-gray-400 block mb-2">提醒类型</label>
                <div className="grid grid-cols-2 gap-2">
                  {(['price_above', 'price_below'] as AlertType[]).map((type) => (
                    <button
                      key={type}
                      onClick={() => setAlertType(type)}
                      className={`p-3 rounded-xl border transition-all text-left ${
                        alertType === type
                          ? 'border-gold-500/50 bg-gold-500/10'
                          : 'border-white/10 hover:border-white/20'
                      }`}
                    >
                      <div className={`mb-1 ${type === 'price_above' ? 'text-emerald-400' : 'text-red-400'}`}>
                        {type === 'price_above' ? <TrendingUp className="w-5 h-5" /> : <TrendingDown className="w-5 h-5" />}
                      </div>
                      <p className="text-sm text-white font-medium">{getAlertLabel(type)}</p>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-sm text-gray-400 block mb-2">目标价格 (元/克)</label>
                <div className="relative">
                  <input
                    type="number"
                    value={targetPrice}
                    onChange={(e) => setTargetPrice(e.target.value)}
                    placeholder="请输入目标价格"
                    className="w-full input-gold px-4 py-3 rounded-xl text-lg font-medium pr-12"
                  />
                  <span className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400">
                    元
                  </span>
                </div>
                <div className="flex gap-2 mt-2">
                  <button
                    onClick={() => setTargetPrice((currentPrice.price * 0.98).toFixed(2))}
                    className="flex-1 py-1.5 text-xs rounded-lg bg-white/5 text-gray-400 hover:bg-white/10 transition-colors"
                  >
                    -2%
                  </button>
                  <button
                    onClick={() => setTargetPrice((currentPrice.price * 0.95).toFixed(2))}
                    className="flex-1 py-1.5 text-xs rounded-lg bg-white/5 text-gray-400 hover:bg-white/10 transition-colors"
                  >
                    -5%
                  </button>
                  <button
                    onClick={() => setTargetPrice(currentPrice.price.toFixed(2))}
                    className="flex-1 py-1.5 text-xs rounded-lg bg-gold-500/10 text-gold-400 hover:bg-gold-500/20 transition-colors"
                  >
                    当前价
                  </button>
                  <button
                    onClick={() => setTargetPrice((currentPrice.price * 1.02).toFixed(2))}
                    className="flex-1 py-1.5 text-xs rounded-lg bg-white/5 text-gray-400 hover:bg-white/10 transition-colors"
                  >
                    +2%
                  </button>
                  <button
                    onClick={() => setTargetPrice((currentPrice.price * 1.05).toFixed(2))}
                    className="flex-1 py-1.5 text-xs rounded-lg bg-white/5 text-gray-400 hover:bg-white/10 transition-colors"
                  >
                    +5%
                  </button>
                </div>
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 py-3 rounded-xl border border-white/10 text-gray-300 hover:bg-white/5 transition-colors"
                >
                  取消
                </button>
                <button
                  onClick={handleAddAlert}
                  disabled={!targetPrice || parseFloat(targetPrice) <= 0}
                  className="flex-1 py-3 rounded-xl btn-gold font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  创建提醒
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </motion.div>
  );
};

export default Alerts;
