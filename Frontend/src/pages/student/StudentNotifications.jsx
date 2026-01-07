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
  HiChatAlt2,
  HiUser,
  HiLogout,
  HiAcademicCap,
  HiTrash,
  HiDownload,
  HiSparkles,
  HiChevronLeft,
  HiChevronRight,
} from "react-icons/hi";
import notificationService from "../../services/notificationService";
import NotificationDropdown from "../../components/NotificationDropdown";
import UserAvatar from "../../components/UserAvatar";
import Footer from "../../components/Footer";
import AIAssistantBubble from "../../components/AIAssistantBubble";
import "./StudentDashboard.css";

export default function StudentNotifications() {
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [user, setUser] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [filter, setFilter] = useState("all"); // all, unread, read
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const notificationsPerPage = 6;

  const menuItems = [
    { id: "home", label: "Accueil", icon: HiHome, path: "/etudiant" },
    { id: "courses", label: "Mes Cours", icon: HiBookOpen, path: "/etudiant/courses" },
    { id: "quiz", label: "Quiz", icon: HiClipboardList, path: "/etudiant/quiz" },
    { id: "todos", label: "To-Do Liste", icon: HiCheckCircle, path: "/etudiant/todos" },
    { id: "messages", label: "Messagerie", icon: HiChatAlt2, path: "/etudiant/messages" },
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

  const getFullName = () => {
    if (!user) return "Étudiant";
    return `${user.first_name || ""} ${user.last_name || ""}`.trim() || "Étudiant";
  };

  const getEmail = () => user?.email || "etudiant@edunova.tn";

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

  const handleMenuClick = (item) => {
    setSidebarOpen(false);
    if (item.path) {
      navigate(item.path);
    }
  };

  return (
    <div className={`student-dashboard-wrapper ${sidebarOpen ? "sidebar-active" : ""}`}>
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
          {menuItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                className="sidebar-nav-item"
                onClick={() => handleMenuClick(item)}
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
          <button className="sidebar-nav-item" onClick={() => { setSidebarOpen(false); navigate("/etudiant/ask"); }}>
            <HiSparkles className="sidebar-nav-icon" />
            <span>Assistant IA</span>
          </button>
          <button className="sidebar-nav-item" onClick={() => { setSidebarOpen(false); navigate("/etudiant/downloads"); }}>
            <HiDownload className="sidebar-nav-icon" />
            <span>Mes téléchargements</span>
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
                    <button className="profile-dropdown-item" onClick={() => { setProfileMenuOpen(false); navigate("/profile/student"); }}>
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
            <div className="page-header" style={{ marginBottom: "1.5rem" }}>
              <div>
                <h1 className="page-main-title" style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
                  <HiBell style={{ color: "#7c3aed" }} />
                  Notifications
                </h1>
                <p className="page-main-subtitle" style={{ color: "#64748b", marginTop: "0.25rem" }}>
                  {unreadCount > 0 ? `${unreadCount} notification${unreadCount > 1 ? 's' : ''} non lue${unreadCount > 1 ? 's' : ''}` : 'Toutes vos notifications sont lues'}
                </p>
              </div>
              {unreadCount > 0 && (
                <button 
                  onClick={markAllAsRead} 
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "0.5rem",
                    padding: "0.75rem 1.25rem",
                    background: "linear-gradient(135deg, #10b981 0%, #34d399 100%)",
                    border: "none",
                    borderRadius: "12px",
                    color: "white",
                    cursor: "pointer",
                    fontWeight: "600",
                    fontSize: "0.9rem",
                    transition: "all 0.2s",
                    boxShadow: "0 2px 8px rgba(16, 185, 129, 0.3)"
                  }}
                >
                  <HiCheckCircle /> Tout marquer comme lu
                </button>
              )}
            </div>

            {/* Filtres */}
            <div style={{ 
              display: "flex", 
              gap: "0.75rem", 
              marginBottom: "1.5rem",
              flexWrap: "wrap"
            }}>
              <button
                onClick={() => setFilter("all")}
                style={{
                  padding: "0.5rem 1rem",
                  borderRadius: "8px",
                  border: filter === "all" ? "2px solid #7c3aed" : "1px solid #e2e8f0",
                  background: filter === "all" ? "#f5f3ff" : "white",
                  color: filter === "all" ? "#7c3aed" : "#64748b",
                  cursor: "pointer",
                  fontWeight: "500",
                  transition: "all 0.2s"
                }}
              >
                Toutes ({notifications.length})
              </button>
              <button
                onClick={() => setFilter("unread")}
                style={{
                  padding: "0.5rem 1rem",
                  borderRadius: "8px",
                  border: filter === "unread" ? "2px solid #7c3aed" : "1px solid #e2e8f0",
                  background: filter === "unread" ? "#f5f3ff" : "white",
                  color: filter === "unread" ? "#7c3aed" : "#64748b",
                  cursor: "pointer",
                  fontWeight: "500",
                  transition: "all 0.2s"
                }}
              >
                Non lues ({unreadCount})
              </button>
              <button
                onClick={() => setFilter("read")}
                style={{
                  padding: "0.5rem 1rem",
                  borderRadius: "8px",
                  border: filter === "read" ? "2px solid #7c3aed" : "1px solid #e2e8f0",
                  background: filter === "read" ? "#f5f3ff" : "white",
                  color: filter === "read" ? "#7c3aed" : "#64748b",
                  cursor: "pointer",
                  fontWeight: "500",
                  transition: "all 0.2s"
                }}
              >
                Lues ({notifications.length - unreadCount})
              </button>
            </div>

            {loading ? (
              <div className="student-content-card" style={{ textAlign: "center", padding: "3rem" }}>
                <div style={{ 
                  width: "40px", 
                  height: "40px", 
                  border: "3px solid #e2e8f0", 
                  borderTop: "3px solid #7c3aed", 
                  borderRadius: "50%", 
                  animation: "spin 1s linear infinite",
                  margin: "0 auto 1rem"
                }} />
                <p style={{ color: "#64748b" }}>Chargement...</p>
              </div>
            ) : filteredNotifications.length === 0 ? (
              <div className="student-content-card" style={{ textAlign: "center", padding: "4rem" }}>
                <HiBell style={{ fontSize: "4rem", color: "#d1d5db", marginBottom: "1rem" }} />
                <p style={{ color: "#64748b", fontSize: "1.1rem" }}>
                  {filter === "unread" ? "Aucune notification non lue" : 
                   filter === "read" ? "Aucune notification lue" : 
                   "Aucune notification"}
                </p>
              </div>
            ) : (
              <>
                <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                  {currentNotifications.map((notif) => (
                    <div
                      key={notif.id}
                      className="student-content-card"
                      style={{
                        display: "flex",
                        alignItems: "flex-start",
                        gap: "1rem",
                        padding: "1.25rem",
                        border: !notif.read ? "2px solid #7c3aed" : "1px solid #e2e8f0",
                        background: !notif.read ? "#fefbff" : "white",
                        position: "relative"
                      }}
                    >
                      {!notif.read && (
                        <div style={{
                          position: "absolute",
                          top: "1rem",
                          left: "1rem",
                          width: "8px",
                          height: "8px",
                          background: "#7c3aed",
                          borderRadius: "50%"
                        }} />
                      )}
                      
                      <div style={{ marginLeft: !notif.read ? "1rem" : "0" }}>
                        {getIcon(notif.type, notif.category)}
                      </div>
                      
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <h4 style={{ 
                          fontSize: "1rem", 
                          fontWeight: "600", 
                          color: "#1e293b", 
                          marginBottom: "0.5rem" 
                        }}>
                          {notif.title}
                        </h4>
                        <p style={{ 
                          color: "#475569", 
                          marginBottom: "0.75rem",
                          lineHeight: "1.5"
                        }}>
                          {notif.message}
                        </p>
                        <span style={{ 
                          display: "flex", 
                          alignItems: "center", 
                          gap: "0.25rem",
                          fontSize: "0.875rem", 
                          color: "#64748b" 
                        }}>
                          <HiClock /> {notif.time}
                        </span>
                      </div>
                      
                      <div style={{ display: "flex", gap: "0.5rem" }}>
                        {!notif.read && (
                          <button
                            onClick={() => markAsRead(notif.id)}
                            title="Marquer comme lu"
                            style={{
                              padding: "0.5rem",
                              background: "#10b981",
                              border: "none",
                              borderRadius: "6px",
                              color: "white",
                              cursor: "pointer",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              transition: "all 0.2s"
                            }}
                          >
                            <HiCheckCircle />
                          </button>
                        )}
                        <button
                          onClick={() => deleteNotification(notif.id)}
                          title="Supprimer"
                          style={{
                            padding: "0.5rem",
                            background: "#ef4444",
                            border: "none",
                            borderRadius: "6px",
                            color: "white",
                            cursor: "pointer",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            transition: "all 0.2s"
                          }}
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