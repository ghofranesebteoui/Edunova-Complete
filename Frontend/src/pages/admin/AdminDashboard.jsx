import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  HiAcademicCap,
  HiUserGroup,
  HiBookOpen,
  HiTrendingUp,
  HiClock,
  HiCheckCircle,
  HiExclamationCircle,
  HiSparkles,
  HiChevronRight,
  HiPlay,
  HiEye,
  HiUsers,
  HiChartBar,
  HiQuestionMarkCircle,
} from "react-icons/hi";
import AdminLayout from "../../components/AdminLayout";
import Footer from "../../components/Footer";
import AIAssistantBubble from "../../components/AIAssistantBubble";
import adminService from "../../services/adminService";
import "./AdminDashboard.css";

export default function AdminDashboard({ handleLogout = () => {} }) {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [greeting, setGreeting] = useState("");
  const [currentTime, setCurrentTime] = useState(new Date());
  
  // États pour les données dynamiques
  const [adminStats, setAdminStats] = useState({
    totalUsers: 0,
    totalStudents: 0,
    totalTeachers: 0,
    totalCourses: 0,
    pendingRegistrations: 0,
    newUsersThisMonth: 0,
    growthRate: 0,
    topTeachers: [],
    topCourses: [],
    popularCourses: [],
    mostPopularCourse: ''
  });
  const [recentActivity, setRecentActivity] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Mise à jour de l'heure en temps réel
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  // Définir le message de salutation selon l'heure
  useEffect(() => {
    const hour = currentTime.getHours();
    if (hour < 12) setGreeting("Bonjour");
    else if (hour < 18) setGreeting("Bon après-midi");
    else setGreeting("Bonsoir");
  }, [currentTime]);

  // Charger l'utilisateur depuis localStorage
  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch (error) {
        console.error("Erreur parsing utilisateur:", error);
      }
    }
  }, []);

  // Charger les données admin dynamiques
  useEffect(() => {
    const loadAdminData = async () => {
      try {
        setLoading(true);
        setError(null);

        // Charger les statistiques
        const stats = await adminService.getStats();
        setAdminStats(stats);

        // Charger l'activité récente
        const activity = await adminService.getRecentActivity();
        setRecentActivity(activity);

        console.log('✅ Données admin chargées avec succès');

      } catch (error) {
        console.error('❌ Erreur chargement données admin:', error);
        setError(error.message);
        
        // Utiliser des données par défaut en cas d'erreur
        setAdminStats({
          totalUsers: 0,
          totalStudents: 0,
          totalTeachers: 0,
          totalCourses: 0,
          pendingRegistrations: 0,
          newUsersThisMonth: 0,
          growthRate: 0,
          topTeachers: [],
          topCourses: [],
          popularCourses: [],
          mostPopularCourse: ''
        });
        setRecentActivity([]);
      } finally {
        setLoading(false);
      }
    };

    loadAdminData();
  }, []);

  const getFirstName = () => {
    if (!user) return "Administrateur";
    return user.first_name || "Administrateur";
  };

  // Formater la date courante
  const formatDate = () => {
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    return currentTime.toLocaleDateString('fr-FR', options);
  };

  // Actions rapides pour l'admin
  const quickActions = [
    {
      id: "manage-users",
      title: "Gérer utilisateurs",
      description: "Gérer tous les comptes utilisateurs",
      icon: HiUserGroup,
      color: "blue",
      action: () => navigate("/admin/users")
    },
    {
      id: "manage-courses",
      title: "Gérer cours",
      description: "Administrer les cours et contenus",
      icon: HiBookOpen,
      color: "green",
      action: () => navigate("/admin/courses")
    },
    {
      id: "manage-quiz",
      title: "Gérer quiz",
      description: "Superviser les quiz et évaluations",
      icon: HiQuestionMarkCircle,
      color: "purple",
      action: () => navigate("/admin/quiz")
    },
    {
      id: "messaging",
      title: "Messagerie avec les utilisateurs",
      description: "Communiquer avec les utilisateurs",
      icon: HiQuestionMarkCircle,
      color: "yellow",
      action: () => navigate("/admin/messaging")
    }
  ];

  return (
    <AdminLayout handleLogout={handleLogout}>
          {/* TITRE DU DASHBOARD */}
          <div className="dashboard-title-section">
            <h1 className="dashboard-title">
              <HiAcademicCap className="dashboard-title-icon" />
              Tableau de bord Administrateur
            </h1>
          </div>

          {/* HERO WELCOME SECTION */}
          <div className="welcome-hero-section">
            {/* Affichage des erreurs */}
            {error && (
              <div style={{
                background: '#fee2e2',
                border: '1px solid #fecaca',
                color: '#dc2626',
                padding: '1rem',
                borderRadius: '8px',
                marginBottom: '1rem'
              }}>
                <strong>❌ Erreur:</strong> {error}
                <button 
                  onClick={() => window.location.reload()}
                  style={{
                    background: '#dc2626',
                    color: 'white',
                    border: 'none',
                    padding: '0.25rem 0.5rem',
                    borderRadius: '4px',
                    marginLeft: '1rem',
                    cursor: 'pointer'
                  }}
                >
                  Recharger la page
                </button>
              </div>
            )}
            
            {/* Affichage du chargement */}
            {loading && (
              <div style={{
                background: '#dbeafe',
                border: '1px solid #bfdbfe',
                color: '#1d4ed8',
                padding: '1rem',
                borderRadius: '8px',
                marginBottom: '1rem',
                textAlign: 'center'
              }}>
                <div className="loading-spinner" style={{ display: 'inline-block', marginRight: '0.5rem' }}></div>
                🔄 Chargement des données admin...
              </div>
            )}

            <div className="welcome-hero-content">
              <div className="welcome-text">
                <span className="welcome-date">{formatDate()}</span>
                <h1 className="welcome-title">
                  {greeting}, <span className="highlight-name">{getFirstName()}</span> ! 👋
                </h1>
                <p className="welcome-subtitle">
                  Gérez votre plateforme eduNova avec {adminStats.totalUsers} utilisateurs actifs.
                </p>
              </div>
              <div className="welcome-actions">
                <button className="welcome-btn primary" onClick={() => navigate("/admin/users")}>
                  <HiUserGroup /> Gérer les utilisateurs
                </button>
                <button className="welcome-btn secondary" onClick={() => navigate("/admin/courses")}>
                  <HiBookOpen /> Gérer les cours
                </button>
              </div>
            </div>
            <div className="welcome-hero-visual">
              <div className="progress-ring-container">
                <svg className="progress-ring" width="160" height="160">
                  <circle cx="80" cy="80" r="70" fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth="10" />
                  <circle
                    cx="80"
                    cy="80"
                    r="70"
                    fill="none"
                    stroke="white"
                    strokeWidth="10"
                    strokeDasharray={`${Math.min(adminStats.totalUsers / 10, 100) * 4.4} 440`}
                    strokeLinecap="round"
                    transform="rotate(-90 80 80)"
                    className="progress-ring-circle"
                  />
                </svg>
                <div className="progress-ring-content">
                  <span className="progress-ring-value">{adminStats.totalUsers}</span>
                  <span className="progress-ring-label">Utilisateurs</span>
                </div>
              </div>
            </div>
          </div>

          {/* STATISTIQUES GLOBALES */}
          <div className="student-stats-grid">
            <div className="student-stat-card stat-card-animated" onClick={() => navigate("/admin/users")}>
              <div className="stat-card-icon-wrapper students">
                <HiAcademicCap className="stat-card-icon" />
              </div>
              <div className="stat-card-content">
                <span className="stat-card-value">{adminStats.totalStudents}</span>
                <span className="stat-card-label">Total Étudiants</span>
                <div className="stat-card-detail">
                  <HiTrendingUp className="detail-icon" />
                  <span>Inscrits actifs</span>
                </div>
              </div>
            </div>

            <div className="student-stat-card stat-card-animated" onClick={() => navigate("/admin/teachers")}>
              <div className="stat-card-icon-wrapper teachers">
                <HiAcademicCap className="stat-card-icon" />
              </div>
              <div className="stat-card-content">
                <span className="stat-card-value">{adminStats.totalTeachers}</span>
                <span className="stat-card-label">Enseignants</span>
                <div className="stat-card-detail">
                  <HiCheckCircle className="detail-icon" />
                  <span>Actifs</span>
                </div>
              </div>
            </div>

            <div className="student-stat-card stat-card-animated" onClick={() => navigate("/admin/courses")}>
              <div className="stat-card-icon-wrapper courses">
                <HiBookOpen className="stat-card-icon" />
              </div>
              <div className="stat-card-content">
                <span className="stat-card-value">{adminStats.totalCourses}</span>
                <span className="stat-card-label">Cours disponibles</span>
                <div className="stat-card-detail">
                  <HiPlay className="detail-icon" />
                  <span>+{adminStats.newCoursesThisMonth || 0} ce mois</span>
                </div>
              </div>
            </div>

            <div className="student-stat-card stat-card-animated" onClick={() => navigate("/admin/users")}>
              <div className="stat-card-icon-wrapper users">
                <HiUserGroup className="stat-card-icon" />
              </div>
              <div className="stat-card-content">
                <span className="stat-card-value">{adminStats.totalUsers}</span>
                <span className="stat-card-label">Utilisateurs totaux</span>
                <div className="stat-card-detail">
                  <HiTrendingUp className="detail-icon" />
                  <span>+{adminStats.newUsersThisMonth} ce mois</span>
                </div>
              </div>
            </div>
          </div>

          {/* ACTIONS RAPIDES */}
          <div className="quick-actions-section">
            <div className="stats-header">
              <h2 className="stats-title">
                <HiSparkles className="stats-title-icon" />
                Actions rapides
              </h2>
              <p className="stats-subtitle">Accédez rapidement à vos outils d'administration</p>
            </div>
            <div className="quick-actions-grid">
              {quickActions.map((action) => {
                const IconComponent = action.icon;
                return (
                  <button 
                    key={action.id} 
                    className="quick-action-card" 
                    onClick={action.action}
                  >
                    <div className={`quick-action-icon ${action.color}`}>
                      <IconComponent />
                    </div>
                    <div className="quick-action-content">
                      <span className="quick-action-title">{action.title}</span>
                      <span className="quick-action-desc">{action.description}</span>
                    </div>
                    <HiChevronRight className="quick-action-arrow" />
                  </button>
                );
              })}
            </div>
          </div>

          <div className="student-content-grid">
            {/* COLONNE PRINCIPALE */}
            <div className="student-main-col">
              {/* TOP COURS LES PLUS SUIVIS */}
              <div className="student-content-card">
                <div className="content-card-header">
                  <div>
                    <h2 className="content-card-title">
                      <HiBookOpen className="title-icon" /> Top Cours les plus suivis
                    </h2>
                    <p className="content-card-description">Les cours avec le plus d'inscriptions</p>
                  </div>
                  <span className="header-notification-badge" style={{ background: "#7c3aed", color: "white", padding: "0.25rem 0.75rem", borderRadius: "12px", fontSize: "0.9rem" }}>
                    {adminStats.topCourses?.length || 0} cours
                  </span>
                </div>

                <div className="student-activity-list">
                  {loading ? (
                    <div className="loading-state">
                      <div className="loading-spinner"></div>
                      <p>Chargement des cours...</p>
                    </div>
                  ) : !adminStats.topCourses || adminStats.topCourses.length === 0 ? (
                    <div className="empty-state">
                      <HiBookOpen className="empty-icon" />
                      <h3>Aucun cours disponible</h3>
                      <p>Les cours apparaîtront ici une fois créés</p>
                    </div>
                  ) : (
                    adminStats.topCourses.slice(0, 7).map((course, index) => {
                      const colors = [
                        "#7c3aed", "#3b82f6", "#10b981", "#f59e0b", 
                        "#ec4899", "#06b6d4", "#8b5cf6"
                      ];
                      const bgColor = colors[index % colors.length];
                      
                      return (
                        <div key={course.id} className="student-activity-item" style={{ justifyContent: "space-between", padding: "1rem" }}>
                          <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
                            <div className="activity-item-icon" style={{ 
                              background: bgColor,
                              minWidth: "48px",
                              height: "48px",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              borderRadius: "12px",
                              fontSize: "1.2rem",
                              fontWeight: "700",
                              color: "white"
                            }}>
                              #{index + 1}
                            </div>
                            <div style={{ flex: 1 }}>
                              <p className="activity-item-action" style={{ 
                                fontSize: "1rem", 
                                fontWeight: "600", 
                                color: "#1e293b",
                                marginBottom: "0.25rem"
                              }}>
                                {course.title}
                              </p>
                              <p className="activity-item-course" style={{ 
                                fontSize: "0.875rem", 
                                color: "#64748b",
                                marginBottom: "0.25rem"
                              }}>
                                Enseignant: {course.instructorName}
                              </p>
                              <div style={{ 
                                display: "flex", 
                                alignItems: "center", 
                                gap: "0.5rem",
                                fontSize: "0.8rem",
                                color: "#94a3b8"
                              }}>
                                <HiUsers style={{ fontSize: "1rem" }} />
                                <span>{course.enrollmentCount} étudiants inscrits</span>
                              </div>
                            </div>
                          </div>
                          <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: "0.5rem" }}>
                            <div style={{ 
                              background: bgColor,
                              color: "white",
                              padding: "0.5rem 1rem",
                              borderRadius: "20px",
                              fontSize: "0.875rem",
                              fontWeight: "600",
                              display: "flex",
                              alignItems: "center",
                              gap: "0.5rem"
                            }}>
                              <HiTrendingUp />
                              {course.enrollmentCount} inscrits
                            </div>
                            <button 
                              onClick={() => navigate(`/admin/courses`)}
                              style={{ 
                                background: "transparent",
                                border: `2px solid ${bgColor}`,
                                color: bgColor,
                                padding: "0.5rem 1rem",
                                borderRadius: "8px",
                                cursor: "pointer",
                                fontSize: "0.8rem",
                                fontWeight: "500",
                                display: "flex",
                                alignItems: "center",
                                gap: "0.5rem",
                                transition: "all 0.2s"
                              }}
                              onMouseEnter={(e) => {
                                e.target.style.background = bgColor;
                                e.target.style.color = "white";
                              }}
                              onMouseLeave={(e) => {
                                e.target.style.background = "transparent";
                                e.target.style.color = bgColor;
                              }}
                            >
                              <HiEye /> Voir détails
                            </button>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
                
                {/* Bouton pour voir tous les cours */}
                {adminStats.topCourses && adminStats.topCourses.length > 0 && (
                  <div style={{ 
                    padding: "1rem", 
                    borderTop: "1px solid #e2e8f0",
                    textAlign: "center"
                  }}>
                    <button
                      onClick={() => navigate("/admin/courses")}
                      style={{
                        background: "linear-gradient(135deg, #7c3aed 0%, #a855f7 100%)",
                        color: "white",
                        border: "none",
                        padding: "0.75rem 2rem",
                        borderRadius: "10px",
                        cursor: "pointer",
                        fontSize: "0.95rem",
                        fontWeight: "600",
                        display: "flex",
                        alignItems: "center",
                        gap: "0.5rem",
                        margin: "0 auto",
                        transition: "transform 0.2s"
                      }}
                      onMouseEnter={(e) => e.target.style.transform = "translateY(-2px)"}
                      onMouseLeave={(e) => e.target.style.transform = "translateY(0)"}
                    >
                      <HiBookOpen /> Voir tous les cours
                    </button>
                  </div>
                )}
              </div>

              
            </div>

            {/* SIDEBAR DROITE */}
            <aside className="student-sidebar">
              <div className="student-sidebar-card">
                <h3 className="sidebar-card-title">
                  <HiChartBar className="sidebar-title-icon" />
                  Aperçu rapide
                </h3>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem", marginTop: "1rem" }}>
                  <div style={{ textAlign: "center", padding: "1rem", background: "#f0fdf4", borderRadius: "10px" }}>
                    <p style={{ fontSize: "0.9rem", color: "#166534" }}>Taux de croissance</p>
                    <p style={{ fontSize: "1.8rem", fontWeight: "700", color: "#166534" }}>
                      {loading ? "..." : `${adminStats.growthRate >= 0 ? '+' : ''}${adminStats.growthRate}%`}
                    </p>
                  </div>
                  <div style={{ textAlign: "center", padding: "1rem", background: "#fefce8", borderRadius: "10px" }}>
                    <p style={{ fontSize: "0.9rem", color: "#a16207" }}>Cours populaire</p>
                    <p style={{ fontSize: "1rem", fontWeight: "600", color: "#a16207" }}>
                      {loading ? "..." : (adminStats.mostPopularCourse || "Aucun cours")}
                    </p>
                  </div>
                </div>
              </div>

              <div className="student-sidebar-card">
                <h3 className="sidebar-card-title">
                  <HiUserGroup className="sidebar-title-icon" />
                  Top 5 Enseignants
                </h3>
                <div className="student-activity-list">
                  {loading ? (
                    <div className="loading-state">
                      <div className="loading-spinner"></div>
                      <p>Chargement...</p>
                    </div>
                  ) : adminStats.topTeachers && adminStats.topTeachers.length > 0 ? (
                    adminStats.topTeachers.map((teacher, i) => (
                      <div key={i} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0.75rem 0" }}>
                        <span style={{ fontWeight: "500" }}>{i + 1}. {teacher.name}</span>
                        <span style={{ color: "#7c3aed", fontWeight: "600" }}>{teacher.studentCount} étudiants</span>
                      </div>
                    ))
                  ) : (
                    <div className="empty-state">
                      <HiUserGroup className="empty-icon" />
                      <p>Aucun enseignant trouvé</p>
                    </div>
                  )}
                </div>
              </div>

              {adminStats.popularCourses && adminStats.popularCourses.length > 0 && (
                <div className="student-sidebar-card">
                  <h3 className="sidebar-card-title">
                    <HiBookOpen className="sidebar-title-icon" />
                    Cours Populaires
                  </h3>
                  <div className="student-activity-list">
                    {adminStats.popularCourses.slice(0, 3).map((course, i) => (
                      <div key={i} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0.75rem 0" }}>
                        <span style={{ fontWeight: "500", fontSize: "0.9rem" }}>{course.title}</span>
                        <span style={{ color: "#7c3aed", fontWeight: "600", fontSize: "0.85rem" }}>{course.enrollmentCount} inscrits</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </aside>
          </div>
      {/* FOOTER */}
      <Footer />
      
      {/* AI Assistant Bubble */}
      <AIAssistantBubble />
    </AdminLayout>
  );
}