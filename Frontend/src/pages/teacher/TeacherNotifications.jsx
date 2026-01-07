import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  HiBell,
  HiX,
  HiCheckCircle,
  HiExclamationCircle,
  HiInformationCircle,
  HiClock,
  HiMenu,
  HiHome,
  HiBookOpen,
  HiClipboardList,
  HiCalendar,
  HiChatAlt2,
  HiUser,
  HiLogout,
  HiAcademicCap,
  HiChartBar,
  HiDocumentText,
  HiTrash,
  HiChevronLeft,
  HiChevronRight,
  HiSparkles,
} from "react-icons/hi";
import notificationService from "../../services/notificationService";
import NotificationDropdown from "../../components/NotificationDropdown";
import UserAvatar from "../../components/UserAvatar";
import Footer from "../../components/Footer";
import AIAssistantBubble from "../../components/AIAssistantBubble";
import "./TeacherDashboard.css";
import "./TeacherNotifications.css";

export default function TeacherNotifications() {
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [user, setUser] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [filter, setFilter] = useState("all"); // all, unread, read
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const notificationsPerPage = 6;

  const teacherMenuItems = [
    { id: "home", label: "Accueil", icon: HiHome, path: "/enseignant/dashboard" },
    { id: "courses", label: "Mes Cours", icon: HiBookOpen, path: "/enseignant/courses" },
    { id: "assignments", label: "Quiz", icon: HiClipboardList, path: "/enseignant/assignments" },
    { id: "planning", label: "Sessions", icon: HiCalendar, path: "/enseignant/planning" },
    { id: "messaging", label: "Messagerie", icon: HiChatAlt2, path: "/enseignant/messaging" },
    { id: "statistics", label: "Statistiques", icon: HiChartBar, path: "/enseignant/statistics" },
    { id: "resources", label: "Ressources", icon: HiDocumentText, path: "/enseignant/resources" },
  ];

  useEffect(() => {
    const loadUserProfile = async () => {
      const storedUser = localStorage.getItem("user");
      if (storedUser) {
        try {
          setUser(JSON.parse(storedUser));
        } catch (err) {
          console.error("Erreur parsing user", err);
        }
      }

      try {
        const token = localStorage.getItem("token");
        if (token) {
          const response = await fetch("http://localhost:5000/api/profile/me", {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          });

          if (response.ok) {
            const profileData = await response.json();
            setUser(prevUser => ({
              ...prevUser,
              ...profileData,
              profile_image: profileData.profile_image
            }));
          }
        }
      } catch (error) {
        console.error("Erreur chargement profil:", error);
      }
    };

    loadUserProfile();
  }, []);

  useEffect(() => {
    // S'abonner aux notifications
    const unsubscribe = notificationService.subscribe(({ notifications: notifs }) => {
      setNotifications(notifs);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === "Escape") {
        setSidebarOpen(false);
        setProfileMenuOpen(false);
      }
    };
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, []);

  const toggleSidebar = () => setSidebarOpen(!sidebarOpen);
  const toggleProfileMenu = () => setProfileMenuOpen(!profileMenuOpen);

  const logoutAndRedirect = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    navigate("/login");
  };

  const getInitials = () => {
    if (!user) return "EN";
    return `${(user.first_name || "").charAt(0)}${(user.last_name || "").charAt(0)}`.toUpperCase();
  };

  const getFullName = () => {
    if (!user) return "Enseignant";
    return `${user.first_name || ""} ${user.last_name || ""}`.trim() || "Enseignant";
  };

  const getEmail = () => user?.email || "enseignant@edunova.tn";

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

  const filteredNotifications = notifications.filter(n => {
    if (filter === "unread") return !n.read;
    if (filter === "read") return n.read;
    return true;
  });

  // Calculs de pagination
  const totalPages = Math.ceil(filteredNotifications.length / notificationsPerPage);
  const startIndex = (currentPage - 1) * notificationsPerPage;
  const endIndex = startIndex + notificationsPerPage;
  const currentNotifications = filteredNotifications.slice(startIndex, endIndex);

  const unreadCount = notifications.filter(n => !n.read).length;

  // Réinitialiser la page quand le filtre change
  useEffect(() => {
    setCurrentPage(1);
  }, [filter]);

  const goToPage = (page) => {
    setCurrentPage(page);
  };

  const goToPreviousPage = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1);
    }
  };

  const goToNextPage = () => {
    if (currentPage < totalPages) {
      setCurrentPage(currentPage + 1);
    }
  };

  return (
    <div className={`teacher-dashboard-wrapper ${sidebarOpen ? "sidebar-active" : ""}`}>
      {sidebarOpen && <div className="sidebar-overlay" onClick={() => setSidebarOpen(false)} />}

      {/* SIDEBAR */}
      <aside className={`sidebar-drawer ${sidebarOpen ? "sidebar-open" : ""}`}>
        <div className="sidebar-header">
          <div className="logo">
            <div className="edunova-icon"><HiAcademicCap /></div>
            <span className="edunova-text">eduNova</span>
          </div>
          <button className="sidebar-close-btn" onClick={toggleSidebar}><HiX /></button>
        </div>

        <nav className="sidebar-nav">
          {teacherMenuItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                className="sidebar-nav-item"
                onClick={() => {
                  setSidebarOpen(false);
                  navigate(item.path);
                }}
              >
                <Icon className="sidebar-nav-icon" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Quick Actions */}
        <div className="sidebar-quick-actions">
          <div className="sidebar-section-title">Actions rapides</div>
          <button className="sidebar-nav-item" onClick={() => { setSidebarOpen(false); navigate("/enseignant/courses"); }}>
            <HiBookOpen className="sidebar-nav-icon" />
            <span>Mes Cours</span>
          </button>
          <button className="sidebar-nav-item" onClick={() => { setSidebarOpen(false); navigate("/enseignant/ai-assistant"); }}>
            <HiSparkles className="sidebar-nav-icon" />
            <span>Assistant IA</span>
          </button>
        </div>

        <div className="sidebar-footer">
          <button className="sidebar-nav-item logout-item" onClick={logoutAndRedirect}>
            <HiLogout className="sidebar-nav-icon" />
            <span>Déconnexion</span>
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT WRAPPER */}
      <div className="main-content-wrapper">
        {/* HEADER */}
        <header className="student-header">
          <div className="header-content">
            <div className="header-left">
              <button className="menu-toggle-btn" onClick={toggleSidebar}><HiMenu /></button>
              <div className="logo">
                <div className="edunova-icon"><HiAcademicCap /></div>
                <span className="edunova-text">eduNova</span>
              </div>
            </div>
            
            <div className="header-actions">
              <NotificationDropdown />
              
              <div className="header-user-menu">
                <UserAvatar
                  firstName={user?.first_name}
                  lastName={user?.last_name}
                  profileImage={user?.profile_image}
                  size={40}
                  className="header-user-avatar"
                  onClick={toggleProfileMenu}
                />
                {profileMenuOpen && (
                  <div className="header-profile-dropdown">
                    <div className="profile-dropdown-header">
                      <UserAvatar
                        firstName={user?.first_name}
                        lastName={user?.last_name}
                        profileImage={user?.profile_image}
                        size={48}
                        className="profile-dropdown-avatar"
                      />
                      <div>
                        <p className="profile-dropdown-name">{getFullName()}</p>
                        <p className="profile-dropdown-email">{getEmail()}</p>
                      </div>
                    </div>
                    <div className="profile-dropdown-divider" />
                    <button className="profile-dropdown-item" onClick={() => { setProfileMenuOpen(false); navigate("/profile/teacher"); }}>
                      <HiUser className="dropdown-icon" /> Mon Profil
                    </button>
                    <div className="profile-dropdown-divider" />
                    <button className="profile-dropdown-item logout-item" onClick={logoutAndRedirect}>
                      <HiLogout /> Déconnexion
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </header>

        {/* CONTENU PRINCIPAL */}
        <main className="student-main-content">
          <div className="student-container">
            <div className="page-header">
              <div>
                <h1 className="page-main-title">
                  <HiBell style={{ display: "inline", marginRight: "0.5rem" }} />
                  Notifications
                </h1>
                <p className="page-main-subtitle">
                  {unreadCount > 0 ? `${unreadCount} notification${unreadCount > 1 ? 's' : ''} non lue${unreadCount > 1 ? 's' : ''}` : 'Toutes vos notifications sont lues'}
                </p>
              </div>
              {unreadCount > 0 && (
                <button onClick={markAllAsRead} className="student-primary-btn">
                  <HiCheckCircle /> Tout marquer comme lu
                </button>
              )}
            </div>

            {/* Filtres */}
            <div style={{ display: "flex", gap: "0.75rem", marginBottom: "1.5rem" }}>
              <button
                onClick={() => setFilter("all")}
                className={`filter-btn ${filter === "all" ? "active" : ""}`}
              >
                Toutes ({notifications.length})
              </button>
              <button
                onClick={() => setFilter("unread")}
                className={`filter-btn ${filter === "unread" ? "active" : ""}`}
              >
                Non lues ({unreadCount})
              </button>
              <button
                onClick={() => setFilter("read")}
                className={`filter-btn ${filter === "read" ? "active" : ""}`}
              >
                Lues ({notifications.length - unreadCount})
              </button>
            </div>

            {loading ? (
              <p className="text-center py-12 text-gray-500">Chargement...</p>
            ) : filteredNotifications.length === 0 ? (
              <div className="student-content-card text-center py-16">
                <HiBell className="mx-auto text-6xl text-gray-300 mb-4" />
                <p className="text-gray-500 text-lg">Aucune notification</p>
              </div>
            ) : (
              <>
                <div className="notifications-full-list">
                  {currentNotifications.map((notif) => (
                    <div
                      key={notif.id}
                      className={`notification-full-item ${!notif.read ? "unread" : ""}`}
                    >
                      <div className="notification-full-content">
                        {getIcon(notif.type, notif.category)}
                        <div className="notification-full-text">
                          <h4>{notif.title}</h4>
                          <p>{notif.message}</p>
                          <span className="notification-full-time">
                            <HiClock /> {notif.time}
                          </span>
                        </div>
                      </div>
                      <div className="notification-full-actions">
                        {!notif.read && (
                          <button
                            className="notif-action-btn mark-read-btn"
                            onClick={() => markAsRead(notif.id)}
                            title="Marquer comme lu"
                          >
                            <HiCheckCircle />
                          </button>
                        )}
                        <button
                          className="notif-action-btn delete-btn"
                          onClick={() => deleteNotification(notif.id)}
                          title="Supprimer"
                        >
                          <HiTrash />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                  <div style={{
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                    gap: "1rem",
                    marginTop: "2rem",
                    padding: "1rem"
                  }}>
                    <button
                      onClick={goToPreviousPage}
                      disabled={currentPage === 1}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "0.5rem",
                        padding: "0.5rem 1rem",
                        background: currentPage === 1 ? "#f1f5f9" : "#7c3aed",
                        color: currentPage === 1 ? "#94a3b8" : "white",
                        border: "none",
                        borderRadius: "8px",
                        cursor: currentPage === 1 ? "not-allowed" : "pointer",
                        fontWeight: "500",
                        transition: "all 0.2s"
                      }}
                    >
                      <HiChevronLeft />
                      Précédent
                    </button>

                    <div style={{ display: "flex", gap: "0.5rem" }}>
                      {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                        <button
                          key={page}
                          onClick={() => goToPage(page)}
                          style={{
                            padding: "0.5rem 0.75rem",
                            background: currentPage === page ? "#7c3aed" : "white",
                            color: currentPage === page ? "white" : "#64748b",
                            border: currentPage === page ? "2px solid #7c3aed" : "1px solid #e2e8f0",
                            borderRadius: "8px",
                            cursor: "pointer",
                            fontWeight: currentPage === page ? "600" : "500",
                            transition: "all 0.2s",
                            minWidth: "40px"
                          }}
                          onMouseOver={(e) => {
                            if (currentPage !== page) {
                              e.target.style.background = "#f8fafc";
                              e.target.style.borderColor = "#7c3aed";
                            }
                          }}
                          onMouseOut={(e) => {
                            if (currentPage !== page) {
                              e.target.style.background = "white";
                              e.target.style.borderColor = "#e2e8f0";
                            }
                          }}
                        >
                          {page}
                        </button>
                      ))}
                    </div>

                    <button
                      onClick={goToNextPage}
                      disabled={currentPage === totalPages}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "0.5rem",
                        padding: "0.5rem 1rem",
                        background: currentPage === totalPages ? "#f1f5f9" : "#7c3aed",
                        color: currentPage === totalPages ? "#94a3b8" : "white",
                        border: "none",
                        borderRadius: "8px",
                        cursor: currentPage === totalPages ? "not-allowed" : "pointer",
                        fontWeight: "500",
                        transition: "all 0.2s"
                      }}
                    >
                      Suivant
                      <HiChevronRight />
                    </button>
                  </div>
                )}

                {/* Informations de pagination */}
                <div style={{
                  textAlign: "center",
                  color: "#64748b",
                  fontSize: "0.875rem",
                  marginTop: "1rem"
                }}>
                  Affichage de {startIndex + 1} à {Math.min(endIndex, filteredNotifications.length)} sur {filteredNotifications.length} notifications
                </div>
              </>
            )}
          </div>
        </main>

        {/* FOOTER */}
        <Footer />
        
        {/* AI Assistant Bubble */}
        <AIAssistantBubble />
      </div>
    </div>
  );
}
