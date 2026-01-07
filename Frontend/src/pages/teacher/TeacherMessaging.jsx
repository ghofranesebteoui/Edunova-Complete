import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import {
  HiMenu,
  HiHome,
  HiBookOpen,
  HiClipboardList,
  HiCalendar,
  HiChatAlt2,
  HiBell,
  HiUser,
  HiX,
  HiLogout,
  HiAcademicCap,
  HiChartBar,
  HiDocumentText,
  HiSearch,
  HiFilter,
  HiClock,
  HiSparkles,
} from "react-icons/hi";
import InstantMessaging from "../../components/InstantMessaging";
import NotificationDropdown from "../../components/NotificationDropdown";
import UserAvatar from "../../components/UserAvatar";
import Footer from "../../components/Footer";
import AIAssistantBubble from "../../components/AIAssistantBubble";
import "./TeacherDashboard.css";
import "./TeacherMessaging.css";

export default function TeacherMessaging({ handleLogout = () => {} }) {
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [activeMenu, setActiveMenu] = useState("messaging");
  const [user, setUser] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterUnread, setFilterUnread] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);
  const [recentSearches, setRecentSearches] = useState([
    "Ahmed Ben Ali",
    "Sarah Trabelsi",
    "Mohamed Khalil",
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
    // TODO: Remplacer par un vrai appel API
    setStats({
      totalConversations: 24,
      unreadMessages: 5,
      todayMessages: 12,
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
    if (!user) return "Enseignant";
    return `${user.first_name || ""} ${user.last_name || ""}`.trim() || "Enseignant";
  };

  const getEmail = () => user?.email || "enseignant@edunova.tn";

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
      // Ajouter à l'historique si pas déjà présent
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

  const teacherMenuItems = [
    { id: "home", label: "Accueil", icon: HiHome, path: "/enseignant/dashboard" },
    { id: "courses", label: "Mes Cours", icon: HiBookOpen, path: "/enseignant/courses" },
    { id: "assignments", label: "Quiz", icon: HiClipboardList, path: "/enseignant/assignments" },
    { id: "planning", label: "Sessions", icon: HiCalendar, path: "/enseignant/planning" },
    { id: "messaging", label: "Messagerie", icon: HiChatAlt2, path: "/enseignant/messaging" },
    { id: "statistics", label: "Statistiques", icon: HiChartBar, path: "/enseignant/statistics" },
    { id: "resources", label: "Ressources", icon: HiDocumentText, path: "/enseignant/resources" },
  ];

  return (
    <div className={`teacher-dashboard-wrapper ${sidebarOpen ? "sidebar-active" : ""}`}>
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
          {teacherMenuItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                className={`sidebar-nav-item ${activeMenu === item.id ? "active" : ""}`}
                onClick={() => {
                  setActiveMenu(item.id);
                  setSidebarOpen(false);
                  if (item.id === "home") {
                    navigate("/enseignant/dashboard");
                  } else if (item.id === "courses") {
                    navigate("/enseignant/courses");
                  } else if (item.id === "assignments") {
                    navigate("/enseignant/assignments");
                  } else if (item.id === "planning") {
                    navigate("/enseignant/planning");
                  } else if (item.id === "messaging") {
                    navigate("/enseignant/messaging");
                  } else if (item.id === "statistics") {
                    navigate("/enseignant/statistics");
                  } else if (item.id === "resources") {
                    navigate("/enseignant/resources");
                  }
                }}
              >
                <Icon className="sidebar-nav-icon" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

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

      {/* MAIN CONTENT */}
      <main className="student-main-content">
        <div className="student-container">
          <div className="page-header messaging-page-header">
            <div className="page-header-left">
              <h1 className="page-main-title">
                <HiChatAlt2 className="page-title-icon" />
                Messagerie
              </h1>
              <p className="page-main-subtitle">
                Communiquez avec vos étudiants en temps réel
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
          <div className="messaging-stats-grid">
            <div className="messaging-stat-card">
              <div className="messaging-stat-icon conversations-icon">
                <HiChatAlt2 />
              </div>
              <div className="messaging-stat-content">
                <span className="messaging-stat-label">Conversations</span>
                <span className="messaging-stat-value">{stats.totalConversations}</span>
              </div>
            </div>
            <div className="messaging-stat-card">
              <div className="messaging-stat-icon unread-icon">
                <HiBell />
              </div>
              <div className="messaging-stat-content">
                <span className="messaging-stat-label">Non lus</span>
                <span className="messaging-stat-value">{stats.unreadMessages}</span>
              </div>
            </div>
            <div className="messaging-stat-card">
              <div className="messaging-stat-icon today-icon">
                <HiClock />
              </div>
              <div className="messaging-stat-content">
                <span className="messaging-stat-label">Aujourd'hui</span>
                <span className="messaging-stat-value">{stats.todayMessages}</span>
              </div>
            </div>
          </div>

          {/* BARRE DE RECHERCHE ET FILTRES */}
          <div className="messaging-toolbar">
            <form className="messaging-search-box" onSubmit={handleSearchSubmit}>
              <input
                type="text"
                placeholder="Rechercher une conversation ou un message..."
                value={searchQuery}
                onChange={handleSearchChange}
                onFocus={() => setSearchFocused(true)}
                onBlur={() => setTimeout(() => setSearchFocused(false), 200)}
                className="messaging-search-input"
              />
              {searchQuery && (
                <button
                  type="button"
                  className="search-clear-btn"
                  onClick={clearSearch}
                  title="Effacer"
                >
                  <HiX />
                </button>
              )}
              
              {/* Dropdown de suggestions */}
              {searchFocused && (
                <div className="search-dropdown">
                  {searchQuery ? (
                    <div className="search-results">
                      <div className="search-section-title">Résultats</div>
                      <div className="search-result-item">
                        <HiUser className="result-icon" />
                        <div className="result-content">
                          <p className="result-name">Rechercher "{searchQuery}"</p>
                          <p className="result-meta">dans toutes les conversations</p>
                        </div>
                      </div>
                    </div>
                  ) : recentSearches.length > 0 ? (
                    <div className="recent-searches">
                      <div className="search-section-header">
                        <span className="search-section-title">Recherches récentes</span>
                        <button
                          type="button"
                          className="clear-history-btn"
                          onClick={clearRecentSearches}
                        >
                          Effacer tout
                        </button>
                      </div>
                      {recentSearches.map((search, index) => (
                        <div
                          key={index}
                          className="recent-search-item"
                          onClick={() => handleRecentSearchClick(search)}
                        >
                          <HiClock className="recent-icon" />
                          <span className="recent-text">{search}</span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="search-empty">
                      <HiSearch className="empty-search-icon" />
                      <p>Commencez à taper pour rechercher</p>
                    </div>
                  )}
                </div>
              )}
            </form>
            
            <div className="messaging-filters">
              <button
                className={`filter-btn ${filterUnread ? "active" : ""}`}
                onClick={() => {
                  const newFilterState = !filterUnread;
                  setFilterUnread(newFilterState);
                  if (messagingRef.current && messagingRef.current.filterByUnread) {
                    messagingRef.current.filterByUnread(newFilterState);
                  }
                }}
              >
                <HiFilter />
                Non lus
                {filterUnread && <span className="filter-badge">Actif</span>}
              </button>
            </div>
          </div>

          {/* MESSAGERIE */}
          <div className="student-content-card messaging-full-page">
            <InstantMessaging ref={messagingRef} user={user} onContactAdmin={handleContactAdmin} />
          </div>

          {/* CONSEILS */}
          <div className="messaging-tips">
            <h3 className="tips-title">💡 Conseils pour une bonne communication</h3>
            <div className="tips-grid">
              <div className="tip-item">
                <span className="tip-icon">⚡</span>
                <p>Répondez rapidement aux questions des étudiants</p>
              </div>
              <div className="tip-item">
                <span className="tip-icon">🎯</span>
                <p>Soyez clair et précis dans vos réponses</p>
              </div>
              <div className="tip-item">
                <span className="tip-icon">🤝</span>
                <p>Encouragez les étudiants à poser des questions</p>
              </div>
              <div className="tip-item">
                <span className="tip-icon">📚</span>
                <p>Partagez des ressources utiles dans vos messages</p>
              </div>
            </div>
          </div>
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
