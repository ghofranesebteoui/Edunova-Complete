import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  HiMenu,
  HiHome,
  HiBookOpen,
  HiClipboardList,
  HiCalendar,
  HiCheckCircle,
  HiChatAlt2,
  HiBell,
  HiUser,
  HiX,
  HiLogout,
  HiAcademicCap,
  HiChartBar,
  HiDocumentText,
  HiFolder,
  HiQuestionMarkCircle,
  HiClock,
  HiPlus,
  HiSparkles,
} from "react-icons/hi";
import { dashboardService } from "../../services/dashboardService";
import Footer from "../../components/Footer";
import NotificationDropdown from "../../components/NotificationDropdown";
import UserAvatar from "../../components/UserAvatar";
import AIAssistantBubble from "../../components/AIAssistantBubble";
import "./TeacherDashboard.css";
import "./TeacherStatistics.css";

export default function TeacherStatistics({ handleLogout = () => {} }) {
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [activeMenu, setActiveMenu] = useState("statistics");
  const [user, setUser] = useState(null);
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);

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

    const fetchStats = async () => {
      try {
        setLoading(true);
        const data = await dashboardService.getStats();
        setStats(data);
      } catch (err) {
        console.error("Erreur chargement stats:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  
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

  const getInitials = () => {
    if (!user) return "EN";
    return `${(user.first_name || "").charAt(0)}${(user.last_name || "").charAt(0)}`.toUpperCase();
  };

  const getFullName = () => {
    if (!user) return "Enseignant";
    return `${user.first_name || ""} ${user.last_name || ""}`.trim() || "Enseignant";
  };

  const getEmail = () => user?.email || "enseignant@edunova.tn";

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
          {/* Page Header amélioré */}
          <div className="page-header" style={{ marginBottom: "2rem" }}>
            <div>
              <h1 className="page-main-title" style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "0.5rem" }}>
                <HiChartBar style={{ color: "#7c3aed", fontSize: "2rem" }} />
                Statistiques et Performance
              </h1>
              <p className="page-main-subtitle" style={{ color: "#64748b", fontSize: "1rem" }}>
                Vue d'ensemble détaillée de votre activité d'enseignement
              </p>
            </div>
          </div>

          {loading ? (
            <div className="stats-loading">
              <div className="loading-spinner"></div>
              <p>Chargement des statistiques...</p>
            </div>
          ) : (
            <>
              {/* STATISTIQUES PRINCIPALES avec design amélioré */}
              <div className="student-stats-grid" style={{ marginBottom: "2rem" }}>
                <div className="student-stat-card stat-card-animated" style={{ 
                  background: "linear-gradient(135deg, #f3e8ff 0%, #e9d5ff 100%)",
                  border: "1px solid #e9d5ff",
                  padding: "1.5rem"
                }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "1rem", marginBottom: "0.75rem" }}>
                    <div className="stat-card-icon-wrapper courses" style={{ flexShrink: 0 }}>
                      <HiFolder className="stat-card-icon" />
                    </div>
                    <span className="stat-card-value" style={{ fontSize: "2rem", fontWeight: "700", color: "#7c3aed", lineHeight: 1 }}>{stats.totalCourses || 0}</span>
                    <span className="stat-card-label" style={{ fontSize: "1rem", fontWeight: "600", color: "#1f2937" }}>Cours créés</span>
                  </div>
                  <div className="stat-card-detail" style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", marginLeft: "calc(35px + 1rem)", gap: "0.25rem" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "0.25rem" }}>
                      <HiCheckCircle className="detail-icon" />
                      <span>Tous actifs</span>
                    </div>
                  </div>
                </div>

                <div className="student-stat-card stat-card-animated" style={{ 
                  background: "linear-gradient(135deg, #dbeafe 0%, #bfdbfe 100%)",
                  border: "1px solid #bfdbfe",
                  padding: "1.5rem"
                }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "1rem", marginBottom: "0.75rem" }}>
                    <div className="stat-card-icon-wrapper students" style={{ flexShrink: 0 }}>
                      <HiUser className="stat-card-icon" />
                    </div>
                    <span className="stat-card-value" style={{ fontSize: "2rem", fontWeight: "700", color: "#2563eb", lineHeight: 1 }}>{stats.totalStudents || 0}</span>
                    <span className="stat-card-label" style={{ fontSize: "1rem", fontWeight: "600", color: "#1f2937" }}>Étudiants</span>
                  </div>
                  <div className="stat-card-detail" style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", marginLeft: "calc(35px + 1rem)", gap: "0.25rem" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "0.25rem" }}>
                      <HiCheckCircle className="detail-icon" />
                      <span>Inscrits actifs</span>
                    </div>
                  </div>
                </div>

                <div className="student-stat-card stat-card-animated" style={{ 
                  background: "linear-gradient(135deg, #d1fae5 0%, #a7f3d0 100%)",
                  border: "1px solid #a7f3d0",
                  padding: "1.5rem"
                }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "1rem", marginBottom: "0.75rem" }}>
                    <div className="stat-card-icon-wrapper resources" style={{ flexShrink: 0 }}>
                      <HiDocumentText className="stat-card-icon" />
                    </div>
                    <span className="stat-card-value" style={{ fontSize: "2rem", fontWeight: "700", color: "#059669", lineHeight: 1 }}>{stats.totalResources || 0}</span>
                    <span className="stat-card-label" style={{ fontSize: "1rem", fontWeight: "600", color: "#1f2937" }}>Ressources</span>
                  </div>
                  <div className="stat-card-detail" style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", marginLeft: "calc(35px + 1rem)", gap: "0.25rem" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "0.25rem" }}>
                      <HiFolder className="detail-icon" />
                      <span>PDF, vidéos, quiz</span>
                    </div>
                  </div>
                </div>

                <div className="student-stat-card stat-card-animated student-highlight-card" style={{ 
                  background: "linear-gradient(135deg, #fef3c7 0%, #fde68a 100%)",
                  border: "1px solid #fde68a",
                  padding: "1.5rem"
                }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "1rem", marginBottom: "0.75rem" }}>
                    <div className="stat-card-icon-wrapper questions" style={{ flexShrink: 0 }}>
                      <HiQuestionMarkCircle className="stat-card-icon" />
                    </div>
                    <span className="stat-card-value" style={{ fontSize: "2rem", fontWeight: "700", color: "#f59e0b", lineHeight: 1 }}>{stats.pendingQuestions || 0}</span>
                    <span className="stat-card-label" style={{ fontSize: "1rem", fontWeight: "600", color: "#1f2937" }}>Questions en attente</span>
                  </div>
                  <div className="stat-card-detail" style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", marginLeft: "calc(35px + 1rem)", gap: "0.25rem" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "0.25rem" }}>
                      <HiClock className="detail-icon" />
                      <span>À répondre</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* STATISTIQUES DÉTAILLÉES */}
              <div className="detailed-stats-grid">
                <div className="stat-detail-card">
                  <div className="stat-detail-header">
                    <HiBookOpen className="stat-detail-icon" />
                    <h3>Engagement des étudiants</h3>
                  </div>
                  <div className="stat-detail-content">
                    <div className="stat-detail-item">
                      <span className="stat-detail-label">Taux de participation moyen</span>
                      <div className="stat-detail-bar">
                        <div className="stat-detail-bar-fill" style={{ width: '78%' }}></div>
                      </div>
                      <span className="stat-detail-value">78%</span>
                    </div>
                    <div className="stat-detail-item">
                      <span className="stat-detail-label">Étudiants actifs cette semaine</span>
                      <span className="stat-detail-value-large">{Math.floor((stats.totalStudents || 0) * 0.65)}</span>
                    </div>
                  </div>
                </div>

                <div className="stat-detail-card">
                  <div className="stat-detail-header">
                    <HiClipboardList className="stat-detail-icon" />
                    <h3>Activité des quiz</h3>
                  </div>
                  <div className="stat-detail-content">
                    <div className="stat-detail-item">
                      <span className="stat-detail-label">Quiz créés</span>
                      <span className="stat-detail-value-large">{stats.totalQuizzes || 12}</span>
                    </div>
                    <div className="stat-detail-item">
                      <span className="stat-detail-label">Taux de complétion</span>
                      <div className="stat-detail-bar">
                        <div className="stat-detail-bar-fill" style={{ width: '85%' }}></div>
                      </div>
                      <span className="stat-detail-value">85%</span>
                    </div>
                  </div>
                </div>

                <div className="stat-detail-card">
                  <div className="stat-detail-header">
                    <HiChatAlt2 className="stat-detail-icon" />
                    <h3>Interactions</h3>
                  </div>
                  <div className="stat-detail-content">
                    <div className="stat-detail-item">
                      <span className="stat-detail-label">Messages cette semaine</span>
                      <span className="stat-detail-value-large">{stats.weeklyMessages || 24}</span>
                    </div>
                    <div className="stat-detail-item">
                      <span className="stat-detail-label">Temps de réponse moyen</span>
                      <span className="stat-detail-value-large">2h 15min</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* STATISTIQUES PAR COURS */}
              <div className="stats-by-course-section">
                <h2 className="section-title">
                  <HiFolder className="section-title-icon" />
                  Statistiques par cours
                </h2>
                <div className="course-stats-grid">
                  <div className="course-stat-card">
                    <div className="course-stat-header">
                      <h4>Développement Web</h4>
                      <span className="course-stat-badge">{Math.floor((stats.totalStudents || 0) * 0.4)} étudiants</span>
                    </div>
                    <div className="course-stat-metrics">
                      <div className="metric-item">
                        <span className="metric-label">Taux de complétion</span>
                        <div className="metric-bar">
                          <div className="metric-bar-fill" style={{ width: '82%' }}></div>
                        </div>
                        <span className="metric-value">82%</span>
                      </div>
                      <div className="metric-item">
                        <span className="metric-label">Note moyenne</span>
                        <span className="metric-value-large">15.5/20</span>
                      </div>
                    </div>
                  </div>

                  <div className="course-stat-card">
                    <div className="course-stat-header">
                      <h4>React Avancé</h4>
                      <span className="course-stat-badge">{Math.floor((stats.totalStudents || 0) * 0.35)} étudiants</span>
                    </div>
                    <div className="course-stat-metrics">
                      <div className="metric-item">
                        <span className="metric-label">Taux de complétion</span>
                        <div className="metric-bar">
                          <div className="metric-bar-fill" style={{ width: '75%' }}></div>
                        </div>
                        <span className="metric-value">75%</span>
                      </div>
                      <div className="metric-item">
                        <span className="metric-label">Note moyenne</span>
                        <span className="metric-value-large">14.2/20</span>
                      </div>
                    </div>
                  </div>

                  <div className="course-stat-card">
                    <div className="course-stat-header">
                      <h4>JavaScript ES6+</h4>
                      <span className="course-stat-badge">{Math.floor((stats.totalStudents || 0) * 0.25)} étudiants</span>
                    </div>
                    <div className="course-stat-metrics">
                      <div className="metric-item">
                        <span className="metric-label">Taux de complétion</span>
                        <div className="metric-bar">
                          <div className="metric-bar-fill" style={{ width: '88%' }}></div>
                        </div>
                        <span className="metric-value">88%</span>
                      </div>
                      <div className="metric-item">
                        <span className="metric-label">Note moyenne</span>
                        <span className="metric-value-large">16.8/20</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* ACTIVITÉ RÉCENTE */}
              <div className="recent-activity-section">
                <h2 className="section-title">
                  <HiClock className="section-title-icon" />
                  Activité récente
                </h2>
                <div className="activity-timeline">
                  <div className="timeline-item">
                    <div className="timeline-dot"></div>
                    <div className="timeline-content">
                      <p className="timeline-action">Nouveau quiz créé</p>
                      <p className="timeline-details">Quiz "React Hooks" - Développement Web</p>
                      <p className="timeline-time">Il y a 2 heures</p>
                    </div>
                  </div>
                  <div className="timeline-item">
                    <div className="timeline-dot"></div>
                    <div className="timeline-content">
                      <p className="timeline-action">15 devoirs soumis</p>
                      <p className="timeline-details">TP JavaScript - React Avancé</p>
                      <p className="timeline-time">Il y a 5 heures</p>
                    </div>
                  </div>
                  <div className="timeline-item">
                    <div className="timeline-dot"></div>
                    <div className="timeline-content">
                      <p className="timeline-action">Nouvelle ressource ajoutée</p>
                      <p className="timeline-details">PDF "Guide ES6" - JavaScript ES6+</p>
                      <p className="timeline-time">Hier</p>
                    </div>
                  </div>
                  <div className="timeline-item">
                    <div className="timeline-dot"></div>
                    <div className="timeline-content">
                      <p className="timeline-action">Session planifiée</p>
                      <p className="timeline-details">Cours magistral - Développement Web</p>
                      <p className="timeline-time">Il y a 2 jours</p>
                    </div>
                  </div>
                </div>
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
