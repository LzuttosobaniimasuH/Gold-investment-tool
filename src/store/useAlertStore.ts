import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Alert, AlertType } from '@/types';
import { mockAlerts } from '@/data/mockData';
import { generateId } from '@/utils/format';

interface AlertState {
  alerts: Alert[];
  addAlert: (type: AlertType, targetPrice: number) => void;
  removeAlert: (id: string) => void;
  toggleAlert: (id: string) => void;
  checkAlerts: (currentPrice: number) => Alert[];
}

export const useAlertStore = create<AlertState>()(
  persist(
    (set, get) => ({
      alerts: mockAlerts,

      addAlert: (type: AlertType, targetPrice: number) => {
        const newAlert: Alert = {
          id: generateId(),
          type,
          targetPrice,
          isActive: true,
          createdAt: new Date().toLocaleString('zh-CN'),
        };
        set((state) => ({ alerts: [newAlert, ...state.alerts] }));
      },

      removeAlert: (id: string) => {
        set((state) => ({
          alerts: state.alerts.filter((a) => a.id !== id),
        }));
      },

      toggleAlert: (id: string) => {
        set((state) => ({
          alerts: state.alerts.map((a) =>
            a.id === id ? { ...a, isActive: !a.isActive } : a
          ),
        }));
      },

      checkAlerts: (currentPrice: number): Alert[] => {
        const { alerts } = get();
        const triggered: Alert[] = [];

        alerts.forEach((alert) => {
          if (!alert.isActive || alert.triggeredAt) return;

          let shouldTrigger = false;
          switch (alert.type) {
            case 'price_above':
              shouldTrigger = currentPrice >= alert.targetPrice;
              break;
            case 'price_below':
              shouldTrigger = currentPrice <= alert.targetPrice;
              break;
            default:
              break;
          }

          if (shouldTrigger) {
            triggered.push(alert);
          }
        });

        return triggered;
      },
    }),
    {
      name: 'alert-storage',
    }
  )
);
