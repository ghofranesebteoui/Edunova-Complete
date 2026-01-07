import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import {
  HiMenu,
  HiHome,
  HiBookOpen,
  HiClipboardList,
  HiCheckCircle,
  HiChatAlt2,
  HiBell,
  HiUser,
  HiX,
  HiLogout,
  HiAcademicCap,
  HiDocumentText,
  HiSearch,
  HiFilter,
  HiClock,
  HiDownload,
  HiSparkles,
} from "react-icons/hi";
import InstantMessaging from "../../components/InstantMessaging";
import NotificationDropdown from "../../components/NotificationDropdown";
import UserAvatar from "../../components/UserAvatar";
import Footer from "../../components/Footer";
import AIAssistantBubble from "../../components/AIAssistantBubble";
import "./StudentDashboard.css";

export default function StudentMessaging({ handleLogout = () => {} }) {
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [activeMenu, setActiveMenu] = useState("messages");
  const [user, setUser] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterUnread, setFilterUnread] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);
  const [recentSearches, setRecentSearches] = useState([
    "Prof. Marie Martin",
    "Prof. Ahmed Ben Ali",
  ]);
  const [stats, setStats] = useState({
    totalConversations: 0,
    unreadMessages: 0,
    todayMessages: 0,
  });

  // Référence pour accéder aux fonctions du composant InstantMessaging
  const messagingRef = useRef();

  useEffect(() => {
    const loadUserProfile = async () => {
      // Charger depuis localStorage d'abord
      const storedUser = localStorage.getItem("user");
      if (storedUser) {
        try {
          setUser(JSON.parse(storedUser));
        } catch (err) {
          console.error("Erreur parsing user", err);
        }
      }

      // Charger le profil complet depuis l'API pour obtenir profile_image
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
            // Mettre à jour l'utilisateur avec les données du profil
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

    // Simuler le chargement des statistiques
    setStats({
      totalConversations: 8,
      unreadMessages: 2,
      todayMessages: 5,
    });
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
    handleLogout();
    navigate("/login");
  };

  const getFullName = () => {
    if (!user) return "Étudiant";
    return `${user.first_name || ""} ${user.last_name || ""}`.trim() || "Étudiant";
  };

  const getEmail = () => user?.email || "etudiant@edunova.tn";

  const handleSearchChange = (e) => {
    const query = e.target.value;
    setSearchQuery(query);
    // Appliquer la recherche en temps réel
    if (messagingRef.current && messagingRef.current.searchConversations) {
      messagingRef.current.searchConversations(query);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      if (!recentSearches.includes(searchQuery.trim())) {
        setRecentSearches([searchQuery.trim(), ...recentSearches.slice(0, 4)]);
      }
      // Appliquer la recherche
      if (messagingRef.current && messagingRef.current.searchConversations) {
        messagingRef.current.searchConversations(searchQuery.trim());
      }
      setSearchFocused(false);
    }
  };

  const handleRecentSearchClick = (search) => {
    setSearchQuery(search);
    setSearchFocused(false);
    // Appliquer la recherche récente
    if (messagingRef.current && messagingRef.current.searchConversations) {
      messagingRef.current.searchConversations(search);
    }
  };

  const clearSearch = () => {
    setSearchQuery("");
    setSearchFocused(false);
    // Réinitialiser la recherche
    if (messagingRef.current && messagingRef.current.searchConversations) {
      messagingRef.current.searchConversations("");
    }
  };

  const clearRecentSearches = () => {
    setRecentSearches([]);
  };

  const handleContactAdmin = async () => {
    try {
      console.log("🔄 Déclenchement contact admin depuis header...");
      // Appeler la fonction du composant InstantMessaging
      if (messagingRef.current && messagingRef.current.contactAdmin) {
        await messagingRef.current.contactAdmin();
      } else {
        console.error("❌ Référence InstantMessaging non disponible");
      }
    } catch (error) {
      console.error("❌ Erreur contact admin depuis header:", error);
    }
  };

  const menuItems = [
    { id: "home", label: "Accueil", icon: HiHome, path: "/etudiant" },
    { id: "courses", label: "Mes Cours", icon: HiBookOpen, path: "/etudiant/courses" },
    { id: "quiz", label: "Quiz", icon: HiClipboardList, path: "/etudiant/quiz" },
    { id: "todos", label: "To-Do Liste", icon: HiCheckCircle, path: "/etudiant/todos" },
    { id: "messages", label: "Messagerie", icon: HiChatAlt2, path: "/etudiant/messages" },
  ];

  const handleMenuClick = (item) => {
    setActiveMenu(item.id);
    setSidebarOpen(false);
    if (item.path) {
      navigate(item.path);
    }
  };

  return (
    <div className={`student-dashboard-wrapper ${sidebarOpen ? "sidebar-active" : ""}`}>
      {sidebarOpen && <div className="sidebar-overlay" onClick={() => setSidebarOpen(false)} />}

      {/* SIDEBAR GAUCHE */}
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
                className={`sidebar-nav-item ${activeMenu === item.id ? "active" : ""}`}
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

        {/* MAIN CONTENT */}
        <main className="student-main-content">
          <div className="student-container">
            <div className="page-header" style={{ marginBottom: "1.5rem" }}>
              <div className="page-header-left">
                <h1 className="page-main-title" style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
                  <HiChatAlt2 style={{ color: "#7c3aed" }} />
                  Messagerie
                </h1>
                <p className="page-main-subtitle" style={{ color: "#64748b", marginTop: "0.25rem" }}>
                  Communiquez avec vos enseignants en temps réel
                </p>
              </div>
              <div className="page-header-actions">
                <button
                  onClick={handleContactAdmin}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    padding: '0.75rem 1.25rem',
                    background: 'linear-gradient(135deg, #10b981 0%, #34d399 100%)',
                    border: 'none',
                    borderRadius: '12px',
                    color: 'white',
                    cursor: 'pointer',
                    fontWeight: '600',
                    fontSize: '0.9rem',
                    transition: 'all 0.2s',
                    boxShadow: '0 2px 8px rgba(16, 185, 129, 0.3)'
                  }}
                  onMouseEnter={(e) => {
                    e.target.style.transform = 'translateY(-1px)';
                    e.target.style.boxShadow = '0 4px 12px rgba(16, 185, 129, 0.4)';
                  }}
                  onMouseLeave={(e) => {
                    e.target.style.transform = 'translateY(0)';
                    e.target.style.boxShadow = '0 2px 8px rgba(16, 185, 129, 0.3)';
                  }}
                >
                  <HiUser />
                  Contacter Admin
                </button>
              </div>
            </div>

            {/* STATISTIQUES MESSAGERIE */}
            <div style={{ 
              display: "grid", 
              gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", 
              gap: "1rem", 
              marginBottom: "1.5rem" 
            }}>
              <div className="student-content-card" style={{ 
                display: "flex", 
                alignItems: "center", 
                gap: "1rem", 
                padding: "1rem 1.5rem" 
              }}>
                <div style={{ 
                  background: "linear-gradient(135deg, #7c3aed 0%, #a855f7 100%)", 
                  borderRadius: "12px", 
                  padding: "0.75rem",
                  color: "white"
                }}>
                  <HiChatAlt2 size={24} />
                </div>
                <div>
                  <span style={{ fontSize: "0.875rem", color: "#64748b" }}>Conversations</span>
                  <p style={{ fontSize: "1.5rem", fontWeight: "700", color: "#1e293b" }}>{stats.totalConversations}</p>
                </div>
              </div>
              <div className="student-content-card" style={{ 
                display: "flex", 
                alignItems: "center", 
                gap: "1rem", 
                padding: "1rem 1.5rem" 
              }}>
                <div style={{ 
                  background: "linear-gradient(135deg, #f59e0b 0%, #fbbf24 100%)", 
                  borderRadius: "12px", 
                  padding: "0.75rem",
                  color: "white"
                }}>
                  <HiBell size={24} />
                </div>
                <div>
                  <span style={{ fontSize: "0.875rem", color: "#64748b" }}>Non lus</span>
                  <p style={{ fontSize: "1.5rem", fontWeight: "700", color: "#1e293b" }}>{stats.unreadMessages}</p>
                </div>
              </div>
              <div className="student-content-card" style={{ 
                display: "flex", 
                alignItems: "center", 
                gap: "1rem", 
                padding: "1rem 1.5rem" 
              }}>
                <div style={{ 
                  background: "linear-gradient(135deg, #10b981 0%, #34d399 100%)", 
                  borderRadius: "12px", 
                  padding: "0.75rem",
                  color: "white"
                }}>
                  <HiClock size={24} />
                </div>
                <div>
                  <span style={{ fontSize: "0.875rem", color: "#64748b" }}>Aujourd'hui</span>
                  <p style={{ fontSize: "1.5rem", fontWeight: "700", color: "#1e293b" }}>{stats.todayMessages}</p>
                </div>
              </div>
            </div>

            {/* BARRE DE RECHERCHE ET FILTRES */}
            <div style={{ 
              display: "flex", 
              gap: "1rem", 
              marginBottom: "1.5rem",
              flexWrap: "wrap"
            }}>
              <form 
                onSubmit={handleSearchSubmit} 
                style={{ 
                  flex: 1, 
                  minWidth: "250px",
                  position: "relative"
                }}
              >
                <div style={{ position: "relative" }}>
                  <HiSearch style={{ 
                    position: "absolute", 
                    left: "1rem", 
                    top: "50%", 
                    transform: "translateY(-50%)",
                    color: "#94a3b8"
                  }} />
                  <input
                    type="text"
                    placeholder="Rechercher une conversation..."
                    value={searchQuery}
                    onChange={handleSearchChange}
                    onFocus={() => setSearchFocused(true)}
                    onBlur={() => setTimeout(() => setSearchFocused(false), 200)}
                    style={{
                      width: "100%",
                      padding: "0.75rem 2.5rem 0.75rem 2.5rem",
                      borderRadius: "12px",
                      border: "1px solid #e2e8f0",
                      fontSize: "0.95rem",
                      outline: "none",
                      transition: "all 0.2s"
                    }}
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={clearSearch}
                      style={{
                        position: "absolute",
                        right: "1rem",
                        top: "50%",
                        transform: "translateY(-50%)",
                        background: "none",
                        border: "none",
                        cursor: "pointer",
                        color: "#94a3b8"
                      }}
                    >
                      <HiX />
                    </button>
                  )}
                </div>
              </form>
              
              <button
                onClick={() => {
                  const newFilterState = !filterUnread;
                  setFilterUnread(newFilterState);
                  if (messagingRef.current && messagingRef.current.filterByUnread) {
                    messagingRef.current.filterByUnread(newFilterState);
                  }
                }}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "0.5rem",
                  padding: "0.75rem 1.25rem",
                  borderRadius: "12px",
                  border: filterUnread ? "2px solid #7c3aed" : "1px solid #e2e8f0",
                  background: filterUnread ? "#f5f3ff" : "white",
                  color: filterUnread ? "#7c3aed" : "#64748b",
                  cursor: "pointer",
                  fontWeight: "500",
                  transition: "all 0.2s"
                }}
              >
                <HiFilter />
                Non lus
              </button>
            </div>

            {/* MESSAGERIE */}
            <div className="student-content-card" style={{ padding: 0, overflow: "hidden" }}>
              <InstantMessaging ref={messagingRef} user={user} onContactAdmin={handleContactAdmin} />
            </div>

            {/* CONSEILS */}
            <div className="student-content-card" style={{ marginTop: "1.5rem" }}>
              <h3 style={{ 
                fontSize: "1.1rem", 
                fontWeight: "600", 
                marginBottom: "1rem",
                display: "flex",
                alignItems: "center",
                gap: "0.5rem"
              }}>
                💡 Conseils pour une bonne communication
              </h3>
              <div style={{ 
                display: "grid", 
                gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", 
                gap: "1rem" 
              }}>
                <div style={{ 
                  display: "flex", 
                  alignItems: "flex-start", 
                  gap: "0.75rem",
                  padding: "0.75rem",
                  background: "#f8fafc",
                  borderRadius: "8px"
                }}>
                  <span style={{ fontSize: "1.25rem" }}>📝</span>
                  <p style={{ fontSize: "0.9rem", color: "#475569" }}>Posez des questions claires et précises</p>
                </div>
                <div style={{ 
                  display: "flex", 
                  alignItems: "flex-start", 
                  gap: "0.75rem",
                  padding: "0.75rem",
                  background: "#f8fafc",
                  borderRadius: "8px"
                }}>
                  <span style={{ fontSize: "1.25rem" }}>🙏</span>
                  <p style={{ fontSize: "0.9rem", color: "#475569" }}>Soyez poli et respectueux</p>
                </div>
                <div style={{ 
                  display: "flex", 
                  alignItems: "flex-start", 
                  gap: "0.75rem",
                  padding: "0.75rem",
                  background: "#f8fafc",
                  borderRadius: "8px"
                }}>
                  <span style={{ fontSize: "1.25rem" }}>⏰</span>
                  <p style={{ fontSize: "0.9rem", color: "#475569" }}>Respectez les heures de bureau</p>
                </div>
                <div style={{ 
                  display: "flex", 
                  alignItems: "flex-start", 
                  gap: "0.75rem",
                  padding: "0.75rem",
                  background: "#f8fafc",
                  borderRadius: "8px"
                }}>
                  <span style={{ fontSize: "1.25rem" }}>📚</span>
                  <p style={{ fontSize: "0.9rem", color: "#475569" }}>Consultez d'abord les ressources du cours</p>
                </div>
              </div>
            </div>
          </div>
        </main>
        
        {/* FOOTER */}
        <Footer />
      </div>
      
      {/* AI Assistant Bubble */}
      <AIAssistantBubble />
    </div>
  );
}
