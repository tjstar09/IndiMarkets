/**
 * Alert Store
 * Manages price alerts, technical alerts, and notifications
 */

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { v4 as uuidv4 } from 'uuid';
import type { Alert, AlertTrigger, AlertNotification } from '../types/alert';

interface AlertState {
  alerts: Alert[];
  notifications: AlertNotification[];
  isChecking: boolean;
  checkInterval: number;
  
  // Actions
  createAlert: (alert: Omit<Alert, 'id' | 'createdAt' | 'updatedAt' | 'triggeredAt'>) => string;
  updateAlert: (id: string, updates: Partial<Alert>) => void;
  deleteAlert: (id: string) => void;
  toggleAlert: (id: string) => void;
  triggerAlert: (id: string, trigger: AlertTrigger) => void;
  dismissNotification: (id: string) => void;
  clearNotifications: () => void;
  setCheckInterval: (interval: number) => void;
  setIsChecking: (checking: boolean) => void;
  reset: () => void;
}

const initialState = {
  alerts: [] as Alert[],
  notifications: [] as AlertNotification[],
  isChecking: false,
  checkInterval: 60000, // 1 minute
};

export const useAlertStore = create<AlertState>()(
  persist(
    (set) => ({
      ...initialState,
      
      createAlert: (alert) => {
        const id = uuidv4();
        const newAlert: Alert = {
          ...alert,
          id,
          createdAt: Date.now(),
          updatedAt: Date.now(),
          isActive: true,
        };
        set((state) => ({ alerts: [...state.alerts, newAlert] }));
        return id;
      },
      
      updateAlert: (id, updates) => set((state) => ({
        alerts: state.alerts.map((a) => 
          a.id === id ? { ...a, ...updates, updatedAt: Date.now() } : a
        ),
      })),
      
      deleteAlert: (id) => set((state) => ({
        alerts: state.alerts.filter((a) => a.id !== id),
      })),
      
      toggleAlert: (id) => set((state) => ({
        alerts: state.alerts.map((a) => 
          a.id === id ? { ...a, isActive: !a.isActive, updatedAt: Date.now() } : a
        ),
      })),
      
      triggerAlert: (id, trigger) => set((state) => {
        const alert = state.alerts.find((a) => a.id === id);
        if (!alert) return state;
        
        const notification: AlertNotification = {
          id: uuidv4(),
          alertId: id,
          triggerId: trigger.id,
          type: 'triggered',
          title: `${alert.symbol} Alert Triggered`,
          message: `${alert.symbol} ${alert.condition.type} ${alert.condition.value ?? ''}`,
          priority: alert.priority === 'critical' ? 'urgent' : alert.priority,
          read: false,
          archived: false,
          createdAt: Date.now(),
        };
        
        return {
          alerts: state.alerts.map((a) => 
            a.id === id ? { ...a, triggeredAt: Date.now(), isActive: false, triggered: true } : a
          ),
          notifications: [notification, ...state.notifications].slice(0, 100),
        };
      }),
      
      dismissNotification: (id) => set((state) => ({
        notifications: state.notifications.map((n) => 
          n.id === id ? { ...n, read: true, readAt: Date.now() } : n
        ),
      })),
      
      clearNotifications: () => set({ notifications: [] }),
      
      setCheckInterval: (interval) => set({ checkInterval: interval }),
      setIsChecking: (isChecking) => set({ isChecking }),
      
      reset: () => set(initialState),
    }),
    {
      name: 'indimarkets-alerts',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        alerts: state.alerts,
        checkInterval: state.checkInterval,
      }),
    }
  )
);

export default useAlertStore;
