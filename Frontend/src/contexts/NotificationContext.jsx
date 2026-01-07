import { createContext, useContext, useState, useEffect, useCallback } from "react";
import notificationService from "../services/notificationService";

// Créer le contexte
const NotificationContext = createContext(null);

// Provider des notifications
export function NotificationProvider({ children }) {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [lastFetch, setLastFetch] = useState(null);

  // S'abonner aux mises à jour du service
  useEffect(() => {
    const unsubscribe = notificationService.subscribe(({ notifications, unreadCount }) => {
      setNotifications(notifications);
      setUnreadCount(unreadCount);
      setLastFetch(new Date());
    });

    return () => unsubscribe();
  }, []);

  // Rafraîchir les notifications
  const refresh = useCallback(async () => {
    setLoading(true);
    await notificationService.refresh();
    setLoading(false);
  }, []);

  // Marquer une notification comme lue
  const markAsRead = useCallback(async (notificationId) => {
    await notificationService.markAsRead(notificationId);
  }, []);

  // Marquer toutes les notifications comme lues
  const markAllAsRead = useCallback(async () => {
    await notificationService.markAllAsRead();
  }, []);

  // Supprimer une notification
  const deleteNotification = useCallback(async (notificationId) => {
    await notificationService.deleteNotification(notificationId);
  }, []);

  const value = {
    notifications,
    unreadCount,
    loading,
    lastFetch,
    refresh,
    markAsRead,
    markAllAsRead,
    deleteNotification
  };

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  );
}

// Hook personnalisé pour utiliser le contexte
export function useNotifications() {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error("useNotifications must be used within a NotificationProvider");
  }
  return context;
}

export default NotificationContext;
