import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import {
  HiBell,
  HiX,
  HiCheckCircle,
  HiExclamationCircle,
  HiInformationCircle,
  HiClock,
  HiRefresh,
  HiAcademicCap,
  HiBookOpen,
  HiClipboardList,
  HiChatAlt2,
  HiCalendar,
} from "react-icons/hi";
import notificationService from "../services/notificationService";
import "./NotificationDropdown.css";

export default function NotificationDropdown() {
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [lastFetch, setLastFetch] = useState(null);
  const dropdownRef = useRef(null);

  // Récupérer le rôle de l'utilisateur
  const getUserRole = () => {
    try {
      const user = JSON.parse(localStorage.getItem("user") || "{}");
      return user.role || "etudiant";
    } catch {
      return "etudiant";
    }
  };

  // S'abonner au service de notifications centralisé
  useEffect(() => {
    const unsubscribe = notificationService.subscribe(({ notifications, unreadCount }) => {
      setNotifications(notifications);
      setUnreadCount(unreadCount);
      setLastFetch(new Date());
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // Fonction pour rafraîchir les notifications
  const fetchNotifications = async (showLoading = true) => {
    if (showLoading) setLoading(true);
    await notificationService.refresh();
  };

  // Fermer le dropdown si on clique à l'extérieur
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Rafraîchir quand le dropdown s'ouvre
  useEffect(() => {
    if (isOpen) {
      fetchNotifications(false);
    }
  }, [isOpen]);

  const getDemoNotifications = () => {
    const role = getUserRole();
    
    if (role === "enseignant" || role === "teacher") {
      return [
        {
          id: 1,
          type: "success",
          category: "quiz",
          title: "Quiz complété",
          message: "L'étudiant Ahmed Ben Ali a terminé le quiz 'Introduction à React' avec 85%",
          time: "Il y a 5 minutes",
          read: false
        },
        {
          id: 2,
          type: "info",
          category: "message",
          title: "Nouveau message",
          message: "Vous avez reçu un nouveau message de Sarah Trabelsi",
          time: "Il y a 1 heure",
          read: false
        },
        {
          id: 3,
          type: "warning",
          category: "course",
          title: "Rappel de cours",
          message: "Rappel: Cours de JavaScript prévu demain à 10h00",
          time: "Il y a 2 heures",
          read: false
        },
        {
          id: 4,
          type: "info",
          category: "course",
          title: "Cours publié",
          message: "Le cours 'Node.js Avancé' a été publié avec succès",
          time: "Il y a 1 jour",
          read: true
        }
      ];
    } else {
      return [
        {
          id: 1,
          type: "info",
          category: "course",
          title: "Nouveau contenu disponible",
          message: "Un nouveau module a été ajouté au cours 'React Avancé'",
          time: "Il y a 10 minutes",
          read: false
        },
        {
          id: 2,
          type: "warning",
          category: "assignment",
          title: "Devoir à rendre",
          message: "Le devoir 'Projet JavaScript' doit être rendu dans 2 jours",
          time: "Il y a 30 minutes",
          read: false
        },
        {
          id: 3,
          type: "success",
          category: "quiz",
          title: "Résultat de quiz",
          message: "Vous avez obtenu 90% au quiz 'HTML & CSS Basics'",
          time: "Il y a 2 heures",
          read: false
        },
        {
          id: 4,
          type: "info",
          category: "message",
          title: "Message de l'enseignant",
          message: "Prof. Mohamed vous a envoyé un message",
          time: "Il y a 5 heures",
          read: true
        },
        {
          id: 5,
          type: "info",
          category: "calendar",
          title: "Examen programmé",
          message: "Examen final de JavaScript le 15 janvier à 09h00",
          time: "Il y a 1 jour",
          read: true
        }
      ];
    }
  };

  const getIcon = (type, category) => {
    // Icône basée sur la catégorie si disponible
    if (category) {
      switch (category) {
        case "quiz":
          return <HiClipboardList className="notif-icon quiz" />;
        case "course":
          return <HiBookOpen className="notif-icon course" />;
        case "message":
          return <HiChatAlt2 className="notif-icon message" />;
        case "assignment":
          return <HiAcademicCap className="notif-icon assignment" />;
        case "calendar":
          return <HiCalendar className="notif-icon calendar" />;
        default:
          break;
      }
    }
    
    // Fallback basé sur le type
    switch (type) {
      case "success":
        return <HiCheckCircle className="notif-icon success" />;
      case "warning":
        return <HiExclamationCircle className="notif-icon warning" />;
      case "info":
      default:
        return <HiInformationCircle className="notif-icon info" />;
    }
  };

  const markAsRead = async (notificationId) => {
    await notificationService.markAsRead(notificationId);
  };

  const markAllAsRead = async () => {
    await notificationService.markAllAsRead();
  };

  const deleteNotification = async (notificationId) => {
    await notificationService.deleteNotification(notificationId);
  };

  const getNotificationRoute = () => {
    const role = getUserRole();
    if (role === "enseignant" || role === "teacher") {
      return "/enseignant/notifications";
    } else if (role === "admin") {
      return "/admin/notifications";
    }
    return "/etudiant/notifications";
  };

  return (
    <div className="notification-dropdown-container" ref={dropdownRef}>
      <button
        className="header-icon-btn notification-bell-btn"
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Notifications"
      >
        <HiBell />
        {unreadCount > 0 && (
          <span className="notification-badge">{unreadCount > 9 ? "9+" : unreadCount}</span>
        )}
      </button>

      {isOpen && (
        <div className="notification-dropdown">
          <div className="notification-dropdown-header">
            <h3>Notifications</h3>
            <div className="notification-header-actions">
              <button
                className="refresh-btn"
                onClick={() => fetchNotifications()}
                disabled={loading}
                title="Rafraîchir"
              >
                <HiRefresh className={loading ? "spinning" : ""} />
              </button>
              {unreadCount > 0 && (
                <button className="mark-all-read-btn" onClick={markAllAsRead}>
                  Tout marquer lu
                </button>
              )}
            </div>
          </div>

          <div className="notification-list">
            {loading && notifications.length === 0 ? (
              <div className="notification-loading">
                <div className="loading-spinner"></div>
                <p>Chargement...</p>
              </div>
            ) : notifications.length === 0 ? (
              <div className="no-notifications">
                <HiBell className="empty-icon" />
                <p>Aucune notification</p>
                <span>Vous êtes à jour !</span>
              </div>
            ) : (
              notifications.map((notif) => (
                <div
                  key={notif.id}
                  className={`notification-item ${!notif.read ? "unread" : ""}`}
                  onClick={() => !notif.read && markAsRead(notif.id)}
                >
                  {!notif.read && <div className="unread-indicator" />}
                  <div className="notification-icon-wrapper">
                    {getIcon(notif.type, notif.category)}
                  </div>
                  <div className="notification-content">
                    <h4>{notif.title}</h4>
                    <p>{notif.message}</p>
                    <span className="notification-time">
                      <HiClock /> {notif.time}
                    </span>
                  </div>
                  <button
                    className="delete-notification-btn"
                    onClick={(e) => {
                      e.stopPropagation();
                      deleteNotification(notif.id);
                    }}
                    title="Supprimer"
                  >
                    <HiX />
                  </button>
                </div>
              ))
            )}
          </div>

          {notifications.length > 0 && (
            <div className="notification-dropdown-footer">
              {lastFetch && (
                <span className="last-update">
                  Mis à jour: {lastFetch.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                </span>
              )}
              <button 
                className="view-all-notifications-btn"
                onClick={() => {
                  setIsOpen(false);
                  navigate(getNotificationRoute());
                }}
              >
                Voir toutes les notifications
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
