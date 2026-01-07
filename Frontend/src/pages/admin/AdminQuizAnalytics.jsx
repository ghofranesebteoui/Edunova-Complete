import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  HiMenu,
  HiHome,
  HiUserGroup,
  HiBookOpen,
  HiChartBar,
  HiCog,
  HiLogout,
  HiX,
  HiAcademicCap,
  HiUser,
  HiTrendingUp,
  HiTrendingDown,
  HiUsers,
  HiStar,
  HiCheckCircle,
  HiExclamationCircle,
  HiArrowLeft,
  HiQuestionMarkCircle,
  HiRefresh,
  HiClock,
} from "react-icons/hi";
import Footer from "../../components/Footer";
import NotificationDropdown from "../../components/NotificationDropdown";
import UserAvatar from "../../components/UserAvatar";
import AIAssistantBubble from "../../components/AIAssistantBubble";
import adminService from "../../services/adminService";

export default function AdminQuizAnalytics({ handleLogout = () => {} }) {
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [user, setUser] = useState(null);
  
  const [stats, setStats] = useState(null);
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const adminMenuItems = [
    { id: "home", label: "Accueil", icon: HiHome, path: "/admin/dashboard" },
    { id: "users", label: "Utilisateurs", icon: HiUserGroup, path: "/admin/users" },
    { id: "courses", label: "Cours", icon: HiBookOpen, path: "/admin/courses" },
    { id: "quiz", label: "Quiz", icon: HiQuestionMarkCircle, path: "/admin/quiz" },
    { id: "statistics", label: "Statistiques", icon: HiChartBar, path: "/admin/statistics" },
    { id: "settings", label: "Paramètres", icon: HiCog, path: "/admin/settings" },
  ];

  const logoutAndRedirect = () => {
    handleLogout();
    navigate("/login");
  };

  const toggleSidebar = () => setSidebarOpen(!sidebarOpen);
  const toggleProfileMenu = () => setProfileMenuOpen(!profileMenuOpen);

  useEffect(() => {
    const loadUserProfile = async () => {
      const storedUser = localStorage.getItem("user");
      if (storedUser) {
        try {
          setUser(JSON.parse(storedUser));
        } catch (error) {
          console.error("Erreur parsing utilisateur:", error);
        }
      }
    };
    loadUserProfile();
    loadAnalytics();
  }, []);

  const loadAnalytics = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const [statsData, quizzesData] = await Promise.all([
        adminService.getQuizStats().catch(() => null),
        adminService.getAllQuizzes({ limit: 100, sortBy: 'attempts_count', sortOrder: 'DESC' })
      ]);
      
      setStats(statsData);
      setQuizzes(quizzesData.quizzes || []);
    } catch (err) {
      console.error("Erreur chargement analytics:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const getFullName = () => {
    if (!user) return "Administrateur";
    return `${user.first_name || ""} ${user.last_name || ""}`.trim() || "Administrateur";
  };

  const getEmail = () => user?.email || "admin@edunova.tn";

  // Calculer les statistiques à partir des quiz
  const totalQuizzes = quizzes.length;
  const activeQuizzes = quizzes.filter(q => q.is_active).length;
  const totalAttempts = quizzes.reduce((sum, q) => sum + (q.attempts_count || 0), 0);
  const avgScore = quizzes.length > 0 
    ? Math.round(quizzes.reduce((sum, q) => sum + (q.average_score || 0), 0) / quizzes.length) 
    : 0;
  const topQuizzes = [...quizzes].sort((a, b) => (b.attempts_count || 0) - (a.attempts_count || 0)).slice(0, 5);
  const lowScoreQuizzes = [...quizzes].filter(q => q.attempts_count > 0).sort((a, b) => (a.average_score || 0) - (b.average_score || 0)).slice(0, 5);

  return (
    <div className={`student-dashboard-wrapper ${sidebarOpen ? "sidebar-active" : ""}`}>
      {sidebarOpen && <div className="sidebar-overlay" onClick={() => setSidebarOpen(false)}></div>}

      <aside className={`sidebar-drawer ${sidebarOpen ? "sidebar-open" : ""}`}>
        <div className="sidebar-header">
          <div className="logo">
            <div className="edunova-icon"><HiAcademicCap /></div>
            <span className="edunova-text">eduNova</span>
          </div>
          <button className="sidebar-close-btn" onClick={toggleSidebar}><HiX /></button>
        </div>
        <nav className="sidebar-nav">
          {adminMenuItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                className={`sidebar-nav-item ${item.id === "quiz" ? "active" : ""}`}
                onClick={() => { setSidebarOpen(false); navigate(item.path); }}
              >
                <Icon className="sidebar-nav-icon" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
        <div className="sidebar-footer">
          <button className="sidebar-nav-item logout-item" onClick={logoutAndRedirect}>
            <HiLogout className="sidebar-nav-icon" />
            <span>Déconnexion</span>
          </button>
        </div>
      </aside>

      <div className="main-content-wrapper">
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
                  onClick={toggleProfileMenu}
                />
                {profileMenuOpen && (
                  <div className="header-profile-dropdown">
                    <div className="profile-dropdown-header">
                      <UserAvatar firstName={user?.first_name} lastName={user?.last_name} profileImage={user?.profile_image} size={48} />
                      <div>
                        <p className="profile-dropdown-name">{getFullName()}</p>
                        <p className="profile-dropdown-email">{getEmail()}</p>
                      </div>
                    </div>
                    <div className="profile-dropdown-divider"></div>
                    <button className="profile-dropdown-item" onClick={() => navigate("/profile/admin")}>
                      <HiUser /> Mon Profil
                    </button>
                    <div className="profile-dropdown-divider"></div>
                    <button className="profile-dropdown-item logout-item" onClick={logoutAndRedirect}>
                      <HiLogout /> Déconnexion
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </header>

        <main className="student-main-content">
          <div className="student-container">
            <button
              onClick={() => navigate("/admin/quiz")}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "0.5rem",
                background: "transparent",
                border: "none",
                color: "#7c3aed",
                fontSize: "1rem",
                fontWeight: "500",
                cursor: "pointer",
                marginBottom: "1.5rem"
              }}
            >
              <HiArrowLeft /> Retour à la gestion des quiz
            </button>

            <div className="page-header" style={{ marginBottom: "1.5rem" }}>
              <h1 style={{ display: "flex", alignItems: "center", gap: "0.75rem", fontSize: "1.75rem", fontWeight: "700" }}>
                <HiTrendingUp style={{ color: "#7c3aed" }} />
                Analytiques des Quiz
              </h1>
              <p style={{ color: "#64748b", marginTop: "0.25rem" }}>
                Vue d'ensemble des performances et statistiques des quiz
              </p>
            </div>

            {loading ? (
              <div className="student-content-card" style={{ textAlign: "center", padding: "3rem" }}>
                <p>Chargement des analytiques...</p>
              </div>
            ) : error ? (
              <div className="student-content-card" style={{ textAlign: "center", padding: "3rem" }}>
                <HiExclamationCircle style={{ fontSize: "4rem", color: "#ef4444", marginBottom: "1rem" }} />
                <p style={{ color: "#ef4444", marginBottom: "1rem" }}>{error}</p>
                <button
                  onClick={loadAnalytics}
                  style={{
                    padding: "0.75rem 1.5rem",
                    background: "linear-gradient(135deg, #7c3aed 0%, #a855f7 100%)",
                    color: "white",
                    border: "none",
                    borderRadius: "8px",
                    cursor: "pointer"
                  }}
                >
                  <HiRefresh style={{ marginRight: "0.5rem" }} /> Réessayer
                </button>
              </div>
            ) : (
              <>
                {/* Statistiques globales */}
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "1rem", marginBottom: "1.5rem" }}>
                  <div className="student-content-card" style={{ display: "flex", alignItems: "center", gap: "1rem", padding: "1.25rem" }}>
                    <div style={{ background: "linear-gradient(135deg, #7c3aed 0%, #a855f7 100%)", borderRadius: "12px", padding: "1rem", color: "white" }}>
                      <HiQuestionMarkCircle size={28} />
                    </div>
                    <div>
                      <span style={{ fontSize: "0.875rem", color: "#64748b" }}>Total Quiz</span>
                      <p style={{ fontSize: "1.75rem", fontWeight: "700", color: "#1e293b" }}>{totalQuizzes}</p>
                    </div>
                  </div>
                  
                  <div className="student-content-card" style={{ display: "flex", alignItems: "center", gap: "1rem", padding: "1.25rem" }}>
                    <div style={{ background: "linear-gradient(135deg, #10b981 0%, #34d399 100%)", borderRadius: "12px", padding: "1rem", color: "white" }}>
                      <HiCheckCircle size={28} />
                    </div>
                    <div>
                      <span style={{ fontSize: "0.875rem", color: "#64748b" }}>Quiz Actifs</span>
                      <p style={{ fontSize: "1.75rem", fontWeight: "700", color: "#1e293b" }}>{activeQuizzes}</p>
                    </div>
                  </div>
                  
                  <div className="student-content-card" style={{ display: "flex", alignItems: "center", gap: "1rem", padding: "1.25rem" }}>
                    <div style={{ background: "linear-gradient(135deg, #3b82f6 0%, #60a5fa 100%)", borderRadius: "12px", padding: "1rem", color: "white" }}>
                      <HiUsers size={28} />
                    </div>
                    <div>
                      <span style={{ fontSize: "0.875rem", color: "#64748b" }}>Total Tentatives</span>
                      <p style={{ fontSize: "1.75rem", fontWeight: "700", color: "#1e293b" }}>{totalAttempts}</p>
                    </div>
                  </div>
                  
                  <div className="student-content-card" style={{ display: "flex", alignItems: "center", gap: "1rem", padding: "1.25rem" }}>
                    <div style={{ background: "linear-gradient(135deg, #f59e0b 0%, #fbbf24 100%)", borderRadius: "12px", padding: "1rem", color: "white" }}>
                      <HiStar size={28} />
                    </div>
                    <div>
                      <span style={{ fontSize: "0.875rem", color: "#64748b" }}>Score Moyen</span>
                      <p style={{ fontSize: "1.75rem", fontWeight: "700", color: "#1e293b" }}>{avgScore}%</p>
                    </div>
                  </div>
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(400px, 1fr))", gap: "1.5rem" }}>
                  {/* Quiz les plus populaires */}
                  <div className="student-content-card">
                    <h3 style={{ fontSize: "1.1rem", fontWeight: "600", marginBottom: "1rem", display: "flex", alignItems: "center", gap: "0.5rem" }}>
                      <HiTrendingUp style={{ color: "#10b981" }} />
                      Quiz les plus populaires
                    </h3>
                    {topQuizzes.length > 0 ? (
                      <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                        {topQuizzes.map((quiz, index) => (
                          <div 
                            key={quiz.id}
                            onClick={() => navigate(`/admin/quiz/${quiz.id}`)}
                            style={{
                              display: "flex",
                              alignItems: "center",
                              gap: "1rem",
                              padding: "0.75rem",
                              background: "#f8fafc",
                              borderRadius: "8px",
                              cursor: "pointer",
                              transition: "background 0.2s"
                            }}
                          >
                            <span style={{
                              width: "28px",
                              height: "28px",
                              borderRadius: "50%",
                              background: index === 0 ? "#fbbf24" : index === 1 ? "#94a3b8" : index === 2 ? "#cd7f32" : "#e2e8f0",
                              color: index < 3 ? "white" : "#64748b",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              fontWeight: "600",
                              fontSize: "0.875rem"
                            }}>
                              {index + 1}
                            </span>
                            <div style={{ flex: 1 }}>
                              <p style={{ fontWeight: "500", color: "#1e293b", marginBottom: "0.25rem" }}>{quiz.title}</p>
                              <p style={{ fontSize: "0.8rem", color: "#64748b" }}>{quiz.course_title}</p>
                            </div>
                            <div style={{ textAlign: "right" }}>
                              <p style={{ fontWeight: "600", color: "#7c3aed" }}>{quiz.attempts_count || 0}</p>
                              <p style={{ fontSize: "0.75rem", color: "#64748b" }}>tentatives</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p style={{ color: "#64748b", textAlign: "center", padding: "2rem" }}>Aucune donnée disponible</p>
                    )}
                  </div>

                  {/* Quiz avec scores faibles */}
                  <div className="student-content-card">
                    <h3 style={{ fontSize: "1.1rem", fontWeight: "600", marginBottom: "1rem", display: "flex", alignItems: "center", gap: "0.5rem" }}>
                      <HiTrendingDown style={{ color: "#ef4444" }} />
                      Quiz à améliorer (scores faibles)
                    </h3>
                    {lowScoreQuizzes.length > 0 ? (
                      <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                        {lowScoreQuizzes.map((quiz) => (
                          <div 
                            key={quiz.id}
                            onClick={() => navigate(`/admin/quiz/${quiz.id}`)}
                            style={{
                              display: "flex",
                              alignItems: "center",
                              gap: "1rem",
                              padding: "0.75rem",
                              background: "#fef2f2",
                              borderRadius: "8px",
                              cursor: "pointer",
                              transition: "background 0.2s"
                            }}
                          >
                            <div style={{ flex: 1 }}>
                              <p style={{ fontWeight: "500", color: "#1e293b", marginBottom: "0.25rem" }}>{quiz.title}</p>
                              <p style={{ fontSize: "0.8rem", color: "#64748b" }}>{quiz.course_title}</p>
                            </div>
                            <div style={{ textAlign: "right" }}>
                              <p style={{ fontWeight: "600", color: "#ef4444" }}>{quiz.average_score || 0}%</p>
                              <p style={{ fontSize: "0.75rem", color: "#64748b" }}>score moyen</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p style={{ color: "#64748b", textAlign: "center", padding: "2rem" }}>Aucune donnée disponible</p>
                    )}
                  </div>
                </div>

                {/* Conseils */}
                <div className="student-content-card" style={{ marginTop: "1.5rem" }}>
                  <h3 style={{ fontSize: "1.1rem", fontWeight: "600", marginBottom: "1rem" }}>💡 Recommandations</h3>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))", gap: "1rem" }}>
                    <div style={{ padding: "1rem", background: "#f0fdf4", borderRadius: "8px", borderLeft: "4px solid #10b981" }}>
                      <p style={{ fontWeight: "500", color: "#166534", marginBottom: "0.5rem" }}>Quiz populaires</p>
                      <p style={{ fontSize: "0.875rem", color: "#15803d" }}>
                        Analysez les quiz populaires pour comprendre ce qui fonctionne bien.
                      </p>
                    </div>
                    <div style={{ padding: "1rem", background: "#fef3c7", borderRadius: "8px", borderLeft: "4px solid #f59e0b" }}>
                      <p style={{ fontWeight: "500", color: "#92400e", marginBottom: "0.5rem" }}>Scores faibles</p>
                      <p style={{ fontSize: "0.875rem", color: "#a16207" }}>
                        Revoyez les questions des quiz avec des scores faibles pour les améliorer.
                      </p>
                    </div>
                    <div style={{ padding: "1rem", background: "#eff6ff", borderRadius: "8px", borderLeft: "4px solid #3b82f6" }}>
                      <p style={{ fontWeight: "500", color: "#1e40af", marginBottom: "0.5rem" }}>Engagement</p>
                      <p style={{ fontSize: "0.875rem", color: "#1d4ed8" }}>
                        Encouragez les étudiants à passer les quiz avec peu de tentatives.
                      </p>
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>
        </main>

        <Footer />
        <AIAssistantBubble />
      </div>
    </div>
  );
}
